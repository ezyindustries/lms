import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum UsageType {
  CHAT = 'chat',
  DOCUMENT_PROCESSING = 'document_processing',
  QUIZ_HELP = 'quiz_help',
  CODE_REVIEW = 'code_review',
  STUDY_SUGGESTIONS = 'study_suggestions',
}

@Entity('ai_usage')
export class AiUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: UsageType,
  })
  type: UsageType;

  @Column('int')
  inputTokens: number;

  @Column('int')
  outputTokens: number;

  @Column('decimal', { precision: 10, scale: 2 })
  cost: number;

  @Column()
  model: string;

  @Column('jsonb', { nullable: true })
  metadata: Record<string, any>;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}