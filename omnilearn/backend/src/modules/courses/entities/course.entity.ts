import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Enrollment } from '../../enrollments/entities/enrollment.entity';
import { Category } from '../../categories/entities/category.entity';
import { Lesson } from '../../lessons/entities/lesson.entity';
import { Quiz } from '../../quizzes/entities/quiz.entity';
import { Discussion } from '../../discussions/entities/discussion.entity';
import { Review } from '../../reviews/entities/review.entity';
import { Certificate } from '../../certificates/entities/certificate.entity';

export enum CourseStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export enum CourseLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

@Entity('courses')
@Index(['status'])
@Index(['instructorId'])
@Index(['categoryId'])
@Index(['slug'])
@Index(['price'])
export class Course {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  shortDescription?: string;

  @Column({ nullable: true })
  categoryId?: string;

  @ManyToOne(() => Category, (category) => category.courses, { nullable: true })
  category?: Category;

  @Column({
    type: 'enum',
    enum: CourseLevel,
    default: CourseLevel.BEGINNER,
  })
  level: CourseLevel;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discountPrice?: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  platformCommission: number; // Platform commission percentage

  @Column({ default: 0 })
  duration: number; // in minutes

  @Column({ default: 0 })
  totalLessons: number;

  @Column({ default: 0 })
  totalQuizzes: number;

  @Column({ default: 0 })
  totalVideoDuration: number; // in minutes

  @Column({ nullable: true })
  thumbnail?: string;

  @Column({ nullable: true })
  previewVideo?: string;

  @Column('simple-array', { nullable: true })
  tags?: string[];

  @Column('simple-json', { nullable: true })
  learningOutcomes?: string[];

  @Column('simple-json', { nullable: true })
  requirements?: string[];

  @Column('simple-json', { nullable: true })
  targetAudience?: string[];

  @Column({ nullable: true })
  language?: string;

  @Column({ nullable: true })
  subtitleLanguages?: string;

  @Column({ nullable: true })
  certificateTemplate?: string;

  @Column({ default: true })
  certificateEnabled: boolean;

  @Column({ default: 80 })
  passingGrade: number; // Minimum percentage to pass the course

  @Column({ default: false })
  isFeatured: boolean;

  @Column({ default: false })
  isTrending: boolean;

  @Column({
    type: 'enum',
    enum: CourseStatus,
    default: CourseStatus.DRAFT,
  })
  status: CourseStatus;

  @Column({ default: 0 })
  enrollmentCount: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  averageRating: number;

  @Column({ default: 0 })
  totalRatings: number;

  @Column()
  instructorId: string;

  @ManyToOne(() => User, (user) => user.instructedCourses)
  instructor: User;

  @OneToMany(() => Enrollment, (enrollment) => enrollment.course)
  enrollments: Enrollment[];

  @OneToMany(() => Lesson, (lesson) => lesson.course, { cascade: true })
  lessons: Lesson[];

  @OneToMany(() => Quiz, (quiz) => quiz.course, { cascade: true })
  quizzes: Quiz[];

  @OneToMany(() => Discussion, (discussion) => discussion.course)
  discussions: Discussion[];

  @OneToMany(() => Review, (review) => review.course)
  reviews: Review[];

  @OneToMany(() => Certificate, (certificate) => certificate.course)
  certificates: Certificate[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt?: Date;

  @Column({ nullable: true })
  publishedAt?: Date;

  @Column({ nullable: true })
  lastUpdatedAt?: Date;
}