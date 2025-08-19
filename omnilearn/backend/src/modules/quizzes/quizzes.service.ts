import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { Quiz, QuizStatus } from './entities/quiz.entity';
import { QuizQuestion } from './entities/quiz-question.entity';
import { QuizAnswer } from './entities/quiz-answer.entity';
import { QuizAttempt, AttemptStatus } from './entities/quiz-attempt.entity';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import {
  StartQuizAttemptDto,
  SubmitAnswerDto,
  SubmitQuizDto,
  QuizAnalyticsFilterDto,
  QuizAttemptFilterDto,
} from './dto/quiz-attempt.dto';
import {
  QuizResponseDto,
  QuizAttemptResponseDto,
  QuizResultsResponseDto,
  QuizAnalyticsResponseDto,
} from './dto/quiz-response.dto';
import { UsersService } from '../users/users.service';
import { EnrollmentsService } from '../enrollments/enrollments.service';

@Injectable()
export class QuizzesService {
  constructor(
    @InjectRepository(Quiz)
    private readonly quizRepository: Repository<Quiz>,
    @InjectRepository(QuizQuestion)
    private readonly questionRepository: Repository<QuizQuestion>,
    @InjectRepository(QuizAnswer)
    private readonly answerRepository: Repository<QuizAnswer>,
    @InjectRepository(QuizAttempt)
    private readonly attemptRepository: Repository<QuizAttempt>,
    private readonly usersService: UsersService,
    private readonly enrollmentsService: EnrollmentsService,
    private readonly dataSource: DataSource,
  ) {}

  async create(createQuizDto: CreateQuizDto): Promise<QuizResponseDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Create quiz
      const quiz = this.quizRepository.create({
        ...createQuizDto,
        questions: undefined, // Handle separately
      });
      const savedQuiz = await queryRunner.manager.save(quiz);

      // Create questions and answers if provided
      if (createQuizDto.questions && createQuizDto.questions.length > 0) {
        for (const questionDto of createQuizDto.questions) {
          const question = this.questionRepository.create({
            ...questionDto,
            quizId: savedQuiz.id,
            answers: undefined, // Handle separately
          });
          const savedQuestion = await queryRunner.manager.save(question);

          // Create answers if provided
          if (questionDto.answers && questionDto.answers.length > 0) {
            const answers = questionDto.answers.map(answerDto =>
              this.answerRepository.create({
                ...answerDto,
                questionId: savedQuestion.id,
              })
            );
            await queryRunner.manager.save(answers);
          }
        }

        // Update quiz statistics
        await this.updateQuizStatistics(savedQuiz.id, queryRunner);
      }

      await queryRunner.commitTransaction();

