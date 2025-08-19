import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  Min,
} from 'class-validator';

export class CreateQuizAnswerDto {
  @ApiProperty({ description: 'Answer text' })
  @IsString()
  answerText: string;

  @ApiPropertyOptional({ 
    default: false,
    description: 'Whether this is the correct answer' 
  })
  @IsOptional()
  @IsBoolean()
  isCorrect?: boolean;

  @ApiProperty({ 
    minimum: 1,
    description: 'Sort order of the answer' 
  })
  @IsNumber()
  @Min(1)
  sortOrder: number;

  @ApiPropertyOptional({ description: 'Image URL for the answer' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Feedback for this answer choice' })
  @IsOptional()
  @IsString()
  feedback?: string;
}