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
import { Discussion } from './discussion.entity';

@Entity('discussion_replies')
@Index(['discussionId'])
@Index(['authorId'])
@Index(['parentId'])
@Index(['createdAt'])
export class DiscussionReply {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  content: string;

  @Column()
  discussionId: string;

  @ManyToOne(() => Discussion, (discussion) => discussion.replies, { onDelete: 'CASCADE' })
  discussion: Discussion;

  @Column()
  authorId: string;

  @ManyToOne(() => User, (user) => user.discussionReplies)
  author: User;

  @Column({ nullable: true })
  parentId?: string;

  @ManyToOne(() => DiscussionReply, (reply) => reply.children, { nullable: true })
  parent?: DiscussionReply;

  @OneToMany(() => DiscussionReply, (reply) => reply.parent)
  children: DiscussionReply[];

  @Column({ default: false })
  isAccepted: boolean;

  @Column({ default: false })
  isInstructorReply: boolean;

  @Column({ default: false })
  isAnonymous: boolean;

  @Column({ default: 0 })
  likeCount: number;

  @Column({ type: 'simple-array', nullable: true })
  likedBy?: string[]; // User IDs who liked this reply

  @Column({ type: 'simple-json', nullable: true })
  attachments?: {
    name: string;
    url: string;
    size: number;
    type: string;
  }[];

  @Column({ default: false })
  isEdited: boolean;

  @Column({ nullable: true })
  editedAt?: Date;

  @Column({ default: false })
  isDeleted: boolean;

  @Column({ nullable: true })
  deletedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}