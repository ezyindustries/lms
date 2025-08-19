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
import { Quiz } from './quiz.entity';
import { QuizAnswer } from './quiz-answer.entity';

export enum QuestionType {
  MULTIPLE_CHOICE = 'multiple_choice',
  TRUE_FALSE = 'true_false',
  SHORT_ANSWER = 'short_answer',
  ESSAY = 'essay',
  MATCHING = 'matching',
  ORDERING = 'ordering',
  FILL_IN_BLANK = 'fill_in_blank',
}

export enum QuestionDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

@Entity('quiz_questions')
@Index(['quizId', 'sortOrder'])
@Index(['type'])
export class QuizQuestion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  quizId: string;

  @ManyToOne(() => Quiz, (quiz) => quiz.questions, { onDelete: 'CASCADE' })
  quiz: Quiz;

  @Column({ type: 'text' })
  question: string;

  @Column({
    type: 'enum',
    enum: QuestionType,
    default: QuestionType.MULTIPLE_CHOICE,
  })
  type: QuestionType;

  @Column({
    type: 'enum',
    enum: QuestionDifficulty,
    default: QuestionDifficulty.MEDIUM,
  })
  difficulty: QuestionDifficulty;

  @Column({ default: 1 })
  points: number;

  @Column()
  sortOrder: number;

  @Column({ nullable: true })
  imageUrl?: string;

  @Column({ nullable: true })
  audioUrl?: string;

  @Column({ type: 'text', nullable: true })
  explanation?: string;

  @Column({ type: 'text', nullable: true })
  hint?: string;

  @Column({ type: 'simple-json', nullable: true })
  correctAnswer?: any; // For short answer, essay, etc.

  @Column({ type: 'simple-json', nullable: true })
  matchingPairs?: {
    left: string;
    right: string;
  }[];

  @Column({ type: 'simple-array', nullable: true })
  correctOrder?: string[]; // For ordering questions

  @Column({ type: 'simple-json', nullable: true })
  fillInBlanks?: {
    text: string;
    blanks: string[];
  };

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isRequired: boolean;

  @Column({ nullable: true })
  tags?: string;

  @OneToMany(() => QuizAnswer, (answer) => answer.question, { cascade: true })
  answers: QuizAnswer[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}