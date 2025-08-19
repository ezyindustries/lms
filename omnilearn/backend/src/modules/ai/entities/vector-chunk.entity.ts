import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { AiDocument } from './document.entity';

@Entity('vector_chunks')
export class VectorChunk {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  content: string;

  @Column('vector(1536)') // OpenAI embedding dimension
  embedding: number[];

  @Column('jsonb', { nullable: true })
  metadata: Record<string, any>;

  @Column('int')
  chunkIndex: number;

  @Column('int')
  startPosition: number;

  @Column('int')
  endPosition: number;

  @ManyToOne(() => AiDocument, (document) => document.id)
  @JoinColumn({ name: 'document_id' })
  document: AiDocument;

  @Column({ name: 'document_id' })
  documentId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}