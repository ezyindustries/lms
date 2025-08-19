import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsEnum,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DocumentType } from '../entities/document.entity';

export class UploadDocumentDto {
  @ApiProperty({
    description: 'Document filename',
  })
  @IsString()
  @IsNotEmpty()
  filename: string;

  @ApiProperty({
    description: 'Document type',
    enum: DocumentType,
  })
  @IsEnum(DocumentType)
  type: DocumentType;

  @ApiPropertyOptional({
    description: 'Course ID to associate document with',
  })
  @IsOptional()
  @IsUUID()
  courseId?: string;

  @ApiPropertyOptional({
    description: 'Additional metadata',
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class DocumentProcessingResponseDto {
  @ApiProperty({
    description: 'Document ID',
  })
  documentId: string;

  @ApiProperty({
    description: 'Processing status',
  })
  status: string;

  @ApiProperty({
    description: 'Number of chunks created',
  })
  chunkCount: number;

  @ApiPropertyOptional({
    description: 'Processing message',
  })
  message?: string;
}