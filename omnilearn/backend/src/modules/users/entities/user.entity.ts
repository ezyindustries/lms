import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { RefreshToken } from '../../auth/entities/refresh-token.entity';
import { Enrollment } from '../../enrollments/entities/enrollment.entity';
import { Course } from '../../courses/entities/course.entity';
import { Payment } from '../../payments/entities/payment.entity';
import { Discussion } from '../../discussions/entities/discussion.entity';
import { DiscussionReply } from '../../discussions/entities/discussion-reply.entity';
import { Review } from '../../reviews/entities/review.entity';
import { Certificate } from '../../certificates/entities/certificate.entity';
import { QuizAttempt } from '../../quizzes/entities/quiz-attempt.entity';
import { Notification } from '../../notifications/entities/notification.entity';
import { LessonProgress } from '../../lessons/entities/lesson-progress.entity';

export enum UserRole {
  STUDENT = 'student',
  INSTRUCTOR = 'instructor',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
  SUPPORT = 'support',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
}

@Entity('users')
@Index(['email'])
@Index(['status'])
@Index(['role'])
@Index(['auth0Id'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column({ nullable: true, unique: true })
  auth0Id?: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.STUDENT,
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @Column({ nullable: true })
  phoneNumber?: string;

  @Column({ nullable: true })
  avatar?: string;

  @Column({ nullable: true })
  bio?: string;

  @Column({ nullable: true })
  headline?: string;

  @Column({ nullable: true })
  website?: string;

  @Column({ nullable: true })
  linkedin?: string;

  @Column({ nullable: true })
  twitter?: string;

  @Column({ nullable: true })
  youtube?: string;

  @Column({ nullable: true })
  facebook?: string;

  @Column({ nullable: true })
  country?: string;

  @Column({ nullable: true })
  language?: string;

  @Column({ default: 'en' })
  preferredLanguage: string;

  @Column({ nullable: true })
  timezone?: string;

  @Column({ type: 'simple-json', nullable: true })
  expertise?: string[];

  @Column({ type: 'simple-json', nullable: true })
  interests?: string[];

  @Column({ default: true })
  emailNotifications: boolean;

  @Column({ default: true })
  pushNotifications: boolean;

  @Column({ default: false })
  smsNotifications: boolean;

  @Column({ default: 0 })
  totalPoints: number;

  @Column({ default: 1 })
  level: number;

  @Column({ type: 'simple-json', nullable: true })
  badges?: string[];

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  instructorRevenue: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  instructorRating: number;

  @Column({ default: 0 })
  instructorTotalReviews: number;

  @Column({ default: false })
  emailVerified: boolean;

  @Column({ nullable: true })
  emailVerificationToken?: string;

  @Column({ nullable: true })
  passwordResetToken?: string;

  @Column({ nullable: true })
  passwordResetExpires?: Date;

  @Column({ nullable: true })
  lastLoginAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt?: Date;

  @OneToMany(() => RefreshToken, (token) => token.user)
  refreshTokens: RefreshToken[];

  @OneToMany(() => Enrollment, (enrollment) => enrollment.student)
  enrollments: Enrollment[];

  @OneToMany(() => Course, (course) => course.instructor)
  instructedCourses: Course[];

  @OneToMany(() => Payment, (payment) => payment.user)
  payments: Payment[];

  @OneToMany(() => Discussion, (discussion) => discussion.author)
  discussions: Discussion[];

  @OneToMany(() => DiscussionReply, (reply) => reply.author)
  discussionReplies: DiscussionReply[];

  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];

  @OneToMany(() => Certificate, (certificate) => certificate.user)
  certificates: Certificate[];

  @OneToMany(() => QuizAttempt, (attempt) => attempt.user)
  quizAttempts: QuizAttempt[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @OneToMany(() => LessonProgress, (progress) => progress.user)
  lessonProgress: LessonProgress[];

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}