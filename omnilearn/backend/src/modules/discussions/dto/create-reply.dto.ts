import { IsString, IsOptional, IsArray, IsBoolean, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AttachmentDto } from './create-discussion.dto';

export class CreateReplyDto {
  @ApiProperty({ description: 'Reply content in markdown format' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ description: 'Parent reply ID for threaded discussions' })
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiPropertyOptional({ description: 'Whether the reply should be anonymous' })
  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean = false;

  @ApiPropertyOptional({ description: 'File attachments', type: [AttachmentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}