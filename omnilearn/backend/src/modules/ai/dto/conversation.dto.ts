import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MessageRole, MessageType } from '../entities/message.entity';
import { IsOptional, IsInt, Min, Max } from 'class-validator';

export class MessageDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  content: string;

  @ApiProperty({ enum: MessageRole })
  role: MessageRole;

  @ApiProperty({ enum: MessageType })
  type: MessageType;

  @ApiPropertyOptional()
  citationSources?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional()
  metadata?: Record<string, any>;
}

export class ConversationDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  context: string;

  @ApiPropertyOptional()
  courseId?: string;

  @ApiProperty({ type: [MessageDto] })
  messages: MessageDto[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class ConversationListDto {
  @ApiProperty({ type: [ConversationDto] })
  conversations: ConversationDto[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;
}

export class ConversationFilterDto {
  @ApiPropertyOptional({
    description: 'Page number',
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Items per page',
    default: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Filter by course ID',
  })
  @IsOptional()
  courseId?: string;

  @ApiPropertyOptional({
    description: 'Search in conversation titles and messages',
  })
  @IsOptional()
  search?: string;
}