// User Types
export interface User {
  id: string
  email: string
  name: string
  role: 'student' | 'instructor' | 'admin'
  avatar?: string
  createdAt: Date
  updatedAt: Date
}

// Course Types
export interface Course {
  id: string
  title: string
  description: string
  instructor: User
  price: number
  thumbnail?: string
  duration: number // in minutes
  level: 'beginner' | 'intermediate' | 'advanced'
  rating: number
  totalStudents: number
  createdAt: Date
  updatedAt: Date
}

// Lesson Types
export interface Lesson {
  id: string
  courseId: string
  title: string
  description: string
  videoUrl?: string
  pdfUrl?: string
  duration: number
  order: number
  isCompleted?: boolean
}

// Quiz Types (Legacy - for backward compatibility)
export interface LegacyQuiz {
  id: string
  lessonId: string
  title: string
  questions: LegacyQuestion[]
}

export interface LegacyQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

// Enhanced Quiz Types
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

// Discussion Types
export * from './discussion';

// AI Types
export * from './ai';