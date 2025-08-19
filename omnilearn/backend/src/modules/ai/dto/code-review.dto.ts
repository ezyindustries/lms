import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ProgrammingLanguage {
  JAVASCRIPT = 'javascript',
  TYPESCRIPT = 'typescript',
  PYTHON = 'python',
  JAVA = 'java',
  CSHARP = 'csharp',
  CPP = 'cpp',
  GO = 'go',
  RUST = 'rust',
  PHP = 'php',
  RUBY = 'ruby',
  OTHER = 'other',
}

export enum ReviewType {
  GENERAL = 'general',
  SECURITY = 'security',
  PERFORMANCE = 'performance',
  BEST_PRACTICES = 'best_practices',
  BUG_DETECTION = 'bug_detection',
  CODE_STYLE = 'code_style',
}

export class CodeReviewDto {
  @ApiProperty({
    description: 'Code to review',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    description: 'Programming language',
    enum: ProgrammingLanguage,
  })
  @IsEnum(ProgrammingLanguage)
  language: ProgrammingLanguage;

  @ApiProperty({
    description: 'Type of review',
    enum: ReviewType,
    default: ReviewType.GENERAL,
  })
  @IsEnum(ReviewType)
  reviewType: ReviewType = ReviewType.GENERAL;

  @ApiPropertyOptional({
    description: 'Specific areas to focus on',
  })
  @IsOptional()
  @IsString()
  focusAreas?: string;

  @ApiPropertyOptional({
    description: 'Additional context about the code',
  })
  @IsOptional()
  @IsObject()
  context?: Record<string, any>;
}

export class CodeReviewResponseDto {
  @ApiProperty({
    description: 'Overall assessment',
  })
  assessment: string;

  @ApiProperty({
    description: 'Specific issues found',
  })
  issues: {
    severity: 'low' | 'medium' | 'high' | 'critical';
    type: string;
    description: string;
    lineNumber?: number;
    suggestion: string;
  }[];

  @ApiProperty({
    description: 'Positive aspects of the code',
  })
  strengths: string[];

  @ApiProperty({
    description: 'Improvement suggestions',
  })
  suggestions: {
    category: string;
    description: string;
    example?: string;
  }[];

  @ApiPropertyOptional({
    description: 'Improved version of the code',
  })
  improvedCode?: string;

  @ApiProperty({
    description: 'Overall quality score (1-10)',
  })
  qualityScore: number;
}