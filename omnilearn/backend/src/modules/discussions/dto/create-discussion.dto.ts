import { IsString, IsEnum, IsOptional, IsArray, IsBoolean, ValidateNested } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DiscussionType } from '../entities/discussion.entity';

export class AttachmentDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  url: string;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  size: number;
}

export class CreateDiscussionDto {
  @ApiProperty({ description: 'Discussion title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Discussion content in markdown format' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ enum: DiscussionType, default: DiscussionType.DISCUSSION })
  @IsOptional()
  @IsEnum(DiscussionType)
  type?: DiscussionType = DiscussionType.DISCUSSION;

  @ApiPropertyOptional({ description: 'Optional lesson ID if discussion is related to specific lesson' })
  @IsOptional()
  @IsString()
  lessonId?: string;

  @ApiPropertyOptional({ description: 'Whether the discussion should be anonymous' })
  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean = false;

  @ApiPropertyOptional({ description: 'Tags for categorizing the discussion' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => Array.isArray(value) ? value : [value])
  tags?: string[];

  @ApiPropertyOptional({ description: 'File attachments', type: [AttachmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}