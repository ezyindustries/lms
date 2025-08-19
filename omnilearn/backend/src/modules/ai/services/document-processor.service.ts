import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as pdfParse from 'pdf-parse';
import * as fs from 'fs';
import { AiDocument, DocumentType, ProcessingStatus } from '../entities/document.entity';
import { VectorService } from './vector.service';

@Injectable()
export class DocumentProcessorService {
  private readonly logger = new Logger(DocumentProcessorService.name);

  constructor(
    @InjectRepository(AiDocument)
    private documentRepository: Repository<AiDocument>,
    private vectorService: VectorService,
  ) {}

  async processDocument(documentId: string): Promise<void> {
    try {
      this.logger.log(`Starting document processing for ${documentId}`);

      // Get document from database
      const document = await this.documentRepository.findOne({
        where: { id: documentId },
      });

      if (!document) {
        throw new Error(`Document ${documentId} not found`);
      }

      // Update status to processing
      await this.documentRepository.update(documentId, {
        status: ProcessingStatus.PROCESSING,
      });

      let extractedText = '';

      // Extract text based on document type
      switch (document.type) {
        case DocumentType.PDF:
          extractedText = await this.extractPdfText(document.originalPath);
          break;
        case DocumentType.TEXT:
          extractedText = await this.extractPlainText(document.originalPath);
          break;
        case DocumentType.VIDEO_TRANSCRIPT:
          extractedText = await this.extractPlainText(document.originalPath);
          break;
        case DocumentType.LESSON_CONTENT:
          extractedText = await this.extractPlainText(document.originalPath);
          break;
        default:
          throw new Error(`Unsupported document type: ${document.type}`);
      }

      if (!extractedText || extractedText.trim().length === 0) {
        throw new Error('No text could be extracted from the document');
      }

      // Clean and preprocess text
      const cleanedText = this.cleanText(extractedText);

      // Process document for vector embeddings
      const chunkCount = await this.vectorService.processDocument(
        documentId,
        cleanedText,
      );

      // Update document with extracted text and completion status
      await this.documentRepository.update(documentId, {
        extractedText: cleanedText,
        status: ProcessingStatus.COMPLETED,
        chunkCount,
        metadata: {
          ...document.metadata,
          wordCount: cleanedText.split(' ').length,
          characterCount: cleanedText.length,
          processedAt: new Date().toISOString(),
        },
      });

      this.logger.log(
        `Successfully processed document ${documentId} with ${chunkCount} chunks`,
      );
    } catch (error) {
      this.logger.error(`Error processing document ${documentId}:`, error);

      // Update status to failed
      await this.documentRepository.update(documentId, {
        status: ProcessingStatus.FAILED,
        metadata: {
          error: error.message,
          failedAt: new Date().toISOString(),
        },
      });

      throw error;
    }
  }

  private async extractPdfText(filePath: string): Promise<string> {
    try {
      const buffer = fs.readFileSync(filePath);
      const data = await pdfParse(buffer);
      return data.text;
    } catch (error) {
      this.logger.error(`Error extracting PDF text from ${filePath}:`, error);
      throw new Error(`Failed to extract text from PDF: ${error.message}`);
    }
  }

  private async extractPlainText(filePath: string): Promise<string> {
    try {
      return fs.readFileSync(filePath, 'utf-8');
    } catch (error) {
      this.logger.error(`Error reading text file ${filePath}:`, error);
      throw new Error(`Failed to read text file: ${error.message}`);
    }
  }

  private cleanText(text: string): string {
    return text
      // Remove excessive whitespace
      .replace(/\s+/g, ' ')
      // Remove control characters
      .replace(/[\x00-\x1F\x7F]/g, '')
      // Remove multiple consecutive newlines
      .replace(/\n{3,}/g, '\n\n')
      // Remove extra spaces around punctuation
      .replace(/\s+([.!?])/g, '$1')
      // Trim whitespace
      .trim();
  }

  async reprocessDocument(documentId: string): Promise<void> {
    try {
      // Delete existing vectors
      await this.vectorService.deleteDocumentVectors(documentId);

      // Reset document status
      await this.documentRepository.update(documentId, {
        status: ProcessingStatus.PENDING,
        extractedText: null,
        chunkCount: 0,
      });

      // Reprocess
      await this.processDocument(documentId);
    } catch (error) {
      this.logger.error(`Error reprocessing document ${documentId}:`, error);
      throw error;
    }
  }

  async deleteDocument(documentId: string): Promise<void> {
    try {
      // Delete vectors first
      await this.vectorService.deleteDocumentVectors(documentId);

      // Get document to delete file
      const document = await this.documentRepository.findOne({
        where: { id: documentId },
      });

      if (document) {
        // Delete physical file if it exists
        try {
          if (fs.existsSync(document.originalPath)) {
            fs.unlinkSync(document.originalPath);
          }
        } catch (fileError) {
          this.logger.warn(
            `Could not delete file ${document.originalPath}:`,
            fileError,
          );
        }

        // Delete database record
        await this.documentRepository.delete(documentId);
      }

      this.logger.log(`Successfully deleted document ${documentId}`);
    } catch (error) {
      this.logger.error(`Error deleting document ${documentId}:`, error);
      throw error;
    }
  }

  async getProcessingStatus(documentId: string): Promise<{
    status: ProcessingStatus;
    progress?: number;
    chunkCount?: number;
    error?: string;
  }> {
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
      select: ['status', 'chunkCount', 'metadata'],
    });

    if (!document) {
      throw new Error(`Document ${documentId} not found`);
    }

    return {
      status: document.status,
      chunkCount: document.chunkCount,
      error: document.metadata?.error,
    };
  }
}