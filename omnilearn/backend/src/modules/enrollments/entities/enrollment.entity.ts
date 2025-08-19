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
import { Payment } from '../../payments/entities/payment.entity';

export enum EnrollmentStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

@Entity('enrollments')
@Unique(['studentId', 'courseId'])
@Index(['studentId'])
@Index(['courseId'])
@Index(['status'])
export class Enrollment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  studentId: string;

  @ManyToOne(() => User, (user) => user.enrollments)
  student: User;

  @Column()
  courseId: string;

  @ManyToOne(() => Course, (course) => course.enrollments)
  course: Course;

  @Column({ nullable: true })
  paymentId?: string;

  @ManyToOne(() => Payment, (payment) => payment.enrollments, {
    nullable: true,
  })
  payment?: Payment;

  @Column({
    type: 'enum',
    enum: EnrollmentStatus,
    default: EnrollmentStatus.ACTIVE,
  })
  status: EnrollmentStatus;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  progress: number;

  @Column({ nullable: true })
  completedAt?: Date;

  @Column({ nullable: true })
  certificateUrl?: string;

  @Column({ nullable: true })
  certificateIssuedAt?: Date;

  @Column({ type: 'simple-json', nullable: true })
  progressData?: {
    completedLessons?: string[];
    lastAccessedLesson?: string;
    quizScores?: Record<string, number>;
  };

  @CreateDateColumn()
  enrolledAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  expiresAt?: Date;
}