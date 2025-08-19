import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Conversation } from './conversation.entity';
import { MessageFeedback } from './message-feedback.entity';

export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system',
}

export enum MessageType {
  TEXT = 'text',
  CODE = 'code',
  PDF_ANALYSIS = 'pdf_analysis',
  QUIZ_HELP = 'quiz_help',
  STUDY_SUGGESTION = 'study_suggestion',
}

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  content: string;

  @Column({
    type: 'enum',
    enum: MessageRole,
  })
  role: MessageRole;

  @Column({
    type: 'enum',
    enum: MessageType,
    default: MessageType.TEXT,
  })
  type: MessageType;

  @Column('jsonb', { nullable: true })
  metadata: Record<string, any>;

  @Column('text', { nullable: true })
  citationSources: string;

  @Column('int', { default: 0 })
  tokenCount: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  cost: number;

  @ManyToOne(() => Conversation, (conversation) => conversation.messages)
  @JoinColumn({ name: 'conversation_id' })
  conversation: Conversation;

  @Column({ name: 'conversation_id' })
  conversationId: string;

  @OneToMany(() => MessageFeedback, (feedback) => feedback.message, {
    cascade: true,
  })
  feedback: MessageFeedback[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}