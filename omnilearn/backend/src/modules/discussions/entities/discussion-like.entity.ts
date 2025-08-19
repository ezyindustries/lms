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
import { DiscussionReply } from './discussion-reply.entity';

export enum LikeType {
  DISCUSSION = 'discussion',
  REPLY = 'reply',
}

@Entity('discussion_likes')
@Unique(['targetId', 'userId', 'type'])
@Index(['targetId', 'type'])
@Index(['userId'])
export class DiscussionLike {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  targetId: string; // Either discussionId or replyId

  @Column({
    type: 'enum',
    enum: LikeType,
  })
  type: LikeType;

  @Column()
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Discussion, { nullable: true, onDelete: 'CASCADE' })
  discussion?: Discussion;

  @ManyToOne(() => DiscussionReply, { nullable: true, onDelete: 'CASCADE' })
  reply?: DiscussionReply;

  @CreateDateColumn()
  createdAt: Date;
}