import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Quiz } from './quiz.entity';
import { Enrollment } from '../../enrollments/entities/enrollment.entity';

export enum AttemptStatus {
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  TIMED_OUT = 'timed_out',
  ABANDONED = 'abandoned',
}

@Entity('quiz_attempts')
@Index(['userId', 'quizId'])
@Index(['enrollmentId'])
@Index(['status'])
@Index(['startedAt'])
export class QuizAttempt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.quizAttempts)
  user: User;

  @Column()
  quizId: string;

  @ManyToOne(() => Quiz, (quiz) => quiz.attempts)
  quiz: Quiz;

  @Column()
  enrollmentId: string;

  @ManyToOne(() => Enrollment)
  enrollment: Enrollment;

  @Column({
    type: 'enum',
    enum: AttemptStatus,
    default: AttemptStatus.IN_PROGRESS,
  })
  status: AttemptStatus;

  @Column({ default: 1 })
  attemptNumber: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  score: number;

  @Column({ default: 0 })
  pointsEarned: number;

  @Column({ default: 0 })
  totalPoints: number;

  @Column({ default: 0 })
  correctAnswers: number;

  @Column({ default: 0 })
  incorrectAnswers: number;

  @Column({ default: 0 })
  unansweredQuestions: number;

  @Column({ default: false })
  isPassed: boolean;

  @Column({ type: 'simple-json', nullable: true })
  answers?: {
    questionId: string;
    selectedAnswerId?: string;
    answerText?: string;
    isCorrect: boolean;
    pointsEarned: number;
    timeSpent: number;
  }[];

  @Column({ type: 'simple-json', nullable: true })
  questionOrder?: string[];

  @Column()
  startedAt: Date;

  @Column({ nullable: true })
  completedAt?: Date;

  @Column({ default: 0 })
  timeSpentSeconds: number;

  @Column({ nullable: true })
  feedback?: string;

  @Column({ nullable: true })
  ipAddress?: string;

  @Column({ nullable: true })
  userAgent?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}