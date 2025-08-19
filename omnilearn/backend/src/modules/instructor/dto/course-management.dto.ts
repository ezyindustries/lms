import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, IsArray, IsBoolean, Min, Max } from 'class-validator';
import { CourseLevel, CourseStatus } from '../../courses/entities/course.entity';

export class CreateCourseDto {
  @ApiProperty({ description: 'Course title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Course description' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Short description', required: false })
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiProperty({ description: 'Category ID', required: false })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiProperty({ enum: CourseLevel, description: 'Course level' })
  @IsEnum(CourseLevel)
  level: CourseLevel;

  @ApiProperty({ description: 'Course price' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Discount price', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @ApiProperty({ description: 'Course language', required: false })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiProperty({ description: 'Course tags', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: 'Learning outcomes', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  learningOutcomes?: string[];

  @ApiProperty({ description: 'Course requirements', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requirements?: string[];

  @ApiProperty({ description: 'Target audience', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetAudience?: string[];

  @ApiProperty({ description: 'Passing grade percentage', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  passingGrade?: number;

  @ApiProperty({ description: 'Enable certificate', required: false })
  @IsOptional()
  @IsBoolean()
  certificateEnabled?: boolean;
}

export class UpdateCourseDto {
  @ApiProperty({ description: 'Course title', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: 'Course description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Short description', required: false })
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiProperty({ description: 'Category ID', required: false })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiProperty({ enum: CourseLevel, description: 'Course level', required: false })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiProperty({ description: 'Course price', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiProperty({ description: 'Discount price', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @ApiProperty({ description: 'Course language', required: false })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiProperty({ description: 'Course tags', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: 'Learning outcomes', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  learningOutcomes?: string[];

  @ApiProperty({ description: 'Course requirements', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requirements?: string[];

  @ApiProperty({ description: 'Target audience', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetAudience?: string[];

  @ApiProperty({ description: 'Passing grade percentage', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  passingGrade?: number;

  @ApiProperty({ description: 'Enable certificate', required: false })
  @IsOptional()
  @IsBoolean()
  certificateEnabled?: boolean;

  @ApiProperty({ enum: CourseStatus, description: 'Course status', required: false })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;
}

export class CreateLessonDto {
  @ApiProperty({ description: 'Lesson title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Lesson description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Lesson content' })
  @IsString()
  content: string;

  @ApiProperty({ description: 'Lesson type (video, text, pdf, etc.)' })
  @IsString()
  contentType: string;

  @ApiProperty({ description: 'Video URL', required: false })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiProperty({ description: 'PDF URL', required: false })
  @IsOptional()
  @IsString()
  pdfUrl?: string;

  @ApiProperty({ description: 'Lesson duration in minutes', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  duration?: number;

  @ApiProperty({ description: 'Lesson order', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  order?: number;

  @ApiProperty({ description: 'Is this lesson free', required: false })
  @IsOptional()
  @IsBoolean()
  isFree?: boolean;
}

export class UpdateLessonDto {
  @ApiProperty({ description: 'Lesson title', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: 'Lesson description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Lesson content', required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ description: 'Lesson type', required: false })
  @IsOptional()
  @IsString()
  contentType?: string;

  @ApiProperty({ description: 'Video URL', required: false })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiProperty({ description: 'PDF URL', required: false })
  @IsOptional()
  @IsString()
  pdfUrl?: string;

  @ApiProperty({ description: 'Lesson duration in minutes', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  duration?: number;

  @ApiProperty({ description: 'Lesson order', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  order?: number;

  @ApiProperty({ description: 'Is this lesson free', required: false })
  @IsOptional()
  @IsBoolean()
  isFree?: boolean;
}

export class CreateAnnouncementDto {
  @ApiProperty({ description: 'Announcement title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Announcement content' })
  @IsString()
  content: string;

  @ApiProperty({ description: 'Send email notification', required: false })
  @IsOptional()
  @IsBoolean()
  sendEmail?: boolean;

  @ApiProperty({ description: 'Send push notification', required: false })
  @IsOptional()
  @IsBoolean()
  sendPush?: boolean;

  @ApiProperty({ description: 'Schedule date for announcement', required: false })
  @IsOptional()
  scheduledAt?: Date;
}

export class MessageStudentsDto {
  @ApiProperty({ description: 'Message subject' })
  @IsString()
  subject: string;

  @ApiProperty({ description: 'Message content' })
  @IsString()
  content: string;

  @ApiProperty({ description: 'Student IDs to send message to', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  studentIds?: string[];

  @ApiProperty({ description: 'Send to all students in course', required: false })
  @IsOptional()
  @IsBoolean()
  sendToAll?: boolean;

  @ApiProperty({ description: 'Message type', required: false })
  @IsOptional()
  @IsString()
  messageType?: string;
}

export class GradeStudentDto {
  @ApiProperty({ description: 'Grade value' })
  @IsNumber()
  @Min(0)
  @Max(100)
  grade: number;

  @ApiProperty({ description: 'Feedback for the student', required: false })
  @IsOptional()
  @IsString()
  feedback?: string;

  @ApiProperty({ description: 'Assignment or quiz ID', required: false })
  @IsOptional()
  @IsString()
  assignmentId?: string;
}