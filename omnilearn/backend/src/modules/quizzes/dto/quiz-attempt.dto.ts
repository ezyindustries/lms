import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsUUID,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class StartQuizAttemptDto {
  @ApiProperty({ description: 'Quiz ID' })
  @IsUUID()
  quizId: string;

  @ApiProperty({ description: 'Enrollment ID' })
  @IsUUID()
  enrollmentId: string;
}

export class SubmitAnswerDto {
  @ApiProperty({ description: 'Question ID being answered' })
  @IsUUID()
  questionId: string;

  @ApiPropertyOptional({ description: 'Selected answer ID for multiple choice questions' })
  @IsOptional()
  @IsUUID()
  selectedAnswerId?: string;

  @ApiPropertyOptional({ description: 'Answer text for short answer/essay questions' })
  @IsOptional()
  @IsString()
  answerText?: string;

  @ApiPropertyOptional({ 
    description: 'Multiple selected answer IDs for multiple selection questions',
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  selectedAnswerIds?: string[];

  @ApiPropertyOptional({ description: 'Time spent on this question in seconds' })
  @IsOptional()
  @IsNumber()
  timeSpent?: number;
}

export class SubmitQuizDto {
  @ApiPropertyOptional({ 
    description: 'Additional feedback or comments',
    type: String 
  })
  @IsOptional()
  @IsString()
  feedback?: string;

  @ApiPropertyOptional({ description: 'Flag for early submission' })
  @IsOptional()
  @IsBoolean()
  earlySubmission?: boolean;
}

export class QuizAnalyticsFilterDto {
  @ApiPropertyOptional({ description: 'Start date for analytics' })
  @IsOptional()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional({ description: 'End date for analytics' })
  @IsOptional()
  @Type(() => Date)
  endDate?: Date;

  @ApiPropertyOptional({ description: 'Filter by attempt status' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Include only passed attempts' })
  @IsOptional()
  @IsBoolean()
  passedOnly?: boolean;
}

export class QuizAttemptFilterDto {
  @ApiPropertyOptional({ description: 'Filter by attempt status' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Filter by user ID' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({ description: 'Page number for pagination' })
  @IsOptional()
  @IsNumber()
  page?: number;

  @ApiPropertyOptional({ description: 'Number of items per page' })
  @IsOptional()
  @IsNumber()
  limit?: number;
}