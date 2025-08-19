import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InstructorService } from './instructor.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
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

@ApiTags('Instructor Dashboard')
@ApiBearerAuth()
@Controller('instructor')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
export class InstructorController {
  constructor(private readonly instructorService: InstructorService) {}

  @Get('dashboard/overview')
  @ApiOperation({ summary: 'Get instructor dashboard overview' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard overview retrieved successfully',
    type: DashboardOverviewDto,
  })
  async getDashboardOverview(@CurrentUser() user: any): Promise<DashboardOverviewDto> {
    return this.instructorService.getDashboardOverview(user.id);
  }

  @Get('courses/:courseId/analytics')
  @ApiOperation({ summary: 'Get course-specific analytics' })
  @ApiResponse({
    status: 200,
    description: 'Course analytics retrieved successfully',
    type: CourseAnalyticsDto,
  })
  async getCourseAnalytics(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ): Promise<CourseAnalyticsDto> {
    return this.instructorService.getCourseAnalytics(user.id, courseId);
  }

  @Get('courses/:courseId/students')
  @ApiOperation({ summary: 'Get student list and progress for a course' })
  @ApiResponse({
    status: 200,
    description: 'Student list retrieved successfully',
    type: [StudentProgressDto],
  })
  async getCourseStudents(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ): Promise<StudentProgressDto[]> {
    return this.instructorService.getCourseStudents(user.id, courseId);
  }

  @Get('earnings')
  @ApiOperation({ summary: 'Get instructor earnings and revenue analytics' })
  @ApiResponse({
    status: 200,
    description: 'Earnings data retrieved successfully',
    type: EarningsDto,
  })
  async getEarnings(@CurrentUser() user: any): Promise<EarningsDto> {
    return this.instructorService.getInstructorEarnings(user.id);
  }

  @Get('quiz-analytics/:quizId')
  @ApiOperation({ summary: 'Get quiz performance analytics' })
  @ApiResponse({
    status: 200,
    description: 'Quiz analytics retrieved successfully',
    type: QuizAnalyticsDto,
  })
  async getQuizAnalytics(
    @CurrentUser() user: any,
    @Param('quizId', ParseUUIDPipe) quizId: string,
  ): Promise<QuizAnalyticsDto> {
    return this.instructorService.getQuizAnalytics(user.id, quizId);
  }

  @Get('engagement/:courseId')
  @ApiOperation({ summary: 'Get student engagement metrics for a course' })
  @ApiResponse({
    status: 200,
    description: 'Engagement metrics retrieved successfully',
    type: EngagementMetricsDto,
  })
  async getEngagementMetrics(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ): Promise<EngagementMetricsDto> {
    return this.instructorService.getEngagementMetrics(user.id, courseId);
  }

  @Post('courses')
  @ApiOperation({ summary: 'Create a new course' })
  @ApiResponse({
    status: 201,
    description: 'Course created successfully',
  })
  async createCourse(
    @CurrentUser() user: any,
    @Body() createCourseDto: CreateCourseDto,
  ) {
    // Implementation would be in the service
    return { message: 'Course creation endpoint - implementation needed' };
  }

  @Put('courses/:courseId')
  @ApiOperation({ summary: 'Update course details' })
  @ApiResponse({
    status: 200,
    description: 'Course updated successfully',
  })
  async updateCourse(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() updateCourseDto: UpdateCourseDto,
  ) {
    // Implementation would be in the service
    return { message: 'Course update endpoint - implementation needed' };
  }

  @Delete('courses/:courseId')
  @ApiOperation({ summary: 'Delete a course' })
  @ApiResponse({
    status: 200,
    description: 'Course deleted successfully',
  })
  async deleteCourse(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ) {
    // Implementation would be in the service
    return { message: 'Course deletion endpoint - implementation needed' };
  }

  @Post('courses/:courseId/lessons')
  @ApiOperation({ summary: 'Add a new lesson to a course' })
  @ApiResponse({
    status: 201,
    description: 'Lesson created successfully',
  })
  async createLesson(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() createLessonDto: CreateLessonDto,
  ) {
    // Implementation would be in the service
    return { message: 'Lesson creation endpoint - implementation needed' };
  }

