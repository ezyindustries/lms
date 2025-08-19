import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { QuizzesService } from './quizzes.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import {
  StartQuizAttemptDto,
  SubmitAnswerDto,
  SubmitQuizDto,
  QuizAnalyticsFilterDto,
  QuizAttemptFilterDto,
} from './dto/quiz-attempt.dto';
import {
  QuizResponseDto,
  QuizAttemptResponseDto,
  QuizResultsResponseDto,
  QuizAnalyticsResponseDto,
} from './dto/quiz-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('quizzes')
@Controller('quizzes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('instructor', 'admin')
  @ApiOperation({ summary: 'Create a new quiz' })
  @ApiResponse({
    status: 201,
    description: 'Quiz created successfully',
    type: QuizResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(@Body() createQuizDto: CreateQuizDto): Promise<QuizResponseDto> {
    return this.quizzesService.create(createQuizDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all quizzes or quizzes for a specific course' })
  @ApiQuery({ name: 'courseId', required: false, description: 'Filter by course ID' })
  @ApiResponse({
    status: 200,
    description: 'List of quizzes retrieved successfully',
    type: [QuizResponseDto],
  })
  async findAll(@Query('courseId') courseId?: string): Promise<QuizResponseDto[]> {
    return this.quizzesService.findAll(courseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a quiz by ID' })
  @ApiParam({ name: 'id', description: 'Quiz ID' })
  @ApiQuery({ 
    name: 'includeCorrectAnswers', 
    required: false, 
    type: 'boolean',
    description: 'Include correct answers (for instructors/after completion)' 
  })
  @ApiResponse({
    status: 200,
    description: 'Quiz retrieved successfully',
    type: QuizResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async findOne(
    @Param('id') id: string,
    @Query('includeCorrectAnswers') includeCorrectAnswers = 'true',
    @CurrentUser() user: User,
  ): Promise<QuizResponseDto> {
    const showCorrectAnswers = includeCorrectAnswers === 'true' && 
      (user.role === 'instructor' || user.role === 'admin');
    
    return this.quizzesService.findOne(id, showCorrectAnswers);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('instructor', 'admin')
  @ApiOperation({ summary: 'Update a quiz' })
  @ApiParam({ name: 'id', description: 'Quiz ID' })
  @ApiResponse({
    status: 200,
    description: 'Quiz updated successfully',
    type: QuizResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async update(
    @Param('id') id: string,
    @Body() updateQuizDto: UpdateQuizDto,
  ): Promise<QuizResponseDto> {
    return this.quizzesService.update(id, updateQuizDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('instructor', 'admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a quiz' })
  @ApiParam({ name: 'id', description: 'Quiz ID' })
  @ApiResponse({ status: 204, description: 'Quiz deleted successfully' })
  @ApiResponse({ status: 400, description: 'Cannot delete quiz with existing attempts' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.quizzesService.remove(id);
  }

  @Post(':id/attempts')
  @ApiOperation({ summary: 'Start a new quiz attempt' })
  @ApiParam({ name: 'id', description: 'Quiz ID' })
  @ApiResponse({
    status: 201,
    description: 'Quiz attempt started successfully',
    type: QuizAttemptResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Cannot start attempt (limits reached, etc.)' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async startAttempt(
    @Param('id') quizId: string,
    @Body() startQuizAttemptDto: Omit<StartQuizAttemptDto, 'quizId'>,
    @CurrentUser() user: User,
    @Request() req: any,
  ): Promise<QuizAttemptResponseDto> {
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent');

    return this.quizzesService.startAttempt(
      user.id,
      { ...startQuizAttemptDto, quizId },
      ipAddress,
      userAgent,
    );
  }

  @Put('attempts/:attemptId/answer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit an answer for a question in an active attempt' })
  @ApiParam({ name: 'attemptId', description: 'Quiz attempt ID' })
  @ApiResponse({
    status: 200,
    description: 'Answer submitted successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        isCorrect: { type: 'boolean' },
        pointsEarned: { type: 'number' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Quiz timed out or not in progress' })
  @ApiResponse({ status: 404, description: 'Attempt or question not found' })
  async submitAnswer(
    @Param('attemptId') attemptId: string,
    @Body() submitAnswerDto: SubmitAnswerDto,
    @CurrentUser() user: User,
  ): Promise<{ success: boolean; isCorrect?: boolean; pointsEarned?: number }> {
    return this.quizzesService.submitAnswer(attemptId, user.id, submitAnswerDto);
  }

  @Post('attempts/:attemptId/submit')
  @ApiOperation({ summary: 'Submit entire quiz attempt' })
  @ApiParam({ name: 'attemptId', description: 'Quiz attempt ID' })
  @ApiResponse({
    status: 201,
    description: 'Quiz submitted successfully',
    type: QuizResultsResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Quiz not in progress' })
  @ApiResponse({ status: 404, description: 'Attempt not found' })
  async submitQuiz(
    @Param('attemptId') attemptId: string,
    @Body() submitQuizDto: SubmitQuizDto,
    @CurrentUser() user: User,
  ): Promise<QuizResultsResponseDto> {
    return this.quizzesService.submitQuiz(attemptId, user.id, submitQuizDto);
  }

  @Get('attempts/:attemptId/results')
  @ApiOperation({ summary: 'Get quiz attempt results' })
  @ApiParam({ name: 'attemptId', description: 'Quiz attempt ID' })
  @ApiResponse({
    status: 200,
    description: 'Quiz results retrieved successfully',
    type: QuizResultsResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Quiz still in progress' })
  @ApiResponse({ status: 404, description: 'Attempt not found' })
  async getResults(
    @Param('attemptId') attemptId: string,
    @CurrentUser() user: User,
  ): Promise<QuizResultsResponseDto> {
    return this.quizzesService.getAttemptResults(attemptId, user.id);
  }

  @Get(':id/attempts')
  @ApiOperation({ summary: 'Get user\'s quiz attempts history' })
  @ApiParam({ name: 'id', description: 'Quiz ID' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by attempt status' })
  @ApiQuery({ name: 'page', required: false, type: 'number', description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: 'number', description: 'Items per page' })
  @ApiResponse({
    status: 200,
    description: 'Quiz attempts retrieved successfully',
    type: [QuizAttemptResponseDto],
  })
  async getUserAttempts(
    @Param('id') quizId: string,
    @Query() filters: QuizAttemptFilterDto,
    @CurrentUser() user: User,
  ): Promise<QuizAttemptResponseDto[]> {
    return this.quizzesService.getUserAttempts(quizId, user.id, filters);
  }

  @Get(':id/analytics')
  @UseGuards(RolesGuard)
  @Roles('instructor', 'admin')
  @ApiOperation({ summary: 'Get quiz analytics for instructors' })
  @ApiParam({ name: 'id', description: 'Quiz ID' })
  @ApiQuery({ name: 'startDate', required: false, type: 'string', description: 'Start date for analytics' })
  @ApiQuery({ name: 'endDate', required: false, type: 'string', description: 'End date for analytics' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by attempt status' })
  @ApiQuery({ name: 'passedOnly', required: false, type: 'boolean', description: 'Include only passed attempts' })
  @ApiResponse({
    status: 200,
    description: 'Quiz analytics retrieved successfully',
    type: QuizAnalyticsResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Access denied' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async getAnalytics(
    @Param('id') quizId: string,
    @Query() filters: QuizAnalyticsFilterDto,
  ): Promise<QuizAnalyticsResponseDto> {
    return this.quizzesService.getQuizAnalytics(quizId, filters);
  }

  @Post('attempts/:attemptId/timeout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Manually timeout a quiz attempt (for testing/admin purposes)' })
  @ApiParam({ name: 'attemptId', description: 'Quiz attempt ID' })
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiResponse({ status: 200, description: 'Attempt timed out successfully' })
  @ApiResponse({ status: 404, description: 'Attempt not found' })
  async timeoutAttempt(@Param('attemptId') attemptId: string): Promise<{ message: string }> {
    // This is a protected endpoint for admin testing
    // In production, timeouts should happen automatically
    return { message: 'Manual timeout feature not implemented in this demo' };
  }

  @Get(':id/question-bank')
  @UseGuards(RolesGuard)
  @Roles('instructor', 'admin')
  @ApiOperation({ summary: 'Get question bank for quiz creation/editing' })
  @ApiParam({ name: 'id', description: 'Course ID' })
  @ApiResponse({
    status: 200,
    description: 'Question bank retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        // Define question bank schema
      },
    },
  })
  async getQuestionBank(@Param('id') courseId: string): Promise<any[]> {
    // TODO: Implement question bank functionality
    // This would return reusable questions for the course
    return [];
  }

  @Post(':id/duplicate')
  @UseGuards(RolesGuard)
  @Roles('instructor', 'admin')
  @ApiOperation({ summary: 'Duplicate a quiz' })
  @ApiParam({ name: 'id', description: 'Quiz ID to duplicate' })
  @ApiResponse({
    status: 201,
    description: 'Quiz duplicated successfully',
    type: QuizResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async duplicateQuiz(@Param('id') quizId: string): Promise<QuizResponseDto> {
    // TODO: Implement quiz duplication
    throw new BadRequestException('Quiz duplication not yet implemented');
  }

  @Post(':id/preview')
  @UseGuards(RolesGuard)
  @Roles('instructor', 'admin')
  @ApiOperation({ summary: 'Preview quiz as student (without creating attempt)' })
  @ApiParam({ name: 'id', description: 'Quiz ID' })
  @ApiResponse({
    status: 200,
    description: 'Quiz preview retrieved successfully',
    type: QuizResponseDto,
  })
  async previewQuiz(@Param('id') quizId: string): Promise<QuizResponseDto> {
    // Return quiz without correct answers for preview
    return this.quizzesService.findOne(quizId, false);
  }
}