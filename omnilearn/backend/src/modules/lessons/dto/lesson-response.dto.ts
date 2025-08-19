import { ApiProperty } from '@nestjs/swagger';
import { LessonType, LessonStatus } from '../entities/lesson.entity';
import { ProgressStatus } from '../entities/lesson-progress.entity';

export class LessonProgressDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: ProgressStatus })
  status: ProgressStatus;

  @ApiProperty()
  progressPercentage: number;

  @ApiProperty()
  watchTime: number;

  @ApiProperty({ required: false })
  lastWatchedPosition?: number;

  @ApiProperty()
  viewCount: number;

  @ApiProperty({ required: false })
  completedAt?: Date;

  @ApiProperty()
  startedAt: Date;

  @ApiProperty()
  lastAccessedAt: Date;

  @ApiProperty({ required: false })
  notes?: Array<{
    timestamp: number;
    content: string;
    createdAt: Date;
  }>;

  @ApiProperty({ required: false })
  bookmarks?: Array<{
    timestamp: number;
    title: string;
    createdAt: Date;
  }>;
}

export class LessonResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty()
  courseId: string;

  @ApiProperty({ enum: LessonType })
  type: LessonType;

  @ApiProperty({ enum: LessonStatus })
  status: LessonStatus;

  @ApiProperty()
  sortOrder: number;

  @ApiProperty()
  duration: number;

  @ApiProperty({ required: false })
  videoUrl?: string;

  @ApiProperty({ required: false })
  videoProvider?: string;

  @ApiProperty({ required: false })
  content?: string;

  @ApiProperty({ required: false })
  pdfUrl?: string;

  @ApiProperty({ required: false })
  audioUrl?: string;

  @ApiProperty({ required: false })
  thumbnailUrl?: string;

  @ApiProperty({ required: false })
  attachments?: Array<{
    name: string;
    url: string;
    size: number;
    type: string;
  }>;

  @ApiProperty({ required: false })
  resources?: Array<{
    title: string;
    url: string;
    type: string;
  }>;

  @ApiProperty()
  isFree: boolean;

  @ApiProperty()
  isPublished: boolean;

  @ApiProperty()
  isMandatory: boolean;

  @ApiProperty()
  viewCount: number;

  @ApiProperty()
  completionCount: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ required: false })
  publishedAt?: Date;

  @ApiProperty({ type: LessonProgressDto, required: false })
  progress?: LessonProgressDto;
}