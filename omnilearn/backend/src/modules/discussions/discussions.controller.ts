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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DiscussionsService } from './discussions.service';
import { CreateDiscussionDto } from './dto/create-discussion.dto';
import { UpdateDiscussionDto } from './dto/update-discussion.dto';
import { CreateReplyDto } from './dto/create-reply.dto';
import { UpdateReplyDto } from './dto/update-reply.dto';
import { DiscussionFilterDto } from './dto/discussion-filter.dto';
import { DiscussionResponseDto } from './dto/discussion-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { ApiPaginatedResponse } from '../../common/decorators/api-paginated-response.decorator';
import { LikeType } from './entities/discussion-like.entity';

@ApiTags('Discussions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class DiscussionsController {
  constructor(private readonly discussionsService: DiscussionsService) {}

  @Get('courses/:courseId/discussions')
  @ApiOperation({ summary: 'Get discussions for a course' })
  @ApiPaginatedResponse(DiscussionResponseDto)
  async findAllByCourse(
    @Param('courseId') courseId: string,
    @CurrentUser() user: User,
    @Query() filterDto: DiscussionFilterDto,
  ) {
    return this.discussionsService.findAllByCourse(courseId, user.id, filterDto);
  }

  @Post('courses/:courseId/discussions')
  @ApiOperation({ summary: 'Create a new discussion' })
  @ApiResponse({ status: 201, description: 'Discussion created successfully', type: DiscussionResponseDto })
  async create(
    @Param('courseId') courseId: string,
    @CurrentUser() user: User,
    @Body() createDiscussionDto: CreateDiscussionDto,
  ) {
    return this.discussionsService.create(courseId, user.id, createDiscussionDto);
  }

  @Get('discussions/:id')
  @ApiOperation({ summary: 'Get a discussion by ID' })
  @ApiResponse({ status: 200, description: 'Discussion retrieved successfully', type: DiscussionResponseDto })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.findOne(id, user.id);
  }

  @Patch('discussions/:id')
  @ApiOperation({ summary: 'Update a discussion' })
  @ApiResponse({ status: 200, description: 'Discussion updated successfully', type: DiscussionResponseDto })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() updateDiscussionDto: UpdateDiscussionDto,
  ) {
    return this.discussionsService.update(id, user.id, updateDiscussionDto);
  }

  @Delete('discussions/:id')
  @ApiOperation({ summary: 'Delete a discussion' })
  @ApiResponse({ status: 204, description: 'Discussion deleted successfully' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.remove(id, user.id);
  }

  @Post('discussions/:id/replies')
  @ApiOperation({ summary: 'Add a reply to a discussion' })
  @ApiResponse({ status: 201, description: 'Reply created successfully' })
  async createReply(
    @Param('id') discussionId: string,
    @CurrentUser() user: User,
    @Body() createReplyDto: CreateReplyDto,
  ) {
    return this.discussionsService.createReply(discussionId, user.id, createReplyDto);
  }

  @Patch('discussions/replies/:replyId')
  @ApiOperation({ summary: 'Update a reply' })
  @ApiResponse({ status: 200, description: 'Reply updated successfully' })
  async updateReply(
    @Param('replyId') replyId: string,
    @CurrentUser() user: User,
    @Body() updateReplyDto: UpdateReplyDto,
  ) {
    return this.discussionsService.updateReply(replyId, user.id, updateReplyDto);
  }

  @Delete('discussions/replies/:replyId')
  @ApiOperation({ summary: 'Delete a reply' })
  @ApiResponse({ status: 204, description: 'Reply deleted successfully' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeReply(
    @Param('replyId') replyId: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.removeReply(replyId, user.id);
  }

  @Post('discussions/:id/like')
  @ApiOperation({ summary: 'Like or unlike a discussion' })
  @ApiResponse({ status: 200, description: 'Like status updated' })
  async likeDiscussion(
    @Param('id') discussionId: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.toggleLike(discussionId, user.id, LikeType.DISCUSSION);
  }

  @Post('discussions/replies/:replyId/like')
  @ApiOperation({ summary: 'Like or unlike a reply' })
  @ApiResponse({ status: 200, description: 'Like status updated' })
  async likeReply(
    @Param('replyId') replyId: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.toggleLike(replyId, user.id, LikeType.REPLY);
  }

  @Post('discussions/:id/subscribe')
  @ApiOperation({ summary: 'Subscribe to discussion notifications' })
  @ApiResponse({ status: 200, description: 'Subscribed successfully' })
  @HttpCode(HttpStatus.OK)
  async subscribe(
    @Param('id') discussionId: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.subscribe(discussionId, user.id);
  }

  @Delete('discussions/:id/subscribe')
  @ApiOperation({ summary: 'Unsubscribe from discussion notifications' })
  @ApiResponse({ status: 204, description: 'Unsubscribed successfully' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async unsubscribe(
    @Param('id') discussionId: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.unsubscribe(discussionId, user.id);
  }

  @Get('discussions/:id/subscribers')
  @ApiOperation({ summary: 'Get discussion subscribers' })
  @ApiResponse({ status: 200, description: 'Subscribers retrieved successfully' })
  async getSubscribers(
    @Param('id') discussionId: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.getSubscribers(discussionId, user.id);
  }

  @Post('discussions/:id/moderate/:action')
  @ApiOperation({ summary: 'Moderate discussion (pin, lock, close, etc.)' })
  @ApiResponse({ status: 200, description: 'Discussion moderated successfully', type: DiscussionResponseDto })
  async moderate(
    @Param('id') discussionId: string,
    @Param('action') action: 'pin' | 'unpin' | 'lock' | 'unlock' | 'close' | 'reopen',
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.moderateDiscussion(discussionId, user.id, action);
  }

  @Post('discussions/:discussionId/replies/:replyId/accept')
  @ApiOperation({ summary: 'Mark reply as accepted answer' })
  @ApiResponse({ status: 200, description: 'Reply marked as accepted', type: DiscussionResponseDto })
  async markReplyAsAccepted(
    @Param('discussionId') discussionId: string,
    @Param('replyId') replyId: string,
    @CurrentUser() user: User,
  ) {
    return this.discussionsService.markReplyAsAccepted(discussionId, replyId, user.id);
  }
}