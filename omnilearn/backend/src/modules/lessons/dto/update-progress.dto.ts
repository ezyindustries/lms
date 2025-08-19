import { IsNumber, IsOptional, Min, Max, IsArray, IsString, IsObject, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

class NoteDto {
  @ApiProperty()
  @IsNumber()
  timestamp: number;

  @ApiProperty()
  @IsString()
  content: string;
}

class BookmarkDto {
  @ApiProperty()
  @IsNumber()
  timestamp: number;

  @ApiProperty()
  @IsString()
  title: string;
}

export class UpdateProgressDto {
  @ApiProperty({ 
    description: 'Current position in seconds for video/audio, or page number for PDF',
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  currentPosition?: number;

  @ApiProperty({ 
    description: 'Total duration in seconds for video/audio, or total pages for PDF',
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalDuration?: number;

  @ApiProperty({ 
    description: 'Progress percentage (0-100)',
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  progressPercentage?: number;

  @ApiProperty({ 
    description: 'Watch time in seconds',
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  watchTime?: number;

  @ApiProperty({ 
    description: 'Notes taken during the lesson',
    required: false,
    type: [NoteDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NoteDto)
  notes?: NoteDto[];

  @ApiProperty({ 
    description: 'Bookmarks saved during the lesson',
    required: false,
    type: [BookmarkDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BookmarkDto)
  bookmarks?: BookmarkDto[];
}