import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min, Max, IsObject } from 'class-validator';

export class UpdateProgressDto {
  @ApiProperty({ example: 75.5 })
  @IsNumber()
  @Min(0)
  @Max(100)
  progress: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  progressData?: {
    completedLessons?: string[];
    lastAccessedLesson?: string;
    quizScores?: Record<string, number>;
  };
}