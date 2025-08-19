import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseFilterDto } from './dto/course-filter.dto';
import { CourseSearchDto } from './dto/course-search.dto';
import { CoursePreviewDto } from './dto/course-preview.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { UserRole, User } from '../users/entities/user.entity';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator';
import { Course } from './entities/course.entity';

@ApiTags('courses')
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new course' })
  @ApiResponse({
    status: 201,
    description: 'Course successfully created',
    type: Course,
  })
  async create(
    @Body() createCourseDto: CreateCourseDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.coursesService.create(createCourseDto, userId);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all courses with filters' })
  @ApiPaginatedResponse(Course)
  async findAll(
    @Query() filterDto: CourseFilterDto,
    @CurrentUser() user?: User,
  ) {
    return this.coursesService.findAll(filterDto, user?.role);
  }

  @Get('instructor/my-courses')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get courses created by current instructor' })
  @ApiPaginatedResponse(Course)
  async getMyCourses(
    @Query() filterDto: CourseFilterDto,
    @CurrentUser() user: User,
  ) {
    const filterWithInstructor: CourseFilterDto = Object.assign(
      Object.create(Object.getPrototypeOf(filterDto)),
      filterDto,
      { instructorId: user.id }
    );
    return this.coursesService.findAll(filterWithInstructor, user.role);
  }

  @Get('search')
  @Public()
  @ApiOperation({ summary: 'Search courses with advanced filters' })
  @ApiPaginatedResponse(Course)
  async searchCourses(@Query() searchDto: CourseSearchDto) {
    return this.coursesService.searchCourses(searchDto);
  }

  @Get('featured')
  @Public()
  @ApiOperation({ summary: 'Get featured courses' })
  @ApiResponse({
    status: 200,
    description: 'Featured courses retrieved successfully',
    type: [Course],
  })
  async getFeatured(@Query('limit') limit?: number) {
    return this.coursesService.findFeatured(limit);
  }

  @Get('popular')
  @Public()
  @ApiOperation({ summary: 'Get popular courses by enrollment count' })
  @ApiResponse({
    status: 200,
    description: 'Popular courses retrieved successfully',
    type: [Course],
  })
  async getPopular(@Query('limit') limit?: number) {
    return this.coursesService.findPopular(limit);
  }

  @Get('trending')
  @Public()
  @ApiOperation({ summary: 'Get trending courses' })
  @ApiResponse({
    status: 200,
    description: 'Trending courses retrieved successfully',
    type: [Course],
  })
  async getTrending(@Query('limit') limit?: number) {
    return this.coursesService.findTrending(limit);
  }

  @Get('slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Get course by slug' })
  @ApiResponse({
    status: 200,
    description: 'Course found',
    type: Course,
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async findBySlug(@Param('slug') slug: string) {
    return this.coursesService.findBySlug(slug);
  }

  @Post(':id/preview')
  @Public()
  @ApiOperation({ summary: 'Get course preview data with curriculum and samples' })
  @ApiResponse({
    status: 200,
    description: 'Course preview retrieved successfully',
    type: CoursePreviewDto,
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async getCoursePreview(@Param('id', ParseUUIDPipe) id: string) {
    return this.coursesService.getCoursePreview(id);
  }

  @Get(':id/related')
  @Public()
  @ApiOperation({ summary: 'Get related courses' })
  @ApiResponse({
    status: 200,
    description: 'Related courses retrieved successfully',
    type: [Course],
  })
  async getRelatedCourses(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('limit') limit?: number,
  ) {
    return this.coursesService.getRelatedCourses(id, limit);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get course by ID' })
  @ApiResponse({
    status: 200,
    description: 'Course found',
    type: Course,
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.coursesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update course' })
  @ApiResponse({
    status: 200,
    description: 'Course successfully updated',
    type: Course,
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCourseDto: UpdateCourseDto,
    @CurrentUser() user: User,
  ) {
    return this.coursesService.update(
      id,
      updateCourseDto,
      user.id,
      user.role,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.INSTRUCTOR, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete course' })
  @ApiResponse({ status: 204, description: 'Course successfully deleted' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.coursesService.remove(id, user.id, user.role);
  }
}