import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { Course } from '../../courses/entities/course.entity';
import { QuizQuestion } from './quiz-question.entity';
import { QuizAttempt } from './quiz-attempt.entity';

export enum QuizType {
  PRACTICE = 'practice',
  GRADED = 'graded',
  FINAL_EXAM = 'final_exam',
  DIAGNOSTIC = 'diagnostic',
}

export enum QuizStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

@Entity('quizzes')
@Index(['courseId'])
@Index(['status'])
@Index(['type'])
export class Quiz {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column()
  courseId: string;

  @ManyToOne(() => Course, (course) => course.quizzes, { onDelete: 'CASCADE' })
  course: Course;

  @Column({
    type: 'enum',
    enum: QuizType,
    default: QuizType.PRACTICE,
  })
  type: QuizType;

  @Column({
    type: 'enum',
    enum: QuizStatus,
    default: QuizStatus.DRAFT,
  })
  status: QuizStatus;

  @Column({ default: 1 })
  maxAttempts: number;

  @Column({ default: 60 })
  timeLimitMinutes: number;

  @Column({ default: 70 })
  passingScore: number; // percentage

  @Column({ default: true })
  shuffleQuestions: boolean;

  @Column({ default: true })
  shuffleAnswers: boolean;

  @Column({ default: true })
  showCorrectAnswers: boolean;

  @Column({ default: false })
  showScoreImmediately: boolean;

  @Column({ default: true })
  allowReview: boolean;

  @Column({ nullable: true })
  instructions?: string;

  @Column({ nullable: true })
  successMessage?: string;

  @Column({ nullable: true })
  failureMessage?: string;

  @Column({ default: 0 })
  totalQuestions: number;

  @Column({ default: 0 })
  totalPoints: number;

  @Column({ default: 0 })
  attemptCount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  averageScore: number;

  @Column({ nullable: true })
  availableFrom?: Date;

  @Column({ nullable: true })
  availableUntil?: Date;

  @OneToMany(() => QuizQuestion, (question) => question.quiz, { cascade: true })
  questions: QuizQuestion[];

  @OneToMany(() => QuizAttempt, (attempt) => attempt.quiz)
  attempts: QuizAttempt[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}