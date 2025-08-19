import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment, EnrollmentStatus } from './entities/enrollment.entity';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { EnrollmentFilterDto } from './dto/enrollment-filter.dto';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { CoursesService } from '../courses/courses.service';
import { CourseStatus } from '../courses/entities/course.entity';
import { UserRole } from '../users/entities/user.entity';

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    private coursesService: CoursesService,
  ) {}

  async create(
    createEnrollmentDto: CreateEnrollmentDto,
    studentId: string,
  ): Promise<Enrollment> {
    const { courseId, paymentId } = createEnrollmentDto;

    // Check if course exists and is published
    const course = await this.coursesService.findOne(courseId);
    if (course.status !== CourseStatus.PUBLISHED) {
      throw new ForbiddenException('Cannot enroll in unpublished course');
    }

    // Check if already enrolled
    const existingEnrollment = await this.enrollmentRepository.findOne({
      where: { studentId, courseId },
    });

    if (existingEnrollment) {
      throw new ConflictException('Already enrolled in this course');
    }

    // Create enrollment
    const enrollment = this.enrollmentRepository.create({
      studentId,
      courseId,
      paymentId,
    });

    const savedEnrollment = await this.enrollmentRepository.save(enrollment);

    // Increment course enrollment count
    await this.coursesService.incrementEnrollmentCount(courseId);

    return savedEnrollment;
  }

  async findAll(
    filterDto: EnrollmentFilterDto,
  ): Promise<PaginatedResult<Enrollment>> {
    const { page, limit, skip, studentId, courseId, status } = filterDto;

    const queryBuilder = this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .leftJoinAndSelect('enrollment.student', 'student')
      .leftJoinAndSelect('enrollment.course', 'course')
      .leftJoinAndSelect('enrollment.payment', 'payment');

    if (studentId) {
      queryBuilder.andWhere('enrollment.studentId = :studentId', {
        studentId,
      });
    }

    if (courseId) {
      queryBuilder.andWhere('enrollment.courseId = :courseId', { courseId });
    }

    if (status) {
      queryBuilder.andWhere('enrollment.status = :status', { status });
    }

    const [data, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('enrollment.enrolledAt', 'DESC')
      .getManyAndCount();

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
  }

  async findOne(id: string): Promise<Enrollment> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
      relations: ['student', 'course', 'payment'],
    });

    if (!enrollment) {
      throw new NotFoundException(`Enrollment with ID ${id} not found`);
    }

    return enrollment;
  }

  async findByStudentAndCourse(
    studentId: string,
    courseId: string,
  ): Promise<Enrollment | null> {
    return this.enrollmentRepository.findOne({
      where: { studentId, courseId },
      relations: ['course'],
    });
  }

  async updateProgress(
    id: string,
    updateProgressDto: UpdateProgressDto,
    userId: string,
    userRole: UserRole,
  ): Promise<Enrollment> {
    const enrollment = await this.findOne(id);

    // Check permissions
    if (userRole !== UserRole.ADMIN && enrollment.studentId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to update this enrollment',
      );
    }

    const { progress, progressData } = updateProgressDto;

    enrollment.progress = progress;
    if (progressData) {
      enrollment.progressData = {
        ...enrollment.progressData,
        ...progressData,
      };
    }

    // Mark as completed if progress is 100%
    if (progress >= 100 && enrollment.status === EnrollmentStatus.ACTIVE) {
      enrollment.status = EnrollmentStatus.COMPLETED;
      enrollment.completedAt = new Date();
    }

    return this.enrollmentRepository.save(enrollment);
  }

  async cancel(
    id: string,
    userId: string,
    userRole: UserRole,
  ): Promise<Enrollment> {
    const enrollment = await this.findOne(id);

    // Check permissions
    if (
      userRole !== UserRole.ADMIN &&
      enrollment.studentId !== userId &&
      enrollment.course.instructorId !== userId
    ) {
      throw new ForbiddenException(
        'You do not have permission to cancel this enrollment',
      );
    }

    if (enrollment.status !== EnrollmentStatus.ACTIVE) {
      throw new ConflictException('Can only cancel active enrollments');
    }

    enrollment.status = EnrollmentStatus.CANCELLED;
    const savedEnrollment = await this.enrollmentRepository.save(enrollment);

    // Decrement course enrollment count
    await this.coursesService.decrementEnrollmentCount(enrollment.courseId);

    return savedEnrollment;
  }

  async getStudentEnrollments(
    studentId: string,
    filterDto: EnrollmentFilterDto,
  ): Promise<PaginatedResult<Enrollment>> {
    const filterWithStudent: EnrollmentFilterDto = Object.assign(
      Object.create(Object.getPrototypeOf(filterDto)),
      filterDto,
      { studentId }
    );
    return this.findAll(filterWithStudent);
  }

  async getCourseEnrollments(
    courseId: string,
    filterDto: EnrollmentFilterDto,
  ): Promise<PaginatedResult<Enrollment>> {
    const filterWithCourse: EnrollmentFilterDto = Object.assign(
      Object.create(Object.getPrototypeOf(filterDto)),
      filterDto,
      { courseId }
    );
    return this.findAll(filterWithCourse);
  }

  async isEnrolled(studentId: string, courseId: string): Promise<boolean> {
    const enrollment = await this.findByStudentAndCourse(studentId, courseId);
    return !!enrollment && enrollment.status === EnrollmentStatus.ACTIVE;
  }
}