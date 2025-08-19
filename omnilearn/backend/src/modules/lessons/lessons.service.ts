import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson, LessonStatus } from './entities/lesson.entity';
import { LessonProgress, ProgressStatus } from './entities/lesson-progress.entity';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
import { Enrollment } from '../enrollments/entities/enrollment.entity';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';

@Injectable()
export class LessonsService {
  private s3: AWS.S3;

  constructor(
    @InjectRepository(Lesson)
    private readonly lessonRepository: Repository<Lesson>,
    @InjectRepository(LessonProgress)
    private readonly progressRepository: Repository<LessonProgress>,
    @InjectRepository(Enrollment)
    private readonly enrollmentRepository: Repository<Enrollment>,
    private readonly configService: ConfigService,
  ) {
    // Initialize S3
    this.s3 = new AWS.S3({
      accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
      secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY'),
      region: this.configService.get('AWS_REGION'),
    });
  }

  async findOne(lessonId: string, userId: string): Promise<Lesson> {
    const lesson = await this.lessonRepository.findOne({
      where: { id: lessonId },
      relations: ['course'],
    });

    if (!lesson) {
      throw new NotFoundException(`Lesson with ID ${lessonId} not found`);
    }

    // Check if lesson is published or user has access
    if (lesson.status !== LessonStatus.PUBLISHED && !lesson.isFree) {
      const enrollment = await this.enrollmentRepository.findOne({
        where: {
          courseId: lesson.courseId,
          userId,
        },
      });

      if (!enrollment) {
        throw new ForbiddenException('You do not have access to this lesson');
      }
    }

    // Get user's progress if enrolled
    if (userId) {
      const progress = await this.progressRepository.findOne({
        where: {
          lessonId,
          userId,
        },
      });

      // Generate secure URLs with expiry
      if (lesson.videoUrl && !lesson.videoUrl.startsWith('http')) {
        lesson.videoUrl = await this.generateSecureUrl(lesson.videoUrl);
      }
      
      if (lesson.pdfUrl && !lesson.pdfUrl.startsWith('http')) {
        lesson.pdfUrl = await this.generateSecureUrl(lesson.pdfUrl);
      }

      if (lesson.audioUrl && !lesson.audioUrl.startsWith('http')) {
        lesson.audioUrl = await this.generateSecureUrl(lesson.audioUrl);
      }

      // Attach progress to lesson
      (lesson as any).progress = progress;
    }

    // Increment view count
    await this.lessonRepository.increment({ id: lessonId }, 'viewCount', 1);

    return lesson;
  }

  async getUserProgress(lessonId: string, userId: string): Promise<LessonProgress> {
    const progress = await this.progressRepository.findOne({
      where: {
        lessonId,
        userId,
      },
      relations: ['lesson'],
    });

    if (!progress) {
      // Check if user has access to the lesson
      const enrollment = await this.enrollmentRepository.findOne({
        where: {
          userId,
        },
        relations: ['course', 'course.lessons'],
      });

      if (!enrollment || !enrollment.course.lessons.some(l => l.id === lessonId)) {
        throw new ForbiddenException('You do not have access to this lesson');
      }

      // Create initial progress record
      const lesson = await this.lessonRepository.findOne({ where: { id: lessonId } });
      if (!lesson) {
        throw new NotFoundException(`Lesson with ID ${lessonId} not found`);
      }

      const newProgress = this.progressRepository.create({
        userId,
        lessonId,
        enrollmentId: enrollment.id,
        status: ProgressStatus.NOT_STARTED,
        progressPercentage: 0,
        watchTime: 0,
        viewCount: 0,
      });

      return await this.progressRepository.save(newProgress);
    }

    return progress;
  }

