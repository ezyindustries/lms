import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsOptional, IsEnum, IsObject } from 'class-validator';

export enum SuggestionType {
  NEXT_TOPICS = 'next_topics',
  REVIEW_WEAK_AREAS = 'review_weak_areas',
  PRACTICE_EXERCISES = 'practice_exercises',
  STUDY_SCHEDULE = 'study_schedule',
  RELATED_COURSES = 'related_courses',
}

export enum DifficultyLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export class StudySuggestionsDto {
  @ApiProperty({
    description: 'Course ID to generate suggestions for',
  })
  @IsUUID()
  courseId: string;

  @ApiPropertyOptional({
    description: 'Type of suggestions to generate',
    enum: SuggestionType,
  })
  @IsOptional()
  @IsEnum(SuggestionType)
  suggestionType?: SuggestionType;

  @ApiPropertyOptional({
    description: 'Additional context for personalization',
  })
  @IsOptional()
  @IsObject()
  context?: Record<string, any>;
}

export class StudySuggestionItem {
  @ApiProperty({
    description: 'Suggestion title',
  })
  title: string;

  @ApiProperty({
    description: 'Detailed description',
  })
  description: string;

  @ApiProperty({
    description: 'Difficulty level',
    enum: DifficultyLevel,
  })
  difficulty: DifficultyLevel;

  @ApiProperty({
    description: 'Estimated time to complete (in minutes)',
  })
  estimatedTime: number;

  @ApiPropertyOptional({
    description: 'Related resources',
  })
  resources?: {
    type: 'lesson' | 'quiz' | 'document' | 'video' | 'external';
    title: string;
    url?: string;
    description?: string;
  }[];

  @ApiProperty({
    description: 'Priority score (1-10)',
  })
  priority: number;
}

export class StudySuggestionsResponseDto {
  @ApiProperty({
    description: 'Course information',
  })
  course: {
    id: string;
    title: string;
    progress: number;
  };

  @ApiProperty({
    description: 'Student performance analysis',
  })
  analysis: {
    strengths: string[];
    weaknesses: string[];
    overallProgress: number;
    recommendedFocus: string;
  };

  @ApiProperty({
    description: 'Personalized study suggestions',
    type: [StudySuggestionItem],
  })
  suggestions: StudySuggestionItem[];

  @ApiProperty({
    description: 'Recommended study schedule',
  })
  schedule: {
    dailyMinutes: number;
    weeklyGoals: string[];
    priorityOrder: string[];
  };

  @ApiProperty({
    description: 'Generation timestamp',
  })
  generatedAt: Date;
}