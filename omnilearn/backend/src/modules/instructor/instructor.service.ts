import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { User, UserRole } from '../users/entities/user.entity';
import { Course, CourseStatus } from '../courses/entities/course.entity';
import { Enrollment } from '../enrollments/entities/enrollment.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Review } from '../reviews/entities/review.entity';
import { Quiz } from '../quizzes/entities/quiz.entity';
import { QuizAttempt } from '../quizzes/entities/quiz-attempt.entity';
import { Lesson } from '../lessons/entities/lesson.entity';
import { LessonProgress } from '../lessons/entities/lesson-progress.entity';
import { Discussion } from '../discussions/entities/discussion.entity';
import { Notification } from '../notifications/entities/notification.entity';
import {
  DashboardOverviewDto,
  CourseAnalyticsDto,
  StudentProgressDto,
  EarningsDto,
  QuizAnalyticsDto,
  EngagementMetricsDto,
} from './dto/dashboard-overview.dto';
import {
  CreateCourseDto,
  UpdateCourseDto,
  CreateLessonDto,
  UpdateLessonDto,
  CreateAnnouncementDto,
  MessageStudentsDto,
  GradeStudentDto,
} from './dto/course-management.dto';

@Injectable()
export class InstructorService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(Quiz)
    private quizRepository: Repository<Quiz>,
    @InjectRepository(QuizAttempt)
    private quizAttemptRepository: Repository<QuizAttempt>,
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
    @InjectRepository(LessonProgress)
    private lessonProgressRepository: Repository<LessonProgress>,
    @InjectRepository(Discussion)
    private discussionRepository: Repository<Discussion>,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  async getDashboardOverview(instructorId: string): Promise<DashboardOverviewDto> {
    // Verify instructor permissions
    await this.verifyInstructorAccess(instructorId);

    // Get basic counts
    const totalCourses = await this.courseRepository.count({
      where: { instructorId },
    });

    const publishedCourses = await this.courseRepository.count({
      where: { instructorId, status: CourseStatus.PUBLISHED },
    });

    const draftCourses = await this.courseRepository.count({
      where: { instructorId, status: CourseStatus.DRAFT },
    });

    // Get total students (unique enrollments)
    const totalStudentsResult = await this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .innerJoin('enrollment.course', 'course')
      .where('course.instructorId = :instructorId', { instructorId })
      .select('COUNT(DISTINCT enrollment.studentId)', 'count')
      .getRawOne();
    const totalStudents = parseInt(totalStudentsResult.count) || 0;

    // Get total revenue
    const totalRevenueResult = await this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.enrollment', 'enrollment')
      .innerJoin('enrollment.course', 'course')
      .where('course.instructorId = :instructorId', { instructorId })
      .andWhere('payment.status = :status', { status: 'completed' })
      .select('SUM(payment.amount * (100 - course.platformCommission) / 100)', 'total')
      .getRawOne();
    const totalRevenue = parseFloat(totalRevenueResult.total) || 0;

    // Get average rating
    const avgRatingResult = await this.reviewRepository
      .createQueryBuilder('review')
      .innerJoin('review.course', 'course')
      .where('course.instructorId = :instructorId', { instructorId })
      .select('AVG(review.rating)', 'average')
      .addSelect('COUNT(review.id)', 'count')
      .getRawOne();
    const averageRating = parseFloat(avgRatingResult.average) || 0;
    const totalReviews = parseInt(avgRatingResult.count) || 0;

    // Get monthly revenue data (last 12 months)
    const monthlyRevenue = await this.getMonthlyRevenueData(instructorId);

    // Get recent activity
    const recentActivity = await this.getRecentActivity(instructorId);

    // Get top performing courses
    const topCourses = await this.getTopPerformingCourses(instructorId);

    return {
      totalCourses,
      totalStudents,
      totalRevenue,
      averageRating,
      totalReviews,
      publishedCourses,
      draftCourses,
      monthlyRevenue,
      recentActivity,
      topCourses,
    };
  }

  async getCourseAnalytics(instructorId: string, courseId: string): Promise<CourseAnalyticsDto> {
    const course = await this.verifyInstructorCourseAccess(instructorId, courseId);

    // Get enrollment data
    const totalEnrollments = await this.enrollmentRepository.count({
      where: { courseId },
    });

    // Active students (students with activity in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeStudents = await this.lessonProgressRepository
      .createQueryBuilder('progress')
      .innerJoin('progress.lesson', 'lesson')
      .where('lesson.courseId = :courseId', { courseId })
      .andWhere('progress.updatedAt >= :date', { date: thirtyDaysAgo })
      .select('COUNT(DISTINCT progress.userId)', 'count')
      .getRawOne();

    // Completion rate
    const completionRate = await this.calculateCourseCompletionRate(courseId);

    // Average watch time
    const averageWatchTime = await this.calculateAverageWatchTime(courseId);

    // Course revenue
    const courseRevenueResult = await this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.enrollment', 'enrollment')
      .where('enrollment.courseId = :courseId', { courseId })
      .andWhere('payment.status = :status', { status: 'completed' })
      .select('SUM(payment.amount * (100 - :commission) / 100)', 'total')
      .setParameter('commission', course.platformCommission)
      .getRawOne();
    const totalRevenue = parseFloat(courseRevenueResult.total) || 0;

    // Enrollment trends
    const enrollmentTrends = await this.getCourseEnrollmentTrends(courseId);

    // Lesson completion rates
    const lessonCompletionRates = await this.getLessonCompletionRates(courseId);

    // Quiz performance
    const quizPerformance = await this.getCourseQuizPerformance(courseId);

    return {
      courseId,
      courseTitle: course.title,
      totalEnrollments,
      activeStudents: parseInt(activeStudents.count) || 0,
      completionRate,
      averageWatchTime,
      totalRevenue,
      averageRating: course.averageRating,
      totalReviews: course.totalRatings,
      enrollmentTrends,
      lessonCompletionRates,
      quizPerformance,
    };
  }

  async getCourseStudents(instructorId: string, courseId: string): Promise<StudentProgressDto[]> {
    await this.verifyInstructorCourseAccess(instructorId, courseId);

    const enrollments = await this.enrollmentRepository.find({
      where: { courseId },
      relations: ['student'],
      order: { enrolledAt: 'DESC' },
    });

    const students = await Promise.all(
      enrollments.map(async (enrollment) => {
        const progress = await this.calculateStudentProgress(enrollment.studentId, courseId);
        const timeSpent = await this.calculateStudentTimeSpent(enrollment.studentId, courseId);
        const quizScores = await this.getStudentQuizScores(enrollment.studentId, courseId);
        const lastActivity = await this.getStudentLastActivity(enrollment.studentId, courseId);

        return {
          studentId: enrollment.studentId,
          studentName: enrollment.student.fullName,
          studentEmail: enrollment.student.email,
          enrolledAt: enrollment.enrolledAt,
          progressPercentage: progress.percentage,
          completedLessons: progress.completedLessons,
          totalLessons: progress.totalLessons,
          quizScores,
          lastActivityAt: lastActivity,
          timeSpent,
        };
      })
    );

    return students;
  }

  async getInstructorEarnings(instructorId: string): Promise<EarningsDto> {
    await this.verifyInstructorAccess(instructorId);

    // Get total earnings
    const earningsQuery = this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.enrollment', 'enrollment')
      .innerJoin('enrollment.course', 'course')
      .where('course.instructorId = :instructorId', { instructorId })
      .andWhere('payment.status = :status', { status: 'completed' });

    const totalEarningsResult = await earningsQuery
      .select('SUM(payment.amount * (100 - course.platformCommission) / 100)', 'total')
      .getRawOne();
    const totalEarnings = parseFloat(totalEarningsResult.total) || 0;

    // Current month earnings
    const currentMonth = new Date();
    currentMonth.setDate(1);
    const nextMonth = new Date(currentMonth);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const currentMonthEarningsResult = await earningsQuery
      .andWhere('payment.createdAt >= :start', { start: currentMonth })
      .andWhere('payment.createdAt < :end', { end: nextMonth })
      .select('SUM(payment.amount * (100 - course.platformCommission) / 100)', 'total')
      .getRawOne();
    const currentMonthEarnings = parseFloat(currentMonthEarningsResult.total) || 0;

    // Last month earnings
    const lastMonth = new Date(currentMonth);
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const lastMonthEarningsResult = await this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.enrollment', 'enrollment')
      .innerJoin('enrollment.course', 'course')
      .where('course.instructorId = :instructorId', { instructorId })
      .andWhere('payment.status = :status', { status: 'completed' })
      .andWhere('payment.createdAt >= :start', { start: lastMonth })
      .andWhere('payment.createdAt < :end', { end: currentMonth })
      .select('SUM(payment.amount * (100 - course.platformCommission) / 100)', 'total')
      .getRawOne();
    const lastMonthEarnings = parseFloat(lastMonthEarningsResult.total) || 0;

    // Calculate growth
    const earningsGrowth = lastMonthEarnings > 0 
      ? ((currentMonthEarnings - lastMonthEarnings) / lastMonthEarnings) * 100 
      : 0;

    // Monthly breakdown (last 12 months)
    const monthlyBreakdown = await this.getMonthlyEarningsBreakdown(instructorId);

    // Course earnings
    const courseEarnings = await this.getCourseEarningsBreakdown(instructorId);

    return {
      totalEarnings,
      pendingEarnings: 0, // TODO: Implement payout system
      paidEarnings: totalEarnings,
      currentMonthEarnings,
      lastMonthEarnings,
      earningsGrowth,
      monthlyBreakdown,
      courseEarnings,
      payoutHistory: [], // TODO: Implement payout history
    };
  }

  async getQuizAnalytics(instructorId: string, quizId: string): Promise<QuizAnalyticsDto> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
      relations: ['course', 'questions'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    await this.verifyInstructorCourseAccess(instructorId, quiz.courseId);

    // Get attempts
    const attempts = await this.quizAttemptRepository.find({
      where: { quizId },
      relations: ['answers'],
    });

    const totalAttempts = attempts.length;
    const averageScore = attempts.reduce((sum, attempt) => sum + attempt.score, 0) / totalAttempts || 0;
    const passRate = (attempts.filter(attempt => attempt.score >= quiz.passingScore).length / totalAttempts) * 100 || 0;

    // Question performance
    const questionPerformance = await this.getQuestionPerformance(quizId);

    // Score distribution
    const scoreDistribution = this.calculateScoreDistribution(attempts);

    // Completion time stats
    const completionTimes = attempts.map(attempt => 
      Math.floor((attempt.submittedAt.getTime() - attempt.startedAt.getTime()) / 1000 / 60)
    );
    const completionTimeStats = {
      average: completionTimes.reduce((sum, time) => sum + time, 0) / completionTimes.length || 0,
      median: this.calculateMedian(completionTimes),
      fastest: Math.min(...completionTimes) || 0,
      slowest: Math.max(...completionTimes) || 0,
    };

    return {
      quizId,
      title: quiz.title,
      totalAttempts,
      averageScore,
      passRate,
      questionPerformance,
      scoreDistribution,
      completionTimeStats,
    };
  }

  async getEngagementMetrics(instructorId: string, courseId: string): Promise<EngagementMetricsDto> {
    await this.verifyInstructorCourseAccess(instructorId, courseId);

    // Daily active users (last 30 days)
    const dailyActiveUsers = await this.getDailyActiveUsers(courseId);

    // Video engagement
    const videoEngagement = await this.getVideoEngagementMetrics(courseId);

    // Discussion participation
    const discussionParticipation = await this.getDiscussionParticipation(courseId);

    // Assignment submissions (placeholder)
    const assignmentSubmissions = [];

    return {
      courseId,
      dailyActiveUsers,
      videoEngagement,
      discussionParticipation,
      assignmentSubmissions,
    };
  }

  private async verifyInstructorAccess(instructorId: string): Promise<User> {
    const instructor = await this.userRepository.findOne({
      where: { id: instructorId },
    });

    if (!instructor) {
      throw new NotFoundException('Instructor not found');
    }

    if (instructor.role !== UserRole.INSTRUCTOR && instructor.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Access denied. Instructor role required.');
    }

    return instructor;
  }

  private async verifyInstructorCourseAccess(instructorId: string, courseId: string): Promise<Course> {
    await this.verifyInstructorAccess(instructorId);

    const course = await this.courseRepository.findOne({
      where: { id: courseId, instructorId },
    });

    if (!course) {
      throw new NotFoundException('Course not found or access denied');
    }

    return course;
  }

  private async getMonthlyRevenueData(instructorId: string) {
    const months = [];
    const currentDate = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() - i + 1, 0);
      
      const revenueResult = await this.paymentRepository
        .createQueryBuilder('payment')
        .innerJoin('payment.enrollment', 'enrollment')
        .innerJoin('enrollment.course', 'course')
        .where('course.instructorId = :instructorId', { instructorId })
        .andWhere('payment.status = :status', { status: 'completed' })
        .andWhere('payment.createdAt >= :start', { start: monthStart })
        .andWhere('payment.createdAt <= :end', { end: monthEnd })
        .select('SUM(payment.amount * (100 - course.platformCommission) / 100)', 'revenue')
        .addSelect('COUNT(payment.id)', 'enrollments')
        .getRawOne();

      months.push({
        month: monthStart.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
        revenue: parseFloat(revenueResult.revenue) || 0,
        enrollments: parseInt(revenueResult.enrollments) || 0,
      });
    }

    return months;
  }

  private async getRecentActivity(instructorId: string) {
    // This is a simplified version - in a real implementation, you'd have an activity log
    const recentEnrollments = await this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .innerJoin('enrollment.course', 'course')
      .innerJoin('enrollment.student', 'student')
      .where('course.instructorId = :instructorId', { instructorId })
      .orderBy('enrollment.enrolledAt', 'DESC')
      .limit(5)
      .select(['enrollment.enrolledAt', 'student.firstName', 'student.lastName', 'course.title'])
      .getRawMany();

    return recentEnrollments.map(enrollment => ({
      type: 'enrollment',
      message: `${enrollment.student_firstName} ${enrollment.student_lastName} enrolled in ${enrollment.course_title}`,
      timestamp: enrollment.enrollment_enrolledAt,
      metadata: { courseTitle: enrollment.course_title },
    }));
  }

  private async getTopPerformingCourses(instructorId: string) {
    const courses = await this.courseRepository
      .createQueryBuilder('course')
      .leftJoin('course.enrollments', 'enrollment')
      .leftJoin('enrollment.payment', 'payment')
      .where('course.instructorId = :instructorId', { instructorId })
      .andWhere('course.status = :status', { status: CourseStatus.PUBLISHED })
      .groupBy('course.id')
      .select([
        'course.id',
        'course.title',
        'course.averageRating',
        'COUNT(enrollment.id) as enrollments',
        'SUM(CASE WHEN payment.status = :paymentStatus THEN payment.amount * (100 - course.platformCommission) / 100 ELSE 0 END) as revenue'
      ])
      .setParameter('paymentStatus', 'completed')
      .orderBy('enrollments', 'DESC')
      .limit(5)
      .getRawMany();

    return courses.map(course => ({
      id: course.course_id,
      title: course.course_title,
      enrollments: parseInt(course.enrollments) || 0,
      revenue: parseFloat(course.revenue) || 0,
      rating: parseFloat(course.course_averageRating) || 0,
    }));
  }

  // Additional helper methods would be implemented here...
  private async calculateCourseCompletionRate(courseId: string): Promise<number> {
    // Implementation for completion rate calculation
    return 0; // Placeholder
  }

  private async calculateAverageWatchTime(courseId: string): Promise<number> {
    // Implementation for average watch time calculation
    return 0; // Placeholder
  }

  private async getCourseEnrollmentTrends(courseId: string) {
    // Implementation for enrollment trends
    return []; // Placeholder
  }

  private async getLessonCompletionRates(courseId: string) {
    // Implementation for lesson completion rates
    return []; // Placeholder
  }

  private async getCourseQuizPerformance(courseId: string) {
    // Implementation for quiz performance
    return []; // Placeholder
  }

  private async calculateStudentProgress(studentId: string, courseId: string) {
    // Implementation for student progress calculation
    return { percentage: 0, completedLessons: 0, totalLessons: 0 }; // Placeholder
  }

  private async calculateStudentTimeSpent(studentId: string, courseId: string): Promise<number> {
    // Implementation for time spent calculation
    return 0; // Placeholder
  }

  private async getStudentQuizScores(studentId: string, courseId: string) {
    // Implementation for student quiz scores
    return []; // Placeholder
  }

  private async getStudentLastActivity(studentId: string, courseId: string): Promise<Date> {
    // Implementation for last activity
    return new Date(); // Placeholder
  }

  private async getMonthlyEarningsBreakdown(instructorId: string) {
    // Implementation for monthly earnings breakdown
    return []; // Placeholder
  }

  private async getCourseEarningsBreakdown(instructorId: string) {
    // Implementation for course earnings breakdown
    return []; // Placeholder
  }

  private async getQuestionPerformance(quizId: string) {
    // Implementation for question performance
    return []; // Placeholder
  }

  private calculateScoreDistribution(attempts: any[]) {
    // Implementation for score distribution
    return []; // Placeholder
  }

  private calculateMedian(numbers: number[]): number {
    const sorted = numbers.sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[middle - 1] + sorted[middle]) / 2
      : sorted[middle];
  }

  private async getDailyActiveUsers(courseId: string) {
    // Implementation for daily active users
    return []; // Placeholder
  }

  private async getVideoEngagementMetrics(courseId: string) {
    // Implementation for video engagement
    return []; // Placeholder
  }

  private async getDiscussionParticipation(courseId: string) {
    // Implementation for discussion participation
    return {
      totalDiscussions: 0,
      totalReplies: 0,
      activeParticipants: 0,
      avgRepliesPerDiscussion: 0,
    }; // Placeholder
  }
}