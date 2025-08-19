import { IsOptional, IsEnum, IsString, IsArray, IsBoolean } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { DiscussionType, DiscussionStatus } from '../entities/discussion.entity';

export enum DiscussionSortBy {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  LAST_REPLY_AT = 'lastReplyAt',
  REPLY_COUNT = 'replyCount',
  LIKE_COUNT = 'likeCount',
  VIEW_COUNT = 'viewCount',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class DiscussionFilterDto extends PaginationDto {
  @ApiPropertyOptional({ enum: DiscussionType, description: 'Filter by discussion type' })
  @IsOptional()
  @IsEnum(DiscussionType)
  type?: DiscussionType;

  @ApiPropertyOptional({ enum: DiscussionStatus, description: 'Filter by discussion status' })
  @IsOptional()
  @IsEnum(DiscussionStatus)
  status?: DiscussionStatus;

  @ApiPropertyOptional({ description: 'Filter by lesson ID' })
  @IsOptional()
  @IsString()
  lessonId?: string;

  @ApiPropertyOptional({ description: 'Filter by author ID' })
  @IsOptional()
  @IsString()
  authorId?: string;

  @ApiPropertyOptional({ description: 'Search in title and content' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Filter by tags' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => Array.isArray(value) ? value : [value])
  tags?: string[];

  @ApiPropertyOptional({ description: 'Show only pinned discussions' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  isPinned?: boolean;

  @ApiPropertyOptional({ description: 'Show only discussions with accepted answers' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  hasAcceptedAnswer?: boolean;

  @ApiPropertyOptional({ description: 'Show only unanswered discussions' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  unanswered?: boolean;

  @ApiPropertyOptional({ description: 'Show only my discussions' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  myDiscussions?: boolean;

  @ApiPropertyOptional({ enum: DiscussionSortBy, default: DiscussionSortBy.LAST_REPLY_AT })
  @IsOptional()
  @IsEnum(DiscussionSortBy)
  sortBy?: DiscussionSortBy = DiscussionSortBy.LAST_REPLY_AT;

  @ApiPropertyOptional({ enum: SortOrder, default: SortOrder.DESC })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.DESC;
}