      return this.findOne(savedQuiz.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(courseId?: string): Promise<QuizResponseDto[]> {
    const queryBuilder = this.quizRepository.createQueryBuilder('quiz')
      .leftJoinAndSelect('quiz.questions', 'questions')
      .leftJoinAndSelect('questions.answers', 'answers')
      .orderBy('quiz.createdAt', 'DESC')
      .addOrderBy('questions.sortOrder', 'ASC')
      .addOrderBy('answers.sortOrder', 'ASC');

    if (courseId) {
      queryBuilder.where('quiz.courseId = :courseId', { courseId });
    }

    const quizzes = await queryBuilder.getMany();
    return quizzes.map(quiz => this.transformToQuizResponse(quiz));
  }

  async findOne(id: string, includeCorrectAnswers = true): Promise<QuizResponseDto> {
    const quiz = await this.quizRepository.findOne({
      where: { id },
      relations: ['questions', 'questions.answers'],
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz with ID ${id} not found`);
    }

    // Sort questions and answers
    quiz.questions.sort((a, b) => a.sortOrder - b.sortOrder);
    quiz.questions.forEach(question => {
      question.answers.sort((a, b) => a.sortOrder - b.sortOrder);
    });

    const response = this.transformToQuizResponse(quiz);

    // Hide correct answers for students taking quiz
    if (!includeCorrectAnswers) {
      response.questions.forEach(question => {
        question.answers.forEach(answer => {
          answer.isCorrect = undefined;
        });
        question.correctAnswer = undefined;
        question.explanation = undefined;
      });
    }

    return response;
  }

  async update(id: string, updateQuizDto: UpdateQuizDto): Promise<QuizResponseDto> {
    const quiz = await this.quizRepository.findOne({ where: { id } });
    if (!quiz) {
      throw new NotFoundException(`Quiz with ID ${id} not found`);
    }

    // Check if quiz has attempts and restrict certain updates
    const hasAttempts = await this.attemptRepository.count({ where: { quizId: id } });
    if (hasAttempts > 0) {
      const restrictedFields = ['maxAttempts', 'timeLimitMinutes', 'passingScore'];
      const hasRestrictedUpdates = restrictedFields.some(field => updateQuizDto[field] !== undefined);
      
      if (hasRestrictedUpdates) {
        throw new BadRequestException(
          'Cannot modify critical settings (attempts, time limit, passing score) for quiz with existing attempts'
        );
      }
    }

    await this.quizRepository.update(id, updateQuizDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const quiz = await this.quizRepository.findOne({ where: { id } });
    if (!quiz) {
      throw new NotFoundException(`Quiz with ID ${id} not found`);
    }

    // Check if quiz has attempts
    const hasAttempts = await this.attemptRepository.count({ where: { quizId: id } });
    if (hasAttempts > 0) {
      throw new BadRequestException('Cannot delete quiz with existing attempts');
    }

    await this.quizRepository.remove(quiz);
  }

  async startAttempt(
    userId: string,
    startQuizAttemptDto: StartQuizAttemptDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<QuizAttemptResponseDto> {
    const { quizId, enrollmentId } = startQuizAttemptDto;

    // Verify quiz exists and is available
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
      relations: ['questions'],
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz with ID ${quizId} not found`);
    }

    if (quiz.status !== QuizStatus.PUBLISHED) {
      throw new BadRequestException('Quiz is not available');
    }

    // Check availability dates
    const now = new Date();
    if (quiz.availableFrom && now < quiz.availableFrom) {
      throw new BadRequestException('Quiz is not yet available');
    }
    if (quiz.availableUntil && now > quiz.availableUntil) {
      throw new BadRequestException('Quiz is no longer available');
    }

    // Verify enrollment
    await this.enrollmentsService.findOne(enrollmentId);

    // Check attempt limits
    const existingAttempts = await this.attemptRepository.count({
      where: { userId, quizId },
    });

    if (existingAttempts >= quiz.maxAttempts) {
      throw new BadRequestException('Maximum number of attempts reached');
    }

    // Check for existing in-progress attempt
    const inProgressAttempt = await this.attemptRepository.findOne({
      where: {
        userId,
        quizId,
        status: AttemptStatus.IN_PROGRESS,
      },
    });

    if (inProgressAttempt) {
      return this.transformToAttemptResponse(inProgressAttempt);
    }

    // Create new attempt
    const questionOrder = quiz.shuffleQuestions
      ? this.shuffleArray([...quiz.questions.map(q => q.id)])
      : quiz.questions.map(q => q.id);

    const attempt = this.attemptRepository.create({
      userId,
      quizId,
      enrollmentId,
      attemptNumber: existingAttempts + 1,
      startedAt: now,
      totalPoints: quiz.totalPoints,
      questionOrder,
      ipAddress,
      userAgent,
    });

    const savedAttempt = await this.attemptRepository.save(attempt);
    return this.transformToAttemptResponse(savedAttempt);
  }

  async submitAnswer(
    attemptId: string,
    userId: string,
    submitAnswerDto: SubmitAnswerDto,
  ): Promise<{ success: boolean; isCorrect?: boolean; pointsEarned?: number }> {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId, userId },
      relations: ['quiz', 'quiz.questions', 'quiz.questions.answers'],
    });

    if (!attempt) {
      throw new NotFoundException(`Quiz attempt with ID ${attemptId} not found`);
    }

    if (attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Quiz attempt is not in progress');
    }

    // Check if quiz has timed out
    const now = new Date();
    const timeLimit = attempt.quiz.timeLimitMinutes * 60 * 1000; // Convert to milliseconds
    const timeElapsed = now.getTime() - attempt.startedAt.getTime();

    if (timeElapsed > timeLimit) {
      await this.timeoutAttempt(attemptId);
      throw new BadRequestException('Quiz has timed out');
    }

    // Find the question
    const question = attempt.quiz.questions.find(q => q.id === submitAnswerDto.questionId);
    if (!question) {
      throw new NotFoundException('Question not found in this quiz');
    }

    // Initialize answers array if not exists
    if (!attempt.answers) {
      attempt.answers = [];
    }

    // Remove existing answer for this question if any
    attempt.answers = attempt.answers.filter(a => a.questionId !== submitAnswerDto.questionId);

    // Evaluate the answer
    const { isCorrect, pointsEarned } = await this.evaluateAnswer(question, submitAnswerDto);

    // Add new answer
    attempt.answers.push({
      questionId: submitAnswerDto.questionId,
      selectedAnswerId: submitAnswerDto.selectedAnswerId,
      answerText: submitAnswerDto.answerText,
      isCorrect,
      pointsEarned,
      timeSpent: submitAnswerDto.timeSpent || 0,
    });

    // Update attempt
    await this.attemptRepository.save(attempt);

    return { success: true, isCorrect, pointsEarned };
  }

  async submitQuiz(
    attemptId: string,
    userId: string,
    submitQuizDto: SubmitQuizDto,
  ): Promise<QuizResultsResponseDto> {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId, userId },
      relations: ['quiz', 'quiz.questions', 'quiz.questions.answers'],
    });

    if (!attempt) {
      throw new NotFoundException(`Quiz attempt with ID ${attemptId} not found`);
    }

    if (attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Quiz attempt is not in progress');
    }

    const now = new Date();
    const timeSpent = Math.floor((now.getTime() - attempt.startedAt.getTime()) / 1000);

    // Calculate final scores
    const { totalPointsEarned, correctAnswers, incorrectAnswers, unansweredQuestions } =
      this.calculateFinalScore(attempt);

    const score = attempt.quiz.totalPoints > 0 
      ? (totalPointsEarned / attempt.quiz.totalPoints) * 100 
      : 0;

    const isPassed = score >= attempt.quiz.passingScore;

    // Update attempt
    attempt.status = AttemptStatus.COMPLETED;
    attempt.completedAt = now;
    attempt.timeSpentSeconds = timeSpent;
    attempt.score = Number(score.toFixed(2));
    attempt.pointsEarned = totalPointsEarned;
    attempt.correctAnswers = correctAnswers;
    attempt.incorrectAnswers = incorrectAnswers;
    attempt.unansweredQuestions = unansweredQuestions;
    attempt.isPassed = isPassed;
    attempt.feedback = submitQuizDto.feedback;

    await this.attemptRepository.save(attempt);

    // Update quiz statistics
    await this.updateQuizStatistics(attempt.quizId);

    return this.getAttemptResults(attemptId, userId);
  }

  async getAttemptResults(attemptId: string, userId: string): Promise<QuizResultsResponseDto> {
    const attempt = await this.attemptRepository.findOne({
      where: { id: attemptId, userId },
      relations: ['quiz', 'quiz.questions', 'quiz.questions.answers'],
    });

    if (!attempt) {
      throw new NotFoundException(`Quiz attempt with ID ${attemptId} not found`);
    }

    if (attempt.status === AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Quiz attempt is still in progress');
    }

    const response: QuizResultsResponseDto = {
      ...this.transformToAttemptResponse(attempt),
      quiz: this.transformToQuizResponse(attempt.quiz),
    };

    // Add detailed results if quiz allows review
    if (attempt.quiz.allowReview && attempt.answers) {
      response.detailedResults = attempt.answers.map(answer => {
        const question = attempt.quiz.questions.find(q => q.id === answer.questionId);
        return {
          questionId: answer.questionId,
          question: question?.question || '',
          userAnswer: answer.answerText || answer.selectedAnswerId || '',
          correctAnswer: this.getCorrectAnswerText(question),
          isCorrect: answer.isCorrect,
          pointsEarned: answer.pointsEarned,
          explanation: question?.explanation,
          timeSpent: answer.timeSpent,
        };
      });
    }

    return response;
  }

  async getUserAttempts(
    quizId: string,
    userId: string,
    filters: QuizAttemptFilterDto,
  ): Promise<QuizAttemptResponseDto[]> {
    const queryBuilder = this.attemptRepository.createQueryBuilder('attempt')
      .where('attempt.quizId = :quizId', { quizId })
      .where('attempt.userId = :userId', { userId })
      .orderBy('attempt.createdAt', 'DESC');

    if (filters.status) {
      queryBuilder.andWhere('attempt.status = :status', { status: filters.status });
    }

    const attempts = await queryBuilder.getMany();
    return attempts.map(attempt => this.transformToAttemptResponse(attempt));
  }

  async getQuizAnalytics(
    quizId: string,
    filters: QuizAnalyticsFilterDto,
  ): Promise<QuizAnalyticsResponseDto> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
      relations: ['questions', 'attempts'],
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz with ID ${quizId} not found`);
    }

    let queryBuilder = this.attemptRepository.createQueryBuilder('attempt')
      .where('attempt.quizId = :quizId', { quizId });

    if (filters.startDate) {
      queryBuilder.andWhere('attempt.createdAt >= :startDate', { startDate: filters.startDate });
    }

    if (filters.endDate) {
      queryBuilder.andWhere('attempt.createdAt <= :endDate', { endDate: filters.endDate });
    }

    if (filters.status) {
      queryBuilder.andWhere('attempt.status = :status', { status: filters.status });
    }

    if (filters.passedOnly) {
      queryBuilder.andWhere('attempt.isPassed = true');
    }

    const attempts = await queryBuilder.getMany();

    const totalAttempts = attempts.length;
    const completedAttempts = attempts.filter(a => a.status === AttemptStatus.COMPLETED).length;
    const passedAttempts = attempts.filter(a => a.isPassed).length;
    const averageScore = completedAttempts > 0
      ? attempts.reduce((sum, a) => sum + a.score, 0) / completedAttempts
      : 0;
    const passRate = completedAttempts > 0 ? (passedAttempts / completedAttempts) * 100 : 0;
    const averageTimeSpent = completedAttempts > 0
      ? attempts.reduce((sum, a) => sum + a.timeSpentSeconds, 0) / completedAttempts
      : 0;

    // Question analytics
    const questionAnalytics = quiz.questions.map(question => {
      const questionAttempts = attempts.filter(a => 
        a.answers?.some(ans => ans.questionId === question.id)
      );
      const correctAttempts = attempts.filter(a =>
        a.answers?.some(ans => ans.questionId === question.id && ans.isCorrect)
      );
      const totalTimeSpent = attempts.reduce((sum, a) => {
        const answer = a.answers?.find(ans => ans.questionId === question.id);
        return sum + (answer?.timeSpent || 0);
      }, 0);

      return {
        questionId: question.id,
        question: question.question,
        totalAttempts: questionAttempts.length,
        correctAttempts: correctAttempts.length,
        averageTimeSpent: questionAttempts.length > 0 ? totalTimeSpent / questionAttempts.length : 0,
        difficultyLevel: question.difficulty,
      };
    });

    // Score distribution
    const scoreRanges = [
      { min: 0, max: 20, label: '0-20%' },
      { min: 21, max: 40, label: '21-40%' },
      { min: 41, max: 60, label: '41-60%' },
      { min: 61, max: 80, label: '61-80%' },
      { min: 81, max: 100, label: '81-100%' },
    ];

    const scoreDistribution = scoreRanges.map(range => {
      const count = attempts.filter(a => a.score >= range.min && a.score <= range.max).length;
      return {
        range: range.label,
        count,
        percentage: totalAttempts > 0 ? (count / totalAttempts) * 100 : 0,
      };
    });

    return {
      quizId,
      totalAttempts,
      completedAttempts,
      averageScore: Number(averageScore.toFixed(2)),
      passRate: Number(passRate.toFixed(2)),
      averageTimeSpent: Number(averageTimeSpent.toFixed(0)),
      questionAnalytics,
      scoreDistribution,
      attemptsByDate: [], // TODO: Implement date-based grouping
    };
  }

  private async timeoutAttempt(attemptId: string): Promise<void> {
    await this.attemptRepository.update(attemptId, {
      status: AttemptStatus.TIMED_OUT,
      completedAt: new Date(),
    });
  }

  private async evaluateAnswer(
    question: QuizQuestion,
    submitAnswerDto: SubmitAnswerDto,
  ): Promise<{ isCorrect: boolean; pointsEarned: number }> {
    let isCorrect = false;
    let pointsEarned = 0;

    switch (question.type) {
      case 'multiple_choice':
      case 'true_false':
        if (submitAnswerDto.selectedAnswerId) {
          const selectedAnswer = question.answers.find(a => a.id === submitAnswerDto.selectedAnswerId);
          isCorrect = selectedAnswer?.isCorrect || false;
        }
        break;

      case 'short_answer':
        if (submitAnswerDto.answerText && question.correctAnswer) {
          // Simple text comparison (can be enhanced with fuzzy matching)
          isCorrect = submitAnswerDto.answerText.toLowerCase().trim() === 
                     question.correctAnswer.toLowerCase().trim();
        }
        break;

      case 'fill_in_blank':
        if (submitAnswerDto.answerText && question.fillInBlanks) {
          const userAnswers = submitAnswerDto.answerText.split('|'); // Assuming pipe-separated
          const correctAnswers = question.fillInBlanks.blanks;
          isCorrect = userAnswers.length === correctAnswers.length &&
                     userAnswers.every((answer, index) => 
                       answer.toLowerCase().trim() === correctAnswers[index].toLowerCase().trim()
                     );
        }
        break;

      case 'essay':
        // Essays require manual grading, mark as submitted but not graded
        isCorrect = false; // Will be manually graded
        break;

      default:
        isCorrect = false;
    }

    if (isCorrect) {
      pointsEarned = question.points;
    }

    return { isCorrect, pointsEarned };
  }

  private calculateFinalScore(attempt: QuizAttempt): {
    totalPointsEarned: number;
    correctAnswers: number;
    incorrectAnswers: number;
    unansweredQuestions: number;
  } {
    if (!attempt.answers) {
      return {
        totalPointsEarned: 0,
        correctAnswers: 0,
        incorrectAnswers: 0,
        unansweredQuestions: attempt.quiz.totalQuestions,
      };
    }

    const totalPointsEarned = attempt.answers.reduce((sum, answer) => sum + answer.pointsEarned, 0);
    const correctAnswers = attempt.answers.filter(answer => answer.isCorrect).length;
    const incorrectAnswers = attempt.answers.filter(answer => !answer.isCorrect).length;
    const unansweredQuestions = attempt.quiz.totalQuestions - attempt.answers.length;

    return {
      totalPointsEarned,
      correctAnswers,
      incorrectAnswers,
      unansweredQuestions,
    };
  }

  private async updateQuizStatistics(quizId: string, queryRunner?: any): Promise<void> {
    const manager = queryRunner?.manager || this.dataSource.manager;

    // Get quiz with questions
    const quiz = await manager.findOne(Quiz, {
      where: { id: quizId },
      relations: ['questions'],
    });

    if (!quiz) return;

    // Calculate totals
    const totalQuestions = quiz.questions.length;
    const totalPoints = quiz.questions.reduce((sum, q) => sum + q.points, 0);

    // Get attempt statistics
    const attempts = await manager.find(QuizAttempt, {
      where: { quizId, status: AttemptStatus.COMPLETED },
    });

    const attemptCount = attempts.length;
    const averageScore = attemptCount > 0
      ? attempts.reduce((sum, a) => sum + a.score, 0) / attemptCount
      : 0;

    // Update quiz
    await manager.update(Quiz, quizId, {
      totalQuestions,
      totalPoints,
      attemptCount,
      averageScore: Number(averageScore.toFixed(2)),
    });
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  private getCorrectAnswerText(question: QuizQuestion): string {
    if (!question) return '';

    switch (question.type) {
      case 'multiple_choice':
      case 'true_false':
        const correctAnswer = question.answers?.find(a => a.isCorrect);
        return correctAnswer?.answerText || '';
      
      case 'short_answer':
        return question.correctAnswer || '';
      
      case 'fill_in_blank':
        return question.fillInBlanks?.blanks.join(', ') || '';
      
      default:
        return '';
    }
  }

  private transformToQuizResponse(quiz: Quiz): QuizResponseDto {
    return {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      courseId: quiz.courseId,
      type: quiz.type,
      status: quiz.status,
      maxAttempts: quiz.maxAttempts,
      timeLimitMinutes: quiz.timeLimitMinutes,
      passingScore: quiz.passingScore,
      shuffleQuestions: quiz.shuffleQuestions,
      shuffleAnswers: quiz.shuffleAnswers,
      showCorrectAnswers: quiz.showCorrectAnswers,
      showScoreImmediately: quiz.showScoreImmediately,
      allowReview: quiz.allowReview,
      instructions: quiz.instructions,
      successMessage: quiz.successMessage,
      failureMessage: quiz.failureMessage,
      totalQuestions: quiz.totalQuestions,
      totalPoints: quiz.totalPoints,
      attemptCount: quiz.attemptCount,
      averageScore: quiz.averageScore,
      availableFrom: quiz.availableFrom,
      availableUntil: quiz.availableUntil,
      questions: quiz.questions?.map(question => ({
        id: question.id,
        question: question.question,
        type: question.type,
        difficulty: question.difficulty,
        points: question.points,
        sortOrder: question.sortOrder,
        imageUrl: question.imageUrl,
        audioUrl: question.audioUrl,
        explanation: question.explanation,
        hint: question.hint,
        correctAnswer: question.correctAnswer,
        matchingPairs: question.matchingPairs,
        correctOrder: question.correctOrder,
        fillInBlanks: question.fillInBlanks,
        isActive: question.isActive,
        isRequired: question.isRequired,
        tags: question.tags,
        answers: question.answers?.map(answer => ({
          id: answer.id,
          answerText: answer.answerText,
          isCorrect: answer.isCorrect,
          sortOrder: answer.sortOrder,
          imageUrl: answer.imageUrl,
          feedback: answer.feedback,
        })) || [],
      })) || [],
      createdAt: quiz.createdAt,
      updatedAt: quiz.updatedAt,
    };
  }

  private transformToAttemptResponse(attempt: QuizAttempt): QuizAttemptResponseDto {
    return {
      id: attempt.id,
      userId: attempt.userId,
      quizId: attempt.quizId,
      enrollmentId: attempt.enrollmentId,
      status: attempt.status,
      attemptNumber: attempt.attemptNumber,
      score: attempt.score,
      pointsEarned: attempt.pointsEarned,
      totalPoints: attempt.totalPoints,
      correctAnswers: attempt.correctAnswers,
      incorrectAnswers: attempt.incorrectAnswers,
      unansweredQuestions: attempt.unansweredQuestions,
      isPassed: attempt.isPassed,
      answers: attempt.answers,
      questionOrder: attempt.questionOrder,
      startedAt: attempt.startedAt,
      completedAt: attempt.completedAt,
      timeSpentSeconds: attempt.timeSpentSeconds,
      feedback: attempt.feedback,
      createdAt: attempt.createdAt,
      updatedAt: attempt.updatedAt,
    };
  }
}