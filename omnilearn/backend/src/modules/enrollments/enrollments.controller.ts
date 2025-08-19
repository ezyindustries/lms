import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { EnrollmentsService } from './enrollments.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { EnrollmentFilterDto } from './dto/enrollment-filter.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole, User } from '../users/entities/user.entity';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator';
import { Enrollment } from './entities/enrollment.entity';

@ApiTags('enrollments')
@Controller('enrollments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Enroll in a course' })
  @ApiResponse({
    status: 201,
    description: 'Successfully enrolled in course',
    type: Enrollment,
  })
  @ApiResponse({ status: 409, description: 'Already enrolled in this course' })
  async create(
    @Body() createEnrollmentDto: CreateEnrollmentDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.enrollmentsService.create(createEnrollmentDto, userId);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all enrollments (Admin only)' })
  @ApiPaginatedResponse(Enrollment)
  async findAll(@Query() filterDto: EnrollmentFilterDto) {
    return this.enrollmentsService.findAll(filterDto);
  }

  @Get('my-enrollments')
  @ApiOperation({ summary: 'Get current user enrollments' })
  @ApiPaginatedResponse(Enrollment)
  async getMyEnrollments(
    @Query() filterDto: EnrollmentFilterDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.enrollmentsService.getStudentEnrollments(userId, filterDto);
  }

  @Get('course/:courseId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get enrollments for a course' })
  @ApiPaginatedResponse(Enrollment)
  async getCourseEnrollments(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Query() filterDto: EnrollmentFilterDto,
  ) {
    return this.enrollmentsService.getCourseEnrollments(courseId, filterDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get enrollment by ID' })
  @ApiResponse({
    status: 200,
    description: 'Enrollment found',
    type: Enrollment,
  })
  @ApiResponse({ status: 404, description: 'Enrollment not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.enrollmentsService.findOne(id);
  }

  @Patch(':id/progress')
  @ApiOperation({ summary: 'Update enrollment progress' })
  @ApiResponse({
    status: 200,
    description: 'Progress successfully updated',
    type: Enrollment,
  })
  async updateProgress(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProgressDto: UpdateProgressDto,
    @CurrentUser() user: User,
  ) {
    return this.enrollmentsService.updateProgress(
      id,
      updateProgressDto,
      user.id,
      user.role,
    );
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel enrollment' })
  @ApiResponse({
    status: 200,
    description: 'Enrollment successfully cancelled',
    type: Enrollment,
  })
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.enrollmentsService.cancel(id, user.id, user.role);
  }

  @Get('check/:courseId')
  @ApiOperation({ summary: 'Check if user is enrolled in a course' })
  @ApiResponse({
    status: 200,
    description: 'Enrollment status',
    schema: {
      type: 'object',
      properties: {
        isEnrolled: { type: 'boolean' },
      },
    },
  })
  async checkEnrollment(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @CurrentUser('id') userId: string,
  ) {
    const isEnrolled = await this.enrollmentsService.isEnrolled(
      userId,
      courseId,
    );
    return { isEnrolled };
  }
}