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
import { Course } from '../../courses/entities/course.entity';

export enum AnnouncementType {
  COURSE = 'course',
  GENERAL = 'general',
  URGENT = 'urgent',
}

export enum AnnouncementStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  SCHEDULED = 'scheduled',
  ARCHIVED = 'archived',
}

@Entity('announcements')
@Index(['courseId'])
@Index(['instructorId'])
@Index(['status'])
@Index(['type'])
export class Announcement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({
    type: 'enum',
    enum: AnnouncementType,
    default: AnnouncementType.COURSE,
  })
  type: AnnouncementType;

  @Column({
    type: 'enum',
    enum: AnnouncementStatus,
    default: AnnouncementStatus.DRAFT,
  })
  status: AnnouncementStatus;

  @Column()
  instructorId: string;

  @ManyToOne(() => User, (user) => user.id)
  instructor: User;

  @Column({ nullable: true })
  courseId?: string;

  @ManyToOne(() => Course, (course) => course.id, { nullable: true })
  course?: Course;

  @Column({ default: false })
  sendEmail: boolean;

  @Column({ default: false })
  sendPush: boolean;

  @Column({ default: false })
  sendSms: boolean;

  @Column({ nullable: true })
  scheduledAt?: Date;

  @Column({ nullable: true })
  publishedAt?: Date;

  @Column({ default: 0 })
  viewCount: number;

  @Column('simple-json', { nullable: true })
  metadata?: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}