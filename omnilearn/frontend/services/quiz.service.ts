import { api } from './api';

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  courseId: string;
  type: 'practice' | 'graded' | 'final_exam' | 'diagnostic';
  status: 'draft' | 'published' | 'archived';
  maxAttempts: number;
  timeLimitMinutes: number;
  passingScore: number;
  shuffleQuestions: boolean;
  shuffleAnswers: boolean;
  showCorrectAnswers: boolean;
  showScoreImmediately: boolean;
  allowReview: boolean;
  instructions?: string;
  successMessage?: string;
  failureMessage?: string;
  totalQuestions: number;
  totalPoints: number;
  attemptCount: number;
  averageScore: number;
  availableFrom?: string;
  availableUntil?: string;
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay' | 'matching' | 'ordering' | 'fill_in_blank';
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  sortOrder: number;
  imageUrl?: string;
  audioUrl?: string;
  explanation?: string;
  hint?: string;
  correctAnswer?: any;
  matchingPairs?: { left: string; right: string }[];
  correctOrder?: string[];
  fillInBlanks?: { text: string; blanks: string[] };
  isActive: boolean;
  isRequired: boolean;
  tags?: string;
  answers: QuizAnswer[];
}

export interface QuizAnswer {
  id: string;
  answerText: string;
  isCorrect: boolean;
  sortOrder: number;
  imageUrl?: string;
  feedback?: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  enrollmentId: string;
  status: 'in_progress' | 'completed' | 'timed_out' | 'abandoned';
  attemptNumber: number;
  score: number;
  pointsEarned: number;
  totalPoints: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  isPassed: boolean;
  answers?: {
    questionId: string;
    selectedAnswerId?: string;
    answerText?: string;
    isCorrect: boolean;
    pointsEarned: number;
    timeSpent: number;
  }[];
  questionOrder?: string[];
  startedAt: string;
  completedAt?: string;
  timeSpentSeconds: number;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuizResults extends QuizAttempt {
  quiz: Quiz;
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

export interface QuizAnalytics {
  quizId: string;
  totalAttempts: number;
  completedAttempts: number;
  averageScore: number;
  passRate: number;
  averageTimeSpent: number;
  questionAnalytics: {
    questionId: string;
    question: string;
    totalAttempts: number;
    correctAttempts: number;
    averageTimeSpent: number;
    difficultyLevel: string;
  }[];
  scoreDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  attemptsByDate: {
    date: string;
    attempts: number;
    completions: number;
  }[];
}

export interface CreateQuizData {
  title: string;
  description?: string;
  courseId: string;
  type?: 'practice' | 'graded' | 'final_exam' | 'diagnostic';
  status?: 'draft' | 'published' | 'archived';
  maxAttempts?: number;
  timeLimitMinutes?: number;
  passingScore?: number;
  shuffleQuestions?: boolean;
  shuffleAnswers?: boolean;
  showCorrectAnswers?: boolean;
  showScoreImmediately?: boolean;
  allowReview?: boolean;
  instructions?: string;
  successMessage?: string;
  failureMessage?: string;
  availableFrom?: string;
  availableUntil?: string;
  questions?: CreateQuizQuestionData[];
}

export interface CreateQuizQuestionData {
  question: string;
  type?: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay' | 'matching' | 'ordering' | 'fill_in_blank';
  difficulty?: 'easy' | 'medium' | 'hard';
  points?: number;
  sortOrder: number;
  imageUrl?: string;
  audioUrl?: string;
  explanation?: string;
  hint?: string;
  correctAnswer?: any;
  matchingPairs?: { left: string; right: string }[];
  correctOrder?: string[];
  fillInBlanks?: { text: string; blanks: string[] };
  isActive?: boolean;
  isRequired?: boolean;
  tags?: string;
  answers?: CreateQuizAnswerData[];
}

export interface CreateQuizAnswerData {
  answerText: string;
  isCorrect?: boolean;
  sortOrder: number;
  imageUrl?: string;
  feedback?: string;
}

export interface StartQuizAttemptData {
  enrollmentId: string;
}

export interface SubmitAnswerData {
  questionId: string;
  selectedAnswerId?: string;
  answerText?: string;
  selectedAnswerIds?: string[];
  timeSpent?: number;
}

export interface SubmitQuizData {
  feedback?: string;
  earlySubmission?: boolean;
}

export const quizService = {
  // Quiz CRUD operations
  async createQuiz(data: CreateQuizData): Promise<Quiz> {
    const response = await api.post('/quizzes', data);
    return response.data;
  },

  async getQuizzes(courseId?: string): Promise<Quiz[]> {
    const params = courseId ? { courseId } : {};
    const response = await api.get('/quizzes', { params });
    return response.data;
  },

  async getQuiz(id: string, includeCorrectAnswers = false): Promise<Quiz> {
    const response = await api.get(`/quizzes/${id}`, {
      params: { includeCorrectAnswers: includeCorrectAnswers.toString() }
    });
    return response.data;
  },

  async updateQuiz(id: string, data: Partial<CreateQuizData>): Promise<Quiz> {
    const response = await api.patch(`/quizzes/${id}`, data);
    return response.data;
  },

  async deleteQuiz(id: string): Promise<void> {
    await api.delete(`/quizzes/${id}`);
  },

  async previewQuiz(id: string): Promise<Quiz> {
    const response = await api.post(`/quizzes/${id}/preview`);
    return response.data;
  },

  async duplicateQuiz(id: string): Promise<Quiz> {
    const response = await api.post(`/quizzes/${id}/duplicate`);
    return response.data;
  },

  // Quiz attempt operations
  async startQuizAttempt(quizId: string, data: StartQuizAttemptData): Promise<QuizAttempt> {
    const response = await api.post(`/quizzes/${quizId}/attempts`, data);
    return response.data;
  },

  async submitAnswer(attemptId: string, data: SubmitAnswerData): Promise<{
    success: boolean;
    isCorrect?: boolean;
    pointsEarned?: number;
  }> {
    const response = await api.put(`/quizzes/attempts/${attemptId}/answer`, data);
    return response.data;
  },

  async submitQuiz(attemptId: string, data: SubmitQuizData): Promise<QuizResults> {
    const response = await api.post(`/quizzes/attempts/${attemptId}/submit`, data);
    return response.data;
  },

  async getQuizResults(attemptId: string): Promise<QuizResults> {
    const response = await api.get(`/quizzes/attempts/${attemptId}/results`);
    return response.data;
  },

  async getUserAttempts(quizId: string, filters?: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<QuizAttempt[]> {
    const response = await api.get(`/quizzes/${quizId}/attempts`, { params: filters });
    return response.data;
  },

  // Analytics and reporting
  async getQuizAnalytics(quizId: string, filters?: {
    startDate?: string;
    endDate?: string;
    status?: string;
    passedOnly?: boolean;
  }): Promise<QuizAnalytics> {
    const response = await api.get(`/quizzes/${quizId}/analytics`, { params: filters });
    return response.data;
  },

  // Auto-save functionality
  async autoSaveAnswer(attemptId: string, data: SubmitAnswerData): Promise<void> {
    try {
      await this.submitAnswer(attemptId, data);
    } catch (error) {
      // Silent fail for auto-save, will retry on next attempt
      console.warn('Auto-save failed:', error);
    }
  },

  // Timer and timeout handling
  async getTimeRemaining(attempt: QuizAttempt): Promise<number> {
    const startTime = new Date(attempt.startedAt).getTime();
    const currentTime = Date.now();
    const timeLimit = attempt.quiz?.timeLimitMinutes ? attempt.quiz.timeLimitMinutes * 60 * 1000 : 0;
    const timeElapsed = currentTime - startTime;
    const timeRemaining = Math.max(0, timeLimit - timeElapsed);
    
    return Math.floor(timeRemaining / 1000); // Return seconds
  },

  // Validation helpers
  validateQuizAvailability(quiz: Quiz): {
    isAvailable: boolean;
    reason?: string;
  } {
    const now = new Date();
    
    if (quiz.status !== 'published') {
      return { isAvailable: false, reason: 'Quiz is not published' };
    }
    
    if (quiz.availableFrom && now < new Date(quiz.availableFrom)) {
      return { isAvailable: false, reason: 'Quiz is not yet available' };
    }
    
    if (quiz.availableUntil && now > new Date(quiz.availableUntil)) {
      return { isAvailable: false, reason: 'Quiz is no longer available' };
    }
    
    return { isAvailable: true };
  },

  canStartNewAttempt(quiz: Quiz, userAttempts: QuizAttempt[]): {
    canStart: boolean;
    reason?: string;
    attemptsRemaining?: number;
  } {
    const completedAttempts = userAttempts.filter(a => a.status === 'completed').length;
    const inProgressAttempts = userAttempts.filter(a => a.status === 'in_progress').length;
    
    if (inProgressAttempts > 0) {
      return { 
        canStart: false, 
        reason: 'You have an attempt in progress' 
      };
    }
    
    if (completedAttempts >= quiz.maxAttempts) {
      return { 
        canStart: false, 
        reason: 'Maximum number of attempts reached',
        attemptsRemaining: 0
      };
    }
    
    return { 
      canStart: true, 
      attemptsRemaining: quiz.maxAttempts - completedAttempts 
    };
  },

  // Question type helpers
  isMultipleChoice(question: QuizQuestion): boolean {
    return question.type === 'multiple_choice';
  },

  isTrueFalse(question: QuizQuestion): boolean {
    return question.type === 'true_false';
  },

  isShortAnswer(question: QuizQuestion): boolean {
    return question.type === 'short_answer';
  },

  isEssay(question: QuizQuestion): boolean {
    return question.type === 'essay';
  },

  isFillInBlank(question: QuizQuestion): boolean {
    return question.type === 'fill_in_blank';
  },

  isMatching(question: QuizQuestion): boolean {
    return question.type === 'matching';
  },

  isOrdering(question: QuizQuestion): boolean {
    return question.type === 'ordering';
  },

  // Formatting helpers
  formatTimeRemaining(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  },

  formatScore(score: number): string {
    return `${score.toFixed(1)}%`;
  },

  getScoreColor(score: number, passingScore: number): string {
    if (score >= passingScore) {
      return 'text-green-600';
    } else if (score >= passingScore * 0.7) {
      return 'text-yellow-600';
    }
    return 'text-red-600';
  },

  getDifficultyColor(difficulty: string): string {
    switch (difficulty) {
      case 'easy':
        return 'text-green-600 bg-green-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'hard':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  }
};