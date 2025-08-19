import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  Index,
  Unique,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Discussion } from './discussion.entity';

@Entity('discussion_subscriptions')
@Unique(['discussionId', 'userId'])
@Index(['discussionId'])
@Index(['userId'])
export class DiscussionSubscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  discussionId: string;

  @ManyToOne(() => Discussion, { onDelete: 'CASCADE' })
  discussion: Discussion;

  @Column()
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @Column({ default: true })
  emailNotifications: boolean;

  @Column({ default: true })
  inAppNotifications: boolean;

  @CreateDateColumn()
  createdAt: Date;
}