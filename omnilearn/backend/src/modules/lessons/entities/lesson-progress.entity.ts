import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Unique,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Lesson } from './lesson.entity';
import { Enrollment } from '../../enrollments/entities/enrollment.entity';

export enum ProgressStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

@Entity('lesson_progress')
@Unique(['userId', 'lessonId'])
@Index(['userId', 'lessonId'])
@Index(['enrollmentId'])
@Index(['status'])
export class LessonProgress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.lessonProgress)
  user: User;

  @Column()
  lessonId: string;

  @ManyToOne(() => Lesson, (lesson) => lesson.progress, { onDelete: 'CASCADE' })
  lesson: Lesson;

  @Column()
  enrollmentId: string;

  @ManyToOne(() => Enrollment)
  enrollment: Enrollment;

  @Column({
    type: 'enum',
    enum: ProgressStatus,
    default: ProgressStatus.NOT_STARTED,
  })
  status: ProgressStatus;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  progressPercentage: number;

  @Column({ default: 0 })
  watchTime: number; // in seconds

  @Column({ nullable: true })
  lastWatchedPosition?: number; // in seconds

  @Column({ default: 0 })
  viewCount: number;

  @Column({ nullable: true })
  completedAt?: Date;

  @Column({ type: 'simple-json', nullable: true })
  notes?: {
    timestamp: number;
    content: string;
    createdAt: Date;
  }[];

  @Column({ type: 'simple-json', nullable: true })
  bookmarks?: {
    timestamp: number;
    title: string;
    createdAt: Date;
  }[];

  @CreateDateColumn()
  startedAt: Date;

  @UpdateDateColumn()
  lastAccessedAt: Date;
}