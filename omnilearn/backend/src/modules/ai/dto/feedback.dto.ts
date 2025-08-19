import {
  IsEnum,
  IsOptional,
  IsString,
  IsInt,
  Min,
  Max,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FeedbackType } from '../entities/message-feedback.entity';

export class CreateFeedbackDto {
  @ApiProperty({
    description: 'Type of feedback',
    enum: FeedbackType,
  })
  @IsEnum(FeedbackType)
  type: FeedbackType;

  @ApiPropertyOptional({
    description: 'Optional comment',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiPropertyOptional({
    description: 'Rating on 1-5 scale',
    minimum: 1,
    maximum: 5,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;
}

export class FeedbackResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: FeedbackType })
  type: FeedbackType;

  @ApiPropertyOptional()
  comment?: string;

  @ApiPropertyOptional()
  rating?: number;

  @ApiProperty()
  messageId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  createdAt: Date;
}