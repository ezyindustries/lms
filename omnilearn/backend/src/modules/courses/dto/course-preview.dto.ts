import { ApiProperty } from '@nestjs/swagger';
import { Lesson } from '../../lessons/entities/lesson.entity';
import { Review } from '../../reviews/entities/review.entity';

export class CoursePreviewDto {
  @ApiProperty({ description: 'Course title' })
  title: string;

  @ApiProperty({ description: 'Course description' })
  description: string;

  @ApiProperty({ description: 'Course short description' })
  shortDescription?: string;

  @ApiProperty({ description: 'Preview video URL' })
  previewVideo?: string;

  @ApiProperty({ description: 'Course thumbnail URL' })
  thumbnail?: string;

  @ApiProperty({ description: 'Course duration in minutes' })
  duration: number;

  @ApiProperty({ description: 'Total number of lessons' })
  totalLessons: number;

  @ApiProperty({ description: 'Course learning outcomes', type: [String] })
  learningOutcomes?: string[];

  @ApiProperty({ description: 'Course requirements', type: [String] })
  requirements?: string[];

  @ApiProperty({ description: 'Target audience', type: [String] })
  targetAudience?: string[];

  @ApiProperty({ description: 'Instructor information' })
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
    bio?: string;
    avatar?: string;
    totalCourses?: number;
    totalStudents?: number;
  };

  @ApiProperty({ description: 'Sample lessons', type: [Lesson] })
  sampleLessons: Lesson[];

  @ApiProperty({ description: 'Recent reviews', type: [Review] })
  recentReviews: Review[];

  @ApiProperty({ description: 'Course curriculum sections' })
  curriculum: {
    sectionTitle: string;
    lessons: {
      id: string;
      title: string;
      duration: number;
      isFree: boolean;
      type: string;
    }[];
  }[];
}