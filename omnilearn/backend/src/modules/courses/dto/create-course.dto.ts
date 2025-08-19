import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
  MaxLength,
} from 'class-validator';
import { CourseLevel } from '../entities/course.entity';

export class CreateCourseDto {
  @ApiProperty({ example: 'Complete NestJS Course' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty({ example: 'Learn NestJS from scratch to advanced level' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ example: 'Master NestJS in 30 days' })
  @IsString()
  @IsOptional()
  @MaxLength(300)
  shortDescription?: string;

  @ApiProperty({ example: 'Programming' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ enum: CourseLevel, default: CourseLevel.BEGINNER })
  @IsEnum(CourseLevel)
  level: CourseLevel;

  @ApiProperty({ example: 99.99 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: 79.99 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  discountPrice?: number;

  @ApiPropertyOptional({ example: 600 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  duration?: number;

  @ApiPropertyOptional({ example: 'https://example.com/thumbnail.jpg' })
  @IsUrl()
  @IsOptional()
  thumbnail?: string;

  @ApiPropertyOptional({ example: 'https://example.com/preview.mp4' })
  @IsUrl()
  @IsOptional()
  previewVideo?: string;

  @ApiPropertyOptional({ example: ['nestjs', 'nodejs', 'typescript'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({
    example: [
      'Build production-ready NestJS applications',
      'Understand NestJS architecture',
    ],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  learningOutcomes?: string[];

  @ApiPropertyOptional({
    example: ['Basic JavaScript knowledge', 'Understanding of Node.js'],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  requirements?: string[];
}