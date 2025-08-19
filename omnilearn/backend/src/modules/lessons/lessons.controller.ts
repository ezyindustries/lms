import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { LessonsService } from './lessons.service';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
import { LessonResponseDto, LessonProgressDto } from './dto/lesson-response.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('lessons')
@Controller('lessons')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get lesson details with content URL' })
  @ApiResponse({
    status: 200,
    description: 'Lesson details retrieved successfully',
    type: LessonResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Lesson not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async getLesson(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ): Promise<LessonResponseDto> {
    const lesson = await this.lessonsService.findOne(id, user.id);
    return lesson as LessonResponseDto;
  }

  @Get(':id/progress')
  @ApiOperation({ summary: "Get user's progress for a lesson" })
  @ApiResponse({
    status: 200,
    description: 'Progress retrieved successfully',
    type: LessonProgressDto,
  })
  @ApiResponse({ status: 404, description: 'Progress not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async getProgress(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ): Promise<LessonProgressDto> {
    const progress = await this.lessonsService.getUserProgress(id, user.id);
    return progress as LessonProgressDto;
  }

  @Post(':id/progress')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update progress (currentTime for video, page for PDF)' })
  @ApiResponse({
    status: 200,
    description: 'Progress updated successfully',
    type: LessonProgressDto,
  })
  @ApiResponse({ status: 404, description: 'Lesson not found' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async updateProgress(
    @Param('id') id: string,
    @Body() updateProgressDto: UpdateProgressDto,
    @CurrentUser() user: any,
  ): Promise<LessonProgressDto> {
    const progress = await this.lessonsService.updateProgress(
      id,
      user.id,
      updateProgressDto,
    );
    return progress as LessonProgressDto;
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark lesson as completed' })
  @ApiResponse({
    status: 200,
    description: 'Lesson marked as completed',
    type: LessonProgressDto,
  })
  @ApiResponse({ status: 404, description: 'Lesson not found' })
  @ApiResponse({ status: 400, description: 'Lesson already completed' })
  @ApiResponse({ status: 403, description: 'Access denied' })
  async completeLesson(
    @Param('id') id: string,
    @Body() completeLessonDto: CompleteLessonDto,
    @CurrentUser() user: any,
  ): Promise<LessonProgressDto> {
    const progress = await this.lessonsService.completeLesson(
      id,
      user.id,
      completeLessonDto,
    );
    return progress as LessonProgressDto;
  }
}