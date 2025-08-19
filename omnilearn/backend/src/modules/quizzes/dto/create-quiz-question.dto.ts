import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsBoolean,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { QuestionType, QuestionDifficulty } from '../entities/quiz-question.entity';
import { CreateQuizAnswerDto } from './create-quiz-answer.dto';

export class CreateQuizQuestionDto {
  @ApiProperty({ description: 'Question text' })
  @IsString()
  question: string;

  @ApiPropertyOptional({ 
    enum: QuestionType,
    default: QuestionType.MULTIPLE_CHOICE,
    description: 'Type of question' 
  })
  @IsOptional()
  @IsEnum(QuestionType)
  type?: QuestionType;

  @ApiPropertyOptional({ 
    enum: QuestionDifficulty,
    default: QuestionDifficulty.MEDIUM,
    description: 'Question difficulty level' 
  })
  @IsOptional()
  @IsEnum(QuestionDifficulty)
  difficulty?: QuestionDifficulty;

  @ApiPropertyOptional({ 
    default: 1,
    minimum: 1,
    description: 'Points awarded for correct answer' 
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  points?: number;

  @ApiProperty({ 
    minimum: 1,
    description: 'Sort order of the question' 
  })
  @IsNumber()
  @Min(1)
  sortOrder: number;

  @ApiPropertyOptional({ description: 'Image URL for the question' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Audio URL for the question' })
  @IsOptional()
  @IsString()
  audioUrl?: string;

  @ApiPropertyOptional({ description: 'Explanation for the correct answer' })
  @IsOptional()
  @IsString()
  explanation?: string;

  @ApiPropertyOptional({ description: 'Hint for the question' })
  @IsOptional()
  @IsString()
  hint?: string;

  @ApiPropertyOptional({ description: 'Correct answer for short answer/essay questions' })
  @IsOptional()
  correctAnswer?: any;

  @ApiPropertyOptional({ 
    description: 'Matching pairs for matching questions',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        left: { type: 'string' },
        right: { type: 'string' }
      }
    }
  })
  @IsOptional()
  matchingPairs?: { left: string; right: string }[];

  @ApiPropertyOptional({ 
    description: 'Correct order for ordering questions',
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  correctOrder?: string[];

  @ApiPropertyOptional({ 
    description: 'Fill in the blanks configuration',
    type: 'object',
    properties: {
      text: { type: 'string' },
      blanks: { type: 'array', items: { type: 'string' } }
    }
  })
  @IsOptional()
  fillInBlanks?: {
    text: string;
    blanks: string[];
  };

  @ApiPropertyOptional({ 
    default: true,
    description: 'Whether the question is active' 
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ 
    default: false,
    description: 'Whether the question is required' 
  })
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @ApiPropertyOptional({ description: 'Tags for categorizing the question' })
  @IsOptional()
  @IsString()
  tags?: string;

  @ApiPropertyOptional({ 
    type: [CreateQuizAnswerDto],
    description: 'Answer options for the question' 
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuizAnswerDto)
  answers?: CreateQuizAnswerDto[];
}