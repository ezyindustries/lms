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
import { User } from '../../users/entities/user.entity';
import { Course } from '../../courses/entities/course.entity';
import { Lesson } from '../../lessons/entities/lesson.entity';
import { DiscussionReply } from './discussion-reply.entity';

export enum DiscussionType {
  QUESTION = 'question',
  DISCUSSION = 'discussion',
  ANNOUNCEMENT = 'announcement',
  RESOURCE = 'resource',
}

export enum DiscussionStatus {
  OPEN = 'open',
  CLOSED = 'closed',
  RESOLVED = 'resolved',
  PINNED = 'pinned',
}

@Entity('discussions')
@Index(['courseId'])
@Index(['authorId'])
@Index(['status'])
@Index(['type'])
@Index(['createdAt'])
export class Discussion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column()
  authorId: string;

  @ManyToOne(() => User, (user) => user.discussions)
  author: User;

  @Column()
  courseId: string;

  @ManyToOne(() => Course, (course) => course.discussions)
  course: Course;

  @Column({ nullable: true })
  lessonId?: string;

  @ManyToOne(() => Lesson, { nullable: true })
  lesson?: Lesson;

  @Column({
    type: 'enum',
    enum: DiscussionType,
    default: DiscussionType.DISCUSSION,
  })
  type: DiscussionType;

  @Column({
    type: 'enum',
    enum: DiscussionStatus,
    default: DiscussionStatus.OPEN,
  })
  status: DiscussionStatus;

  @Column({ default: false })
  isPinned: boolean;

  @Column({ default: false })
  isLocked: boolean;

  @Column({ default: false })
  isAnonymous: boolean;

  @Column({ default: 0 })
  viewCount: number;

  @Column({ default: 0 })
  replyCount: number;

  @Column({ default: 0 })
  likeCount: number;

  @Column({ type: 'simple-array', nullable: true })
  likedBy?: string[]; // User IDs who liked this discussion

  @Column({ type: 'simple-array', nullable: true })
  tags?: string[];

  @Column({ type: 'simple-json', nullable: true })
  attachments?: {
    name: string;
    url: string;
    size: number;
    type: string;
  }[];

  @Column({ nullable: true })
  acceptedReplyId?: string;

  @Column({ nullable: true })
  lastReplyAt?: Date;

  @Column({ nullable: true })
  lastReplyById?: string;

  @OneToMany(() => DiscussionReply, (reply) => reply.discussion)
  replies: DiscussionReply[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  editedAt?: Date;
}