  @Put('lessons/:lessonId')
  @ApiOperation({ summary: 'Update lesson details' })
  @ApiResponse({
    status: 200,
    description: 'Lesson updated successfully',
  })
  async updateLesson(
    @CurrentUser() user: any,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Body() updateLessonDto: UpdateLessonDto,
  ) {
    // Implementation would be in the service
    return { message: 'Lesson update endpoint - implementation needed' };
  }

  @Delete('lessons/:lessonId')
  @ApiOperation({ summary: 'Delete a lesson' })
  @ApiResponse({
    status: 200,
    description: 'Lesson deleted successfully',
  })
  async deleteLesson(
    @CurrentUser() user: any,
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
  ) {
    // Implementation would be in the service
    return { message: 'Lesson deletion endpoint - implementation needed' };
  }

  @Post('quizzes')
  @ApiOperation({ summary: 'Create a new quiz' })
  @ApiResponse({
    status: 201,
    description: 'Quiz created successfully',
  })
  async createQuiz(
    @CurrentUser() user: any,
    @Body() createQuizDto: any, // Would need proper DTO
  ) {
    // Implementation would be in the service
    return { message: 'Quiz creation endpoint - implementation needed' };
  }

  @Put('quizzes/:quizId')
  @ApiOperation({ summary: 'Update quiz details' })
  @ApiResponse({
    status: 200,
    description: 'Quiz updated successfully',
  })
  async updateQuiz(
    @CurrentUser() user: any,
    @Param('quizId', ParseUUIDPipe) quizId: string,
    @Body() updateQuizDto: any, // Would need proper DTO
  ) {
    // Implementation would be in the service
    return { message: 'Quiz update endpoint - implementation needed' };
  }

  @Delete('quizzes/:quizId')
  @ApiOperation({ summary: 'Delete a quiz' })
  @ApiResponse({
    status: 200,
    description: 'Quiz deleted successfully',
  })
  async deleteQuiz(
    @CurrentUser() user: any,
    @Param('quizId', ParseUUIDPipe) quizId: string,
  ) {
    // Implementation would be in the service
    return { message: 'Quiz deletion endpoint - implementation needed' };
  }

  @Post('courses/:courseId/announcements')
  @ApiOperation({ summary: 'Create course announcement' })
  @ApiResponse({
    status: 201,
    description: 'Announcement created successfully',
  })
  async createAnnouncement(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() createAnnouncementDto: CreateAnnouncementDto,
  ) {
    // Implementation would be in the service
    return { message: 'Announcement creation endpoint - implementation needed' };
  }

  @Post('courses/:courseId/students/message')
  @ApiOperation({ summary: 'Send message to students' })
  @ApiResponse({
    status: 200,
    description: 'Message sent successfully',
  })
  async messageStudents(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() messageStudentsDto: MessageStudentsDto,
  ) {
    // Implementation would be in the service
    return { message: 'Student messaging endpoint - implementation needed' };
  }

  @Put('courses/:courseId/students/:studentId/grade')
  @ApiOperation({ summary: 'Grade student manually' })
  @ApiResponse({
    status: 200,
    description: 'Grade updated successfully',
  })
  async gradeStudent(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Body() gradeStudentDto: GradeStudentDto,
  ) {
    // Implementation would be in the service
    return { message: 'Student grading endpoint - implementation needed' };
  }

  @Get('courses/:courseId/discussions')
  @ApiOperation({ summary: 'Monitor course discussions' })
  @ApiResponse({
    status: 200,
    description: 'Discussions retrieved successfully',
  })
  async getCourseDiscussions(
    @CurrentUser() user: any,
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    // Implementation would be in the service
    return { message: 'Course discussions endpoint - implementation needed' };
  }

  @Get('reviews')
  @ApiOperation({ summary: 'Get course reviews and ratings' })
  @ApiResponse({
    status: 200,
    description: 'Reviews retrieved successfully',
  })
  async getReviews(
    @CurrentUser() user: any,
    @Query('courseId') courseId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    // Implementation would be in the service
    return { message: 'Reviews endpoint - implementation needed' };
  }
}