import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsOptional,
  IsEnum,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum QuizHelpType {
  HINT = 'hint',
  EXPLANATION = 'explanation',
  CONCEPT_REVIEW = 'concept_review',
  SIMILAR_EXAMPLES = 'similar_examples',
}

export class QuizHelpDto {
  @ApiProperty({
    description: 'Quiz ID',
  })
  @IsUUID()
  quizId: string;

  @ApiProperty({
    description: 'Question ID or content',
  })
  @IsString()
  @IsNotEmpty()
  question: string;

  @ApiProperty({
    description: 'Type of help requested',
    enum: QuizHelpType,
  })
  @IsEnum(QuizHelpType)
  helpType: QuizHelpType;

  @ApiPropertyOptional({
    description: 'Student current answer (for context)',
  })
  @IsOptional()
  @IsString()
  studentAnswer?: string;

  @ApiPropertyOptional({
    description: 'Additional context',
  })
  @IsOptional()
  @IsObject()
  context?: Record<string, any>;
}

export class QuizHelpResponseDto {
  @ApiProperty({
    description: 'AI help response',
  })
  response: string;

  @ApiProperty({
    description: 'Type of help provided',
    enum: QuizHelpType,
  })
  helpType: QuizHelpType;

  @ApiPropertyOptional({
    description: 'Related concepts or topics',
  })
  relatedConcepts?: string[];

  @ApiPropertyOptional({
    description: 'Suggested study materials',
  })
  studyMaterials?: {
    title: string;
    type: 'lesson' | 'document' | 'video';
    url?: string;
  }[];

  @ApiProperty({
    description: 'Confidence level of the response',
  })
  confidence: number;
}