  async updateProgress(
    lessonId: string,
    userId: string,
    updateProgressDto: UpdateProgressDto,
  ): Promise<LessonProgress> {
    let progress = await this.progressRepository.findOne({
      where: {
        lessonId,
        userId,
      },
    });

    if (!progress) {
      // Check enrollment
      const enrollment = await this.enrollmentRepository.findOne({
        where: {
          userId,
        },
        relations: ['course', 'course.lessons'],
      });

      if (!enrollment || !enrollment.course.lessons.some(l => l.id === lessonId)) {
        throw new ForbiddenException('You do not have access to this lesson');
      }

      // Create new progress record
      progress = this.progressRepository.create({
        userId,
        lessonId,
        enrollmentId: enrollment.id,
        status: ProgressStatus.IN_PROGRESS,
      });
    }

    // Update progress fields
    if (updateProgressDto.currentPosition !== undefined) {
      progress.lastWatchedPosition = updateProgressDto.currentPosition;
    }

    if (updateProgressDto.progressPercentage !== undefined) {
      progress.progressPercentage = updateProgressDto.progressPercentage;
      
      // Auto-update status based on percentage
      if (progress.progressPercentage >= 90 && progress.status !== ProgressStatus.COMPLETED) {
        progress.status = ProgressStatus.COMPLETED;
        progress.completedAt = new Date();
      } else if (progress.progressPercentage > 0 && progress.status === ProgressStatus.NOT_STARTED) {
        progress.status = ProgressStatus.IN_PROGRESS;
      }
    }

    if (updateProgressDto.watchTime !== undefined) {
      progress.watchTime = Math.max(progress.watchTime, updateProgressDto.watchTime);
    }

    if (updateProgressDto.notes) {
      progress.notes = updateProgressDto.notes.map(note => ({
        ...note,
        createdAt: new Date(),
      }));
    }

    if (updateProgressDto.bookmarks) {
      progress.bookmarks = updateProgressDto.bookmarks.map(bookmark => ({
        ...bookmark,
        createdAt: new Date(),
      }));
    }

    progress.viewCount += 1;

    // Save progress
    const savedProgress = await this.progressRepository.save(progress);

    // Update enrollment progress
    await this.updateEnrollmentProgress(progress.enrollmentId);

    return savedProgress;
  }

  async completeLesson(
    lessonId: string,
    userId: string,
    completeLessonDto: CompleteLessonDto,
  ): Promise<LessonProgress> {
    const progress = await this.progressRepository.findOne({
      where: {
        lessonId,
        userId,
      },
    });

    if (!progress) {
      throw new NotFoundException('Progress record not found');
    }

    if (progress.status === ProgressStatus.COMPLETED) {
      throw new BadRequestException('Lesson already completed');
    }

    // Mark as completed
    progress.status = ProgressStatus.COMPLETED;
    progress.progressPercentage = 100;
    progress.completedAt = new Date();

    const savedProgress = await this.progressRepository.save(progress);

    // Update lesson completion count
    await this.lessonRepository.increment({ id: lessonId }, 'completionCount', 1);

    // Update enrollment progress
    await this.updateEnrollmentProgress(progress.enrollmentId);

    return savedProgress;
  }

  private async updateEnrollmentProgress(enrollmentId: string): Promise<void> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id: enrollmentId },
      relations: ['course', 'course.lessons'],
    });

    if (!enrollment) {
      return;
    }

    // Calculate overall course progress
    const totalLessons = enrollment.course.lessons.filter(l => l.status === LessonStatus.PUBLISHED).length;
    
    const completedLessons = await this.progressRepository.count({
      where: {
        enrollmentId,
        status: ProgressStatus.COMPLETED,
      },
    });

    const progressPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

    // Update enrollment
    enrollment.progressPercentage = Math.round(progressPercentage);
    enrollment.completedLessons = completedLessons;
    
    if (progressPercentage >= 100) {
      enrollment.status = 'completed';
      enrollment.completedAt = new Date();
    }

    await this.enrollmentRepository.save(enrollment);
  }

  private async generateSecureUrl(key: string): Promise<string> {
    const bucket = this.configService.get('AWS_S3_BUCKET');
    const expiresIn = 3600 * 4; // 4 hours

    const params = {
      Bucket: bucket,
      Key: key,
      Expires: expiresIn,
    };

    return await this.s3.getSignedUrlPromise('getObject', params);
  }
}