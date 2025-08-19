import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, Brackets } from 'typeorm';
import { Course, CourseStatus } from './entities/course.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseFilterDto } from './dto/course-filter.dto';
import { CourseSearchDto } from './dto/course-search.dto';
import { CoursePreviewDto } from './dto/course-preview.dto';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { UserRole } from '../users/entities/user.entity';
import { Lesson } from '../lessons/entities/lesson.entity';
import { Review } from '../reviews/entities/review.entity';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
  ) {}

  async create(
    createCourseDto: CreateCourseDto,
    instructorId: string,
  ): Promise<Course> {
    const course = this.courseRepository.create({
      ...createCourseDto,
      instructorId,
    });
    return this.courseRepository.save(course);
  }

  async findAll(
    filterDto: CourseFilterDto,
    userRole?: UserRole,
  ): Promise<PaginatedResult<Course>> {
    const {
      page,
      limit,
      skip,
      search,
      category,
      level,
      status,
      minPrice,
      maxPrice,
      minRating,
      instructorId,
      language,
      minDuration,
      maxDuration,
      isFeatured,
      isTrending,
      tags,
      sortBy = 'newest',
      sortOrder = 'DESC',
    } = filterDto;

    const queryBuilder = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.instructor', 'instructor')
      .leftJoinAndSelect('course.category', 'category');

    // Apply filters
    if (search) {
      queryBuilder.andWhere(
        '(course.title ILIKE :search OR course.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (category) {
      queryBuilder.andWhere('course.category = :category', { category });
    }

    if (level) {
      queryBuilder.andWhere('course.level = :level', { level });
    }

    // Only show published courses to non-admins
    if (userRole !== UserRole.ADMIN) {
      queryBuilder.andWhere('course.status = :status', {
        status: CourseStatus.PUBLISHED,
      });
    } else if (status) {
      queryBuilder.andWhere('course.status = :status', { status });
    }

    if (minPrice !== undefined) {
      queryBuilder.andWhere('course.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      queryBuilder.andWhere('course.price <= :maxPrice', { maxPrice });
    }

    if (minRating !== undefined) {
      queryBuilder.andWhere('course.averageRating >= :minRating', {
        minRating,
      });
    }

    if (instructorId) {
      queryBuilder.andWhere('course.instructorId = :instructorId', {
        instructorId,
      });
    }

    if (language) {
      queryBuilder.andWhere('course.language = :language', { language });
    }

    if (minDuration !== undefined) {
      queryBuilder.andWhere('course.duration >= :minDuration', { minDuration });
    }

    if (maxDuration !== undefined) {
      queryBuilder.andWhere('course.duration <= :maxDuration', { maxDuration });
    }

    if (isFeatured !== undefined) {
      queryBuilder.andWhere('course.isFeatured = :isFeatured', { isFeatured });
    }

    if (isTrending !== undefined) {
      queryBuilder.andWhere('course.isTrending = :isTrending', { isTrending });
    }

    if (tags && tags.length > 0) {
      queryBuilder.andWhere('course.tags && :tags', { tags });
    }

    // Apply sorting
    const sortColumn = this.getSortColumn(sortBy);
    queryBuilder.orderBy(sortColumn, sortOrder);

    // Get paginated results
    const [data, total] = await queryBuilder
      .skip(skip)
      .take(limit)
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

  async findOne(id: string): Promise<Course> {
    const course = await this.courseRepository.findOne({
      where: { id },
      relations: ['instructor'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    return course;
  }

  async update(
    id: string,
    updateCourseDto: UpdateCourseDto,
    userId: string,
    userRole: UserRole,
  ): Promise<Course> {
    const course = await this.findOne(id);

    // Check permissions
    if (userRole !== UserRole.ADMIN && course.instructorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to update this course',
      );
    }

    // Update published date if status changes to published
    if (
      updateCourseDto.status === CourseStatus.PUBLISHED &&
      course.status !== CourseStatus.PUBLISHED
    ) {
      course.publishedAt = new Date();
    }

    Object.assign(course, updateCourseDto);
    return this.courseRepository.save(course);
  }

  async remove(
    id: string,
    userId: string,
    userRole: UserRole,
  ): Promise<void> {
    const course = await this.findOne(id);

    // Check permissions
    if (userRole !== UserRole.ADMIN && course.instructorId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to delete this course',
      );
    }

    await this.courseRepository.remove(course);
  }

  async incrementEnrollmentCount(courseId: string): Promise<void> {
    await this.courseRepository.increment(
      { id: courseId },
      'enrollmentCount',
      1,
    );
  }

  async decrementEnrollmentCount(courseId: string): Promise<void> {
    await this.courseRepository.decrement(
      { id: courseId },
      'enrollmentCount',
      1,
    );
  }

  async updateRating(
    courseId: string,
    newRating: number,
    isNew: boolean = true,
  ): Promise<void> {
    const course = await this.findOne(courseId);
    
    if (isNew) {
      const totalRatings = course.totalRatings + 1;
      const averageRating =
        (course.averageRating * course.totalRatings + newRating) / totalRatings;
      
      await this.courseRepository.update(courseId, {
        averageRating,
        totalRatings,
      });
    }
  }

  async searchCourses(searchDto: CourseSearchDto): Promise<PaginatedResult<Course>> {
    const {
      query,
      includeInstructor = true,
      includeDescription = true,
      includeTags = true,
      fuzzySearch = false,
      ...filterDto
    } = searchDto;

    const queryBuilder = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.instructor', 'instructor')
      .leftJoinAndSelect('course.category', 'category');

    // Build search conditions
    const searchConditions = [];
    const searchParams: any = {};

    if (fuzzySearch) {
      // Simple fuzzy search using ILIKE with wildcards
      const fuzzyQuery = query.split('').join('%');
      searchParams.fuzzyTitle = `%${fuzzyQuery}%`;
      searchConditions.push('course.title ILIKE :fuzzyTitle');
    } else {
      searchParams.titleQuery = `%${query}%`;
      searchConditions.push('course.title ILIKE :titleQuery');
    }

    if (includeDescription) {
      searchParams.descQuery = `%${query}%`;
      searchConditions.push('course.description ILIKE :descQuery');
      searchConditions.push('course.shortDescription ILIKE :descQuery');
    }

    if (includeInstructor) {
      searchParams.instructorQuery = `%${query}%`;
      searchConditions.push('instructor.firstName ILIKE :instructorQuery');
      searchConditions.push('instructor.lastName ILIKE :instructorQuery');
    }

    if (includeTags) {
      searchParams.tagQuery = query;
      searchConditions.push(':tagQuery = ANY(course.tags)');
    }

    if (searchConditions.length > 0) {
      queryBuilder.andWhere(
        new Brackets(qb => {
          searchConditions.forEach((condition, index) => {
            if (index === 0) {
              qb.where(condition, searchParams);
            } else {
              qb.orWhere(condition, searchParams);
            }
          });
        })
      );
    }

    // Only show published courses
    queryBuilder.andWhere('course.status = :status', {
      status: CourseStatus.PUBLISHED,
    });

    // Apply additional filters from parent DTO
    return this.applyFiltersAndPagination(queryBuilder, filterDto);
  }

  async findFeatured(limit: number = 12): Promise<Course[]> {
    return this.courseRepository.find({
      where: {
        status: CourseStatus.PUBLISHED,
        isFeatured: true,
      },
      relations: ['instructor', 'category'],
      order: { enrollmentCount: 'DESC', averageRating: 'DESC' },
      take: limit,
    });
  }

  async findPopular(limit: number = 12): Promise<Course[]> {
    return this.courseRepository.find({
      where: {
        status: CourseStatus.PUBLISHED,
      },
      relations: ['instructor', 'category'],
      order: { enrollmentCount: 'DESC', averageRating: 'DESC' },
      take: limit,
    });
  }

  async findTrending(limit: number = 12): Promise<Course[]> {
    return this.courseRepository.find({
      where: {
        status: CourseStatus.PUBLISHED,
        isTrending: true,
      },
      relations: ['instructor', 'category'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findBySlug(slug: string): Promise<Course> {
    const course = await this.courseRepository.findOne({
      where: { slug, status: CourseStatus.PUBLISHED },
      relations: ['instructor', 'category', 'lessons', 'reviews'],
    });

    if (!course) {
      throw new NotFoundException(`Course with slug ${slug} not found`);
    }

    return course;
  }

  async getCoursePreview(id: string): Promise<CoursePreviewDto> {
    const course = await this.courseRepository.findOne({
      where: { id, status: CourseStatus.PUBLISHED },
      relations: ['instructor', 'lessons', 'reviews'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    // Get sample lessons (free lessons or first few lessons)
    const sampleLessons = course.lessons
      .filter(lesson => lesson.isFree || course.lessons.indexOf(lesson) < 3)
      .slice(0, 5);

    // Get recent reviews
    const recentReviews = course.reviews
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    // Build curriculum structure
    const curriculum = this.buildCurriculum(course.lessons);

    // Get instructor stats
    const instructorStats = await this.getInstructorStats(course.instructorId);

    const preview: CoursePreviewDto = {
      title: course.title,
      description: course.description,
      shortDescription: course.shortDescription,
      previewVideo: course.previewVideo,
      thumbnail: course.thumbnail,
      duration: course.duration,
      totalLessons: course.totalLessons,
      learningOutcomes: course.learningOutcomes,
      requirements: course.requirements,
      targetAudience: course.targetAudience,
      instructor: {
        id: course.instructor.id,
        firstName: course.instructor.firstName,
        lastName: course.instructor.lastName,
        bio: course.instructor.bio,
        avatar: course.instructor.avatar,
        ...instructorStats,
      },
      sampleLessons,
      recentReviews,
      curriculum,
    };

    return preview;
  }

  async getRelatedCourses(courseId: string, limit: number = 6): Promise<Course[]> {
    const course = await this.findOne(courseId);
    
    const queryBuilder = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.instructor', 'instructor')
      .leftJoinAndSelect('course.category', 'category')
      .where('course.id != :courseId', { courseId })
      .andWhere('course.status = :status', { status: CourseStatus.PUBLISHED });

    // Prioritize courses from same category
    if (course.categoryId) {
      queryBuilder.andWhere('course.categoryId = :categoryId', { 
        categoryId: course.categoryId 
      });
    }

    // Order by relevance (same category, rating, enrollment)
    queryBuilder.orderBy('course.averageRating', 'DESC')
      .addOrderBy('course.enrollmentCount', 'DESC')
      .take(limit);

    const relatedCourses = await queryBuilder.getMany();

    // If not enough courses from same category, get popular courses
    if (relatedCourses.length < limit) {
      const remaining = limit - relatedCourses.length;
      const popularCourses = await this.courseRepository.find({
        where: {
          status: CourseStatus.PUBLISHED,
        },
        relations: ['instructor', 'category'],
        order: { enrollmentCount: 'DESC' },
        take: remaining,
      });

      relatedCourses.push(...popularCourses.filter(
        pc => !relatedCourses.some(rc => rc.id === pc.id) && pc.id !== courseId
      ));
    }

    return relatedCourses.slice(0, limit);
  }

  private async applyFiltersAndPagination(
    queryBuilder: any,
    filterDto: CourseFilterDto,
  ): Promise<PaginatedResult<Course>> {
    const {
      page,
      limit,
      skip,
      category,
      level,
      minPrice,
      maxPrice,
      minRating,
      language,
      minDuration,
      maxDuration,
      isFeatured,
      isTrending,
      tags,
      sortBy = 'newest',
      sortOrder = 'DESC',
    } = filterDto;

    // Apply filters
    if (category) {
      queryBuilder.andWhere('course.categoryId = :category', { category });
    }

    if (level) {
      queryBuilder.andWhere('course.level = :level', { level });
    }

    if (minPrice !== undefined) {
      queryBuilder.andWhere('course.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      queryBuilder.andWhere('course.price <= :maxPrice', { maxPrice });
    }

    if (minRating !== undefined) {
      queryBuilder.andWhere('course.averageRating >= :minRating', { minRating });
    }

    if (language) {
      queryBuilder.andWhere('course.language = :language', { language });
    }

    if (minDuration !== undefined) {
      queryBuilder.andWhere('course.duration >= :minDuration', { minDuration });
    }

    if (maxDuration !== undefined) {
      queryBuilder.andWhere('course.duration <= :maxDuration', { maxDuration });
    }

    if (isFeatured !== undefined) {
      queryBuilder.andWhere('course.isFeatured = :isFeatured', { isFeatured });
    }

    if (isTrending !== undefined) {
      queryBuilder.andWhere('course.isTrending = :isTrending', { isTrending });
    }

    if (tags && tags.length > 0) {
      queryBuilder.andWhere('course.tags && :tags', { tags });
    }

    // Apply sorting
    const sortColumn = this.getSortColumn(sortBy);
    queryBuilder.orderBy(sortColumn, sortOrder);

    // Get paginated results
    const [data, total] = await queryBuilder
      .skip(skip)
      .take(limit)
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

  private buildCurriculum(lessons: Lesson[]): any[] {
    // Group lessons by section (assuming lessons have a section field)
    const sections = lessons.reduce((acc, lesson) => {
      const sectionTitle = (lesson as any).section || 'General';
      if (!acc[sectionTitle]) {
        acc[sectionTitle] = [];
      }
      acc[sectionTitle].push({
        id: lesson.id,
        title: lesson.title,
        duration: lesson.duration || 0,
        isFree: (lesson as any).isFree || false,
        type: lesson.type || 'video',
      });
      return acc;
    }, {} as any);

    return Object.entries(sections).map(([sectionTitle, lessons]) => ({
      sectionTitle,
      lessons,
    }));
  }

  private async getInstructorStats(instructorId: string): Promise<{
    totalCourses: number;
    totalStudents: number;
  }> {
    const totalCourses = await this.courseRepository.count({
      where: { instructorId, status: CourseStatus.PUBLISHED },
    });

    const enrollmentCount = await this.courseRepository
      .createQueryBuilder('course')
      .select('SUM(course.enrollmentCount)', 'totalStudents')
      .where('course.instructorId = :instructorId', { instructorId })
      .andWhere('course.status = :status', { status: CourseStatus.PUBLISHED })
      .getRawOne();

    return {
      totalCourses,
      totalStudents: parseInt(enrollmentCount?.totalStudents || '0'),
    };
  }

  private getSortColumn(sortBy: string): string {
    const sortMap: Record<string, string> = {
      newest: 'course.createdAt',
      price: 'course.price',
      rating: 'course.averageRating',
      students: 'course.enrollmentCount',
      popularity: 'course.enrollmentCount', // Can be enhanced with views, likes, etc.
    };
    return sortMap[sortBy] || 'course.createdAt';
  }
}