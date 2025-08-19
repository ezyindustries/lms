import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuizType, QuizStatus } from '../entities/quiz.entity';
import { QuestionType, QuestionDifficulty } from '../entities/quiz-question.entity';
import { AttemptStatus } from '../entities/quiz-attempt.entity';

export class QuizAnswerResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  answerText: string;

  @ApiProperty()
  isCorrect: boolean;

  @ApiProperty()
  sortOrder: number;

  @ApiPropertyOptional()
  imageUrl?: string;

  @ApiPropertyOptional()
  feedback?: string;
}

export class QuizQuestionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  question: string;

  @ApiProperty({ enum: QuestionType })
  type: QuestionType;

  @ApiProperty({ enum: QuestionDifficulty })
  difficulty: QuestionDifficulty;

  @ApiProperty()
  points: number;

  @ApiProperty()
  sortOrder: number;

  @ApiPropertyOptional()
  imageUrl?: string;

  @ApiPropertyOptional()
  audioUrl?: string;

  @ApiPropertyOptional()
  explanation?: string;

  @ApiPropertyOptional()
  hint?: string;

  @ApiPropertyOptional()
  correctAnswer?: any;

  @ApiPropertyOptional()
  matchingPairs?: { left: string; right: string }[];

  @ApiPropertyOptional()
  correctOrder?: string[];

  @ApiPropertyOptional()
  fillInBlanks?: { text: string; blanks: string[] };

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  isRequired: boolean;

  @ApiPropertyOptional()
  tags?: string;

  @ApiProperty({ type: [QuizAnswerResponseDto] })
  answers: QuizAnswerResponseDto[];
}

export class QuizResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  courseId: string;

  @ApiProperty({ enum: QuizType })
  type: QuizType;

  @ApiProperty({ enum: QuizStatus })
  status: QuizStatus;

  @ApiProperty()
  maxAttempts: number;

  @ApiProperty()
  timeLimitMinutes: number;

  @ApiProperty()
  passingScore: number;

  @ApiProperty()
  shuffleQuestions: boolean;

  @ApiProperty()
  shuffleAnswers: boolean;

  @ApiProperty()
  showCorrectAnswers: boolean;

  @ApiProperty()
  showScoreImmediately: boolean;

  @ApiProperty()
  allowReview: boolean;

  @ApiPropertyOptional()
  instructions?: string;

  @ApiPropertyOptional()
  successMessage?: string;

  @ApiPropertyOptional()
  failureMessage?: string;

  @ApiProperty()
  totalQuestions: number;

  @ApiProperty()
  totalPoints: number;

  @ApiProperty()
  attemptCount: number;

  @ApiProperty()
  averageScore: number;

  @ApiPropertyOptional()
  availableFrom?: Date;

  @ApiPropertyOptional()
  availableUntil?: Date;

  @ApiProperty({ type: [QuizQuestionResponseDto] })
  questions: QuizQuestionResponseDto[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class QuizAttemptResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  quizId: string;

  @ApiProperty()
  enrollmentId: string;

  @ApiProperty({ enum: AttemptStatus })
  status: AttemptStatus;

  @ApiProperty()
  attemptNumber: number;

  @ApiProperty()
  score: number;

  @ApiProperty()
  pointsEarned: number;

  @ApiProperty()
  totalPoints: number;

  @ApiProperty()
  correctAnswers: number;

  @ApiProperty()
  incorrectAnswers: number;

  @ApiProperty()
  unansweredQuestions: number;

  @ApiProperty()
  isPassed: boolean;

  @ApiPropertyOptional()
  answers?: {
    questionId: string;
    selectedAnswerId?: string;
    answerText?: string;
    isCorrect: boolean;
    pointsEarned: number;
    timeSpent: number;
  }[];

  @ApiPropertyOptional()
  questionOrder?: string[];

  @ApiProperty()
  startedAt: Date;

  @ApiPropertyOptional()
  completedAt?: Date;

  @ApiProperty()
  timeSpentSeconds: number;

  @ApiPropertyOptional()
  feedback?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class QuizResultsResponseDto extends QuizAttemptResponseDto {
  @ApiProperty({ type: QuizResponseDto })
  quiz: QuizResponseDto;

  @ApiPropertyOptional()
  detailedResults?: {
    questionId: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    pointsEarned: number;
    explanation?: string;
    timeSpent: number;
  }[];
}

export class QuizAnalyticsResponseDto {
  @ApiProperty()
  quizId: string;

  @ApiProperty()
  totalAttempts: number;

  @ApiProperty()
  completedAttempts: number;

  @ApiProperty()
  averageScore: number;

  @ApiProperty()
  passRate: number;

  @ApiProperty()
  averageTimeSpent: number;

  @ApiProperty()
  questionAnalytics: {
    questionId: string;
    question: string;
    totalAttempts: number;
    correctAttempts: number;
    averageTimeSpent: number;
    difficultyLevel: string;
  }[];

  @ApiProperty()
  scoreDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];

  @ApiProperty()
  attemptsByDate: {
    date: string;
    attempts: number;
    completions: number;
  }[];
}