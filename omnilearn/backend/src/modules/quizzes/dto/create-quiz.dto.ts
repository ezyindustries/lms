import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsDate,
  IsArray,
  ValidateNested,
  Min,
  Max,
  IsUUID,
} from 'class-validator';
import { QuizType, QuizStatus } from '../entities/quiz.entity';
import { CreateQuizQuestionDto } from './create-quiz-question.dto';

export class CreateQuizDto {
  @ApiProperty({ description: 'Quiz title' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ description: 'Quiz description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Course ID this quiz belongs to' })
  @IsUUID()
  courseId: string;

  @ApiPropertyOptional({ 
    enum: QuizType,
    default: QuizType.PRACTICE,
    description: 'Type of quiz' 
  })
  @IsOptional()
  @IsEnum(QuizType)
  type?: QuizType;

  @ApiPropertyOptional({ 
    enum: QuizStatus,
    default: QuizStatus.DRAFT,
    description: 'Quiz status' 
  })
  @IsOptional()
  @IsEnum(QuizStatus)
  status?: QuizStatus;

  @ApiPropertyOptional({ 
    default: 1,
    minimum: 1,
    description: 'Maximum number of attempts allowed' 
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxAttempts?: number;

  @ApiPropertyOptional({ 
    default: 60,
    minimum: 1,
    description: 'Time limit in minutes' 
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  timeLimitMinutes?: number;

  @ApiPropertyOptional({ 
    default: 70,
    minimum: 0,
    maximum: 100,
    description: 'Passing score percentage' 
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  passingScore?: number;

  @ApiPropertyOptional({ 
    default: true,
    description: 'Whether to shuffle questions' 
  })
  @IsOptional()
  @IsBoolean()
  shuffleQuestions?: boolean;

  @ApiPropertyOptional({ 
    default: true,
    description: 'Whether to shuffle answer options' 
  })
  @IsOptional()
  @IsBoolean()
  shuffleAnswers?: boolean;

  @ApiPropertyOptional({ 
    default: true,
    description: 'Whether to show correct answers after completion' 
  })
  @IsOptional()
  @IsBoolean()
  showCorrectAnswers?: boolean;

  @ApiPropertyOptional({ 
    default: false,
    description: 'Whether to show score immediately after completion' 
  })
  @IsOptional()
  @IsBoolean()
  showScoreImmediately?: boolean;

  @ApiPropertyOptional({ 
    default: true,
    description: 'Whether to allow reviewing after submission' 
  })
  @IsOptional()
  @IsBoolean()
  allowReview?: boolean;

  @ApiPropertyOptional({ description: 'Quiz instructions' })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({ description: 'Message shown on successful completion' })
  @IsOptional()
  @IsString()
  successMessage?: string;

  @ApiPropertyOptional({ description: 'Message shown on failure' })
  @IsOptional()
  @IsString()
  failureMessage?: string;

  @ApiPropertyOptional({ description: 'Quiz availability start date' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  availableFrom?: Date;

  @ApiPropertyOptional({ description: 'Quiz availability end date' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  availableUntil?: Date;

  @ApiPropertyOptional({ 
    type: [CreateQuizQuestionDto],
    description: 'Quiz questions' 
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuizQuestionDto)
  questions?: CreateQuizQuestionDto[];
}