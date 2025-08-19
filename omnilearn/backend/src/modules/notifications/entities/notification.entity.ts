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

export enum NotificationType {
  // Course related
  COURSE_ENROLLED = 'course_enrolled',
  COURSE_COMPLETED = 'course_completed',
  COURSE_UPDATED = 'course_updated',
  COURSE_PUBLISHED = 'course_published',
  
  // Learning related
  LESSON_COMPLETED = 'lesson_completed',
  QUIZ_COMPLETED = 'quiz_completed',
  CERTIFICATE_ISSUED = 'certificate_issued',
  ACHIEVEMENT_UNLOCKED = 'achievement_unlocked',
  
  // Discussion related
  DISCUSSION_REPLY = 'discussion_reply',
  DISCUSSION_MENTION = 'discussion_mention',
  DISCUSSION_LIKED = 'discussion_liked',
  
  // Instructor related
  NEW_REVIEW = 'new_review',
  NEW_ENROLLMENT = 'new_enrollment',
  REVENUE_UPDATE = 'revenue_update',
  
  // System related
  SYSTEM_ANNOUNCEMENT = 'system_announcement',
  MAINTENANCE_NOTICE = 'maintenance_notice',
  SECURITY_ALERT = 'security_alert',
  
  // Payment related
  PAYMENT_SUCCESS = 'payment_success',
  PAYMENT_FAILED = 'payment_failed',
  REFUND_PROCESSED = 'refund_processed',
  
  // Other
  WELCOME = 'welcome',
  REMINDER = 'reminder',
  PROMOTION = 'promotion',
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum NotificationChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  PUSH = 'push',
  SMS = 'sms',
}

@Entity('notifications')
@Index(['userId', 'isRead'])
@Index(['userId', 'createdAt'])
@Index(['type'])
@Index(['priority'])
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.notifications)
  user: User;

  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column()
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({
    type: 'enum',
    enum: NotificationPriority,
    default: NotificationPriority.MEDIUM,
  })
  priority: NotificationPriority;

  @Column({
    type: 'simple-array',
    default: 'in_app',
  })
  channels: NotificationChannel[];

  @Column({ type: 'simple-json', nullable: true })
  metadata?: {
    courseId?: string;
    lessonId?: string;
    discussionId?: string;
    paymentId?: string;
    [key: string]: any;
  };

  @Column({ nullable: true })
  actionUrl?: string;

  @Column({ nullable: true })
  actionText?: string;

  @Column({ nullable: true })
  imageUrl?: string;

  @Column({ default: false })
  isRead: boolean;

  @Column({ nullable: true })
  readAt?: Date;

  @Column({ default: false })
  isArchived: boolean;

  @Column({ nullable: true })
  archivedAt?: Date;

  @Column({ type: 'simple-json', nullable: true })
  deliveryStatus?: {
    email?: {
      sent: boolean;
      sentAt?: Date;
      error?: string;
    };
    push?: {
      sent: boolean;
      sentAt?: Date;
      error?: string;
    };
    sms?: {
      sent: boolean;
      sentAt?: Date;
      error?: string;
    };
  };

  @Column({ nullable: true })
  expiresAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}