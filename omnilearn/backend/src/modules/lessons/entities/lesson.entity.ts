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
import { LessonProgress } from './lesson-progress.entity';
import { Quiz } from '../../quizzes/entities/quiz.entity';

export enum LessonType {
  VIDEO = 'video',
  TEXT = 'text',
  PDF = 'pdf',
  AUDIO = 'audio',
  QUIZ = 'quiz',
  ASSIGNMENT = 'assignment',
  LIVE_SESSION = 'live_session',
}

export enum LessonStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

@Entity('lessons')
@Index(['courseId', 'sortOrder'])
@Index(['status'])
@Index(['type'])
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column()
  courseId: string;

  @ManyToOne(() => Course, (course) => course.lessons, { onDelete: 'CASCADE' })
  course: Course;

  @Column({
    type: 'enum',
    enum: LessonType,
    default: LessonType.VIDEO,
  })
  type: LessonType;

  @Column({
    type: 'enum',
    enum: LessonStatus,
    default: LessonStatus.DRAFT,
  })
  status: LessonStatus;

  @Column()
  sortOrder: number;

  @Column({ default: 0 })
  duration: number; // in minutes

  @Column({ nullable: true })
  videoUrl?: string;

  @Column({ nullable: true })
  videoProvider?: string; // youtube, vimeo, aws_s3, cloudinary

  @Column({ type: 'text', nullable: true })
  content?: string; // For text lessons

  @Column({ nullable: true })
  pdfUrl?: string;

  @Column({ nullable: true })
  audioUrl?: string;

  @Column({ nullable: true })
  thumbnailUrl?: string;

  @Column({ type: 'simple-json', nullable: true })
  attachments?: {
    name: string;
    url: string;
    size: number;
    type: string;
  }[];

  @Column({ type: 'simple-json', nullable: true })
  resources?: {
    title: string;
    url: string;
    type: string;
  }[];

  @Column({ default: false })
  isFree: boolean;

  @Column({ default: true })
  isPublished: boolean;

  @Column({ default: false })
  isMandatory: boolean;

  @Column({ nullable: true })
  quizId?: string;

  @ManyToOne(() => Quiz, { nullable: true })
  quiz?: Quiz;

  @Column({ nullable: true })
  liveSessionUrl?: string;

  @Column({ nullable: true })
  liveSessionStartAt?: Date;

  @Column({ nullable: true })
  liveSessionEndAt?: Date;

  @Column({ nullable: true })
  liveSessionRecordingUrl?: string;

  @Column({ type: 'simple-json', nullable: true })
  liveSessionDetails?: {
    platform?: string; // zoom, google_meet, teams
    meetingId?: string;
    password?: string;
    hostEmail?: string;
  };

  @Column({ default: 0 })
  viewCount: number;

  @Column({ default: 0 })
  completionCount: number;

  @OneToMany(() => LessonProgress, (progress) => progress.lesson)
  progress: LessonProgress[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  publishedAt?: Date;
}