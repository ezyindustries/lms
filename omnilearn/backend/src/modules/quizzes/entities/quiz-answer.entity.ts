import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { QuizQuestion } from './quiz-question.entity';

@Entity('quiz_answers')
@Index(['questionId', 'sortOrder'])
export class QuizAnswer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  questionId: string;

  @ManyToOne(() => QuizQuestion, (question) => question.answers, { onDelete: 'CASCADE' })
  question: QuizQuestion;

  @Column({ type: 'text' })
  answerText: string;

  @Column({ default: false })
  isCorrect: boolean;

  @Column()
  sortOrder: number;

  @Column({ nullable: true })
  imageUrl?: string;

  @Column({ type: 'text', nullable: true })
  feedback?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}