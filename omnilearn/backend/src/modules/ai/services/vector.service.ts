import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OpenAIEmbeddings } from '@langchain/openai';
import { VectorChunk } from '../entities/vector-chunk.entity';
import { AiDocument } from '../entities/document.entity';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

export interface SimilaritySearchResult {
  content: string;
  similarity: number;
  metadata: Record<string, any>;
  documentId: string;
}

@Injectable()
export class VectorService {
  private readonly logger = new Logger(VectorService.name);
  private embeddings: OpenAIEmbeddings;
  private textSplitter: RecursiveCharacterTextSplitter;

  constructor(
    @InjectRepository(VectorChunk)
    private vectorChunkRepository: Repository<VectorChunk>,
    @InjectRepository(AiDocument)
    private documentRepository: Repository<AiDocument>,
  ) {
    this.embeddings = new OpenAIEmbeddings({
      modelName: 'text-embedding-3-small',
      dimensions: 1536,
    });

    this.textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
      separators: ['\n\n', '\n', '. ', '? ', '! ', ' ', ''],
    });
  }

  async processDocument(documentId: string, text: string): Promise<number> {
    try {
      this.logger.log(`Processing document ${documentId} for vector embeddings`);

      // Split text into chunks
      const chunks = await this.textSplitter.splitText(text);
      this.logger.log(`Created ${chunks.length} chunks for document ${documentId}`);

      // Generate embeddings for each chunk
      const embeddings = await this.embeddings.embedDocuments(chunks);

      // Save chunks with embeddings
      const vectorChunks: Partial<VectorChunk>[] = [];
      let startPosition = 0;

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const embedding = embeddings[i];
        const endPosition = startPosition + chunk.length;

        vectorChunks.push({
          content: chunk,
          embedding: embedding,
          chunkIndex: i,
          startPosition,
          endPosition,
          documentId,
          metadata: {
            chunkLength: chunk.length,
            wordCount: chunk.split(' ').length,
          },
        });

        startPosition = endPosition;
      }

      // Batch insert chunks
      await this.vectorChunkRepository.save(vectorChunks);

      // Update document chunk count
      await this.documentRepository.update(documentId, {
        chunkCount: chunks.length,
      });

      this.logger.log(`Successfully processed ${chunks.length} chunks for document ${documentId}`);
      return chunks.length;
    } catch (error) {
      this.logger.error(`Error processing document ${documentId}:`, error);
      throw error;
    }
  }

  async similaritySearch(
    query: string,
    options: {
      limit?: number;
      threshold?: number;
      courseId?: string;
      documentIds?: string[];
    } = {},
  ): Promise<SimilaritySearchResult[]> {
    try {
      const { limit = 5, threshold = 0.7, courseId, documentIds } = options;

      // Generate query embedding
      const queryEmbedding = await this.embeddings.embedQuery(query);

      // Build query
      let queryBuilder = this.vectorChunkRepository
        .createQueryBuilder('chunk')
        .leftJoinAndSelect('chunk.document', 'document')
        .select([
          'chunk.id',
          'chunk.content',
          'chunk.metadata',
          'chunk.documentId',
          'document.filename',
          'document.type',
          'document.courseId',
        ])
        .addSelect(
          `1 - (chunk.embedding <=> :queryEmbedding)`,
          'similarity',
        )
        .setParameter('queryEmbedding', JSON.stringify(queryEmbedding))
        .where(`1 - (chunk.embedding <=> :queryEmbedding) > :threshold`, {
          threshold,
        })
        .orderBy('similarity', 'DESC')
        .limit(limit);

      // Add course filter if provided
      if (courseId) {
        queryBuilder = queryBuilder.andWhere('document.courseId = :courseId', {
          courseId,
        });
      }

      // Add document filter if provided
      if (documentIds && documentIds.length > 0) {
        queryBuilder = queryBuilder.andWhere('chunk.documentId IN (:...documentIds)', {
          documentIds,
        });
      }

      const results = await queryBuilder.getRawAndEntities();

      return results.raw.map((raw, index) => ({
        content: results.entities[index].content,
        similarity: parseFloat(raw.similarity),
        metadata: {
          ...results.entities[index].metadata,
          filename: raw.document_filename,
          documentType: raw.document_type,
          courseId: raw.document_courseId,
        },
        documentId: results.entities[index].documentId,
      }));
    } catch (error) {
      this.logger.error('Error performing similarity search:', error);
      throw error;
    }
  }

  async deleteDocumentVectors(documentId: string): Promise<void> {
    try {
      await this.vectorChunkRepository.delete({ documentId });
      this.logger.log(`Deleted vectors for document ${documentId}`);
    } catch (error) {
      this.logger.error(`Error deleting vectors for document ${documentId}:`, error);
      throw error;
    }
  }

  async getDocumentChunks(documentId: string): Promise<VectorChunk[]> {
    return this.vectorChunkRepository.find({
      where: { documentId },
      order: { chunkIndex: 'ASC' },
    });
  }

  async searchWithinDocument(
    documentId: string,
    query: string,
    limit: number = 3,
  ): Promise<SimilaritySearchResult[]> {
    return this.similaritySearch(query, {
      limit,
      documentIds: [documentId],
    });
  }
}