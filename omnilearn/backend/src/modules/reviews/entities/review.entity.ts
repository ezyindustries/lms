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
import { Course } from '../../courses/entities/course.entity';
import { Enrollment } from '../../enrollments/entities/enrollment.entity';

export enum ReviewStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  FLAGGED = 'flagged',
}

@Entity('reviews')
@Unique(['userId', 'courseId'])
@Index(['courseId', 'rating'])
@Index(['userId'])
@Index(['status'])
@Index(['createdAt'])
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.reviews)
  user: User;

  @Column()
  courseId: string;

  @ManyToOne(() => Course, (course) => course.reviews)
  course: Course;

  @Column()
  enrollmentId: string;

  @ManyToOne(() => Enrollment)
  enrollment: Enrollment;

  @Column({ type: 'int' })
  rating: number; // 1-5 stars

  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({
    type: 'enum',
    enum: ReviewStatus,
    default: ReviewStatus.PENDING,
  })
  status: ReviewStatus;

  @Column({ default: 0 })
  helpfulCount: number;

  @Column({ type: 'simple-array', nullable: true })
  helpfulVoters?: string[]; // User IDs who found this helpful

  @Column({ default: 0 })
  unhelpfulCount: number;

  @Column({ type: 'simple-array', nullable: true })
  unhelpfulVoters?: string[]; // User IDs who found this unhelpful

  @Column({ type: 'simple-json', nullable: true })
  detailedRatings?: {
    contentQuality?: number;
    instructorQuality?: number;
    valueForMoney?: number;
    courseStructure?: number;
    practicalValue?: number;
  };

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  courseCompletionPercentage?: number;

  @Column({ nullable: true })
  instructorResponse?: string;

  @Column({ nullable: true })
  instructorResponseAt?: Date;

  @Column({ default: false })
  isVerifiedPurchase: boolean;

  @Column({ default: false })
  isFeatured: boolean;

  @Column({ nullable: true })
  moderationNotes?: string;

  @Column({ nullable: true })
  rejectionReason?: string;

  @Column({ nullable: true })
  flagReason?: string;

  @Column({ nullable: true })
  flaggedBy?: string;

  @Column({ nullable: true })
  flaggedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  editedAt?: Date;

  @Column({ nullable: true })
  approvedAt?: Date;

  @Column({ nullable: true })
  approvedBy?: string;
}