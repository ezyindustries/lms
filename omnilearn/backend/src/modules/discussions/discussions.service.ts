import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder, In } from 'typeorm';
import { Discussion, DiscussionStatus } from './entities/discussion.entity';
import { DiscussionReply } from './entities/discussion-reply.entity';
import { DiscussionSubscription } from './entities/discussion-subscription.entity';
import { DiscussionLike, LikeType } from './entities/discussion-like.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { Course } from '../courses/entities/course.entity';
import { Enrollment } from '../enrollments/entities/enrollment.entity';
import { CreateDiscussionDto } from './dto/create-discussion.dto';
import { UpdateDiscussionDto } from './dto/update-discussion.dto';
import { CreateReplyDto } from './dto/create-reply.dto';
import { UpdateReplyDto } from './dto/update-reply.dto';
import { DiscussionFilterDto } from './dto/discussion-filter.dto';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class DiscussionsService {
  constructor(
    @InjectRepository(Discussion)
    private discussionRepository: Repository<Discussion>,
    @InjectRepository(DiscussionReply)
    private replyRepository: Repository<DiscussionReply>,
    @InjectRepository(DiscussionSubscription)
    private subscriptionRepository: Repository<DiscussionSubscription>,
    @InjectRepository(DiscussionLike)
    private likeRepository: Repository<DiscussionLike>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private notificationsService: NotificationsService,
  ) {}

  async findAllByCourse(
    courseId: string,
    userId: string,
    filterDto: DiscussionFilterDto,
  ): Promise<PaginatedResult<Discussion>> {
    // Check if user has access to the course
    await this.checkCourseAccess(courseId, userId);

    const queryBuilder = this.createDiscussionQueryBuilder(userId);
    queryBuilder.where('discussion.courseId = :courseId', { courseId });

    this.applyFilters(queryBuilder, filterDto, userId);
    this.applySorting(queryBuilder, filterDto);

    const [discussions, total] = await queryBuilder
      .skip((filterDto.page - 1) * filterDto.limit)
      .take(filterDto.limit)
      .getManyAndCount();

    return {
      data: discussions,
      total,
      page: filterDto.page,
      limit: filterDto.limit,
      totalPages: Math.ceil(total / filterDto.limit),
    };
  }

  async findOne(id: string, userId: string): Promise<Discussion> {
    const discussion = await this.discussionRepository
      .createQueryBuilder('discussion')
      .leftJoinAndSelect('discussion.author', 'author')
      .leftJoinAndSelect('discussion.course', 'course')
      .leftJoinAndSelect('discussion.lesson', 'lesson')
      .leftJoinAndSelect('discussion.replies', 'replies')
      .leftJoinAndSelect('replies.author', 'replyAuthor')
      .leftJoinAndSelect('replies.children', 'childReplies')
      .leftJoinAndSelect('childReplies.author', 'childReplyAuthor')
      .leftJoinAndSelect('childReplies.children', 'grandChildReplies')
      .leftJoinAndSelect('grandChildReplies.author', 'grandChildReplyAuthor')
      .where('discussion.id = :id', { id })
      .andWhere('replies.isDeleted = :isDeleted OR replies.id IS NULL', { isDeleted: false })
      .andWhere('childReplies.isDeleted = :isDeleted OR childReplies.id IS NULL', { isDeleted: false })
      .andWhere('grandChildReplies.isDeleted = :isDeleted OR grandChildReplies.id IS NULL', { isDeleted: false })
      .orderBy('replies.createdAt', 'ASC')
      .addOrderBy('childReplies.createdAt', 'ASC')
      .addOrderBy('grandChildReplies.createdAt', 'ASC')
      .getOne();

    if (!discussion) {
      throw new NotFoundException('Discussion not found');
    }

    // Check if user has access to the course
    await this.checkCourseAccess(discussion.courseId, userId);

    // Increment view count
    await this.discussionRepository.increment({ id }, 'viewCount', 1);

    // Add like information
    await this.addLikeInformation([discussion], userId);

    // Add subscription information
    const subscription = await this.subscriptionRepository.findOne({
      where: { discussionId: id, userId },
    });
    (discussion as any).isSubscribed = !!subscription;

    return discussion;
  }

  async create(
    courseId: string,
    userId: string,
    createDiscussionDto: CreateDiscussionDto,
  ): Promise<Discussion> {
    // Check if user has access to the course
    await this.checkCourseAccess(courseId, userId);

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const discussion = this.discussionRepository.create({
      ...createDiscussionDto,
      courseId,
      authorId: userId,
    });

    const savedDiscussion = await this.discussionRepository.save(discussion);

    // Auto-subscribe the author to the discussion
    await this.subscribe(savedDiscussion.id, userId);

    return this.findOne(savedDiscussion.id, userId);
  }

  async update(
    id: string,
    userId: string,
    updateDiscussionDto: UpdateDiscussionDto,
  ): Promise<Discussion> {
    const discussion = await this.discussionRepository.findOne({
      where: { id },
      relations: ['author', 'course'],
    });

    if (!discussion) {
      throw new NotFoundException('Discussion not found');
    }

    // Check if user has access to the course
    await this.checkCourseAccess(discussion.courseId, userId);

    // Check if user is the author or has permission to edit
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canEdit = discussion.authorId === userId || 
                   user?.role === UserRole.INSTRUCTOR || 
                   user?.role === UserRole.ADMIN ||
                   user?.role === UserRole.MODERATOR;

    if (!canEdit) {
      throw new ForbiddenException('You do not have permission to edit this discussion');
    }

    // Update the discussion
    await this.discussionRepository.update(id, {
      ...updateDiscussionDto,
      editedAt: new Date(),
    });

    return this.findOne(id, userId);
  }

  async remove(id: string, userId: string): Promise<void> {
    const discussion = await this.discussionRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!discussion) {
      throw new NotFoundException('Discussion not found');
    }

    // Check if user has access to the course
    await this.checkCourseAccess(discussion.courseId, userId);

    // Check if user is the author or has permission to delete
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canDelete = discussion.authorId === userId || 
                     user?.role === UserRole.INSTRUCTOR || 
                     user?.role === UserRole.ADMIN ||
                     user?.role === UserRole.MODERATOR;

    if (!canDelete) {
      throw new ForbiddenException('You do not have permission to delete this discussion');
    }

    // Soft delete by updating status
    await this.discussionRepository.update(id, {
      status: DiscussionStatus.CLOSED,
    });
  }

  async createReply(
    discussionId: string,
    userId: string,
    createReplyDto: CreateReplyDto,
  ): Promise<DiscussionReply> {
    const discussion = await this.discussionRepository.findOne({
      where: { id: discussionId },
      relations: ['course'],
    });

    if (!discussion) {
      throw new NotFoundException('Discussion not found');
    }

    // Check if user has access to the course
    await this.checkCourseAccess(discussion.courseId, userId);

    // Check if discussion is locked
    if (discussion.isLocked) {
      throw new BadRequestException('This discussion is locked');
    }

    // Check if parent reply exists and belongs to this discussion
    if (createReplyDto.parentId) {
      const parentReply = await this.replyRepository.findOne({
        where: { id: createReplyDto.parentId, discussionId },
      });

      if (!parentReply) {
        throw new NotFoundException('Parent reply not found');
      }

      // Check nesting level (max 3 levels)
      const nestingLevel = await this.getReplyNestingLevel(createReplyDto.parentId);
      if (nestingLevel >= 3) {
        throw new BadRequestException('Maximum nesting level reached');
      }
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    const isInstructorReply = user?.role === UserRole.INSTRUCTOR || 
                             user?.id === discussion.course?.instructorId;

    const reply = this.replyRepository.create({
      ...createReplyDto,
      discussionId,
      authorId: userId,
      isInstructorReply,
    });

    const savedReply = await this.replyRepository.save(reply);

    // Update discussion reply count and last reply info
    await this.discussionRepository.update(discussionId, {
      replyCount: () => 'replyCount + 1',
      lastReplyAt: new Date(),
      lastReplyById: userId,
    });

    // Auto-subscribe the reply author to the discussion
    await this.subscribe(discussionId, userId);

    // Send notifications
    const replyWithAuthor = await this.replyRepository.findOne({
      where: { id: savedReply.id },
      relations: ['author', 'discussion'],
    });

    if (replyWithAuthor) {
      // Notify subscribers
      await this.notificationsService.notifyDiscussionReply(discussion, replyWithAuthor, userId);

      // Handle mentions
      const mentions = this.notificationsService.extractMentions(createReplyDto.content);
      if (mentions.length > 0) {
        const mentionedUsers = await this.notificationsService.findUsersByMentions(mentions);
        for (const mentionedUser of mentionedUsers) {
          await this.notificationsService.notifyMention(mentionedUser.id, discussion, replyWithAuthor, userId);
        }
      }
    }

    return replyWithAuthor;
  }

  async updateReply(
    replyId: string,
    userId: string,
    updateReplyDto: UpdateReplyDto,
  ): Promise<DiscussionReply> {
    const reply = await this.replyRepository.findOne({
      where: { id: replyId },
      relations: ['author', 'discussion'],
    });

    if (!reply) {
      throw new NotFoundException('Reply not found');
    }

    // Check if user has access to the course
    await this.checkCourseAccess(reply.discussion.courseId, userId);

    // Check if user is the author or has permission to edit
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canEdit = reply.authorId === userId || 
                   user?.role === UserRole.INSTRUCTOR || 
                   user?.role === UserRole.ADMIN ||
                   user?.role === UserRole.MODERATOR;

    if (!canEdit) {
      throw new ForbiddenException('You do not have permission to edit this reply');
    }

    await this.replyRepository.update(replyId, {
      ...updateReplyDto,
      isEdited: true,
      editedAt: new Date(),
    });

    return this.replyRepository.findOne({
      where: { id: replyId },
      relations: ['author', 'discussion'],
    });
  }

  async removeReply(replyId: string, userId: string): Promise<void> {
    const reply = await this.replyRepository.findOne({
      where: { id: replyId },
      relations: ['author', 'discussion'],
    });

    if (!reply) {
      throw new NotFoundException('Reply not found');
    }

    // Check if user has access to the course
    await this.checkCourseAccess(reply.discussion.courseId, userId);

    // Check if user is the author or has permission to delete
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canDelete = reply.authorId === userId || 
                     user?.role === UserRole.INSTRUCTOR || 
                     user?.role === UserRole.ADMIN ||
                     user?.role === UserRole.MODERATOR;

    if (!canDelete) {
      throw new ForbiddenException('You do not have permission to delete this reply');
    }

    // Soft delete
    await this.replyRepository.update(replyId, {
      isDeleted: true,
      deletedAt: new Date(),
    });

    // Update discussion reply count
    await this.discussionRepository.update(reply.discussionId, {
      replyCount: () => 'replyCount - 1',
    });
  }

  async toggleLike(
    targetId: string,
    userId: string,
    type: LikeType,
  ): Promise<{ isLiked: boolean; likeCount: number }> {
    let discussion: Discussion | null = null;
    let reply: DiscussionReply | null = null;

    // Verify the target exists and user has access
    if (type === LikeType.DISCUSSION) {
      discussion = await this.discussionRepository.findOne({
        where: { id: targetId },
      });
      if (!discussion) {
        throw new NotFoundException('Discussion not found');
      }
      await this.checkCourseAccess(discussion.courseId, userId);
    } else {
      reply = await this.replyRepository.findOne({
        where: { id: targetId },
        relations: ['discussion'],
      });
      if (!reply) {
        throw new NotFoundException('Reply not found');
      }
      await this.checkCourseAccess(reply.discussion.courseId, userId);
    }

    const existingLike = await this.likeRepository.findOne({
      where: { targetId, userId, type },
    });

    if (existingLike) {
      // Unlike
      await this.likeRepository.remove(existingLike);
      
      if (type === LikeType.DISCUSSION) {
        await this.discussionRepository.decrement({ id: targetId }, 'likeCount', 1);
      } else {
        await this.replyRepository.decrement({ id: targetId }, 'likeCount', 1);
      }

      return { isLiked: false, likeCount: await this.getLikeCount(targetId, type) };
    } else {
      // Like
      const like = this.likeRepository.create({
        targetId,
        userId,
        type,
      });
      await this.likeRepository.save(like);

      if (type === LikeType.DISCUSSION) {
        await this.discussionRepository.increment({ id: targetId }, 'likeCount', 1);
        // Send notification for discussion like
        if (discussion) {
          await this.notificationsService.notifyDiscussionLike(discussion, userId);
        }
      } else {
        await this.replyRepository.increment({ id: targetId }, 'likeCount', 1);
        // Send notification for reply like
        if (reply) {
          await this.notificationsService.notifyReplyLike(reply, userId);
        }
      }

      return { isLiked: true, likeCount: await this.getLikeCount(targetId, type) };
    }
  }

  async subscribe(discussionId: string, userId: string): Promise<void> {
    const discussion = await this.discussionRepository.findOne({
      where: { id: discussionId },
    });

    if (!discussion) {
      throw new NotFoundException('Discussion not found');
    }

    await this.checkCourseAccess(discussion.courseId, userId);

    const existingSubscription = await this.subscriptionRepository.findOne({
      where: { discussionId, userId },
    });

    if (!existingSubscription) {
      const subscription = this.subscriptionRepository.create({
        discussionId,
        userId,
      });
      await this.subscriptionRepository.save(subscription);
    }
  }

  async unsubscribe(discussionId: string, userId: string): Promise<void> {
    await this.subscriptionRepository.delete({ discussionId, userId });
  }

  async getSubscribers(discussionId: string, userId: string): Promise<User[]> {
    const discussion = await this.discussionRepository.findOne({
      where: { id: discussionId },
    });

    if (!discussion) {
      throw new NotFoundException('Discussion not found');
    }

    await this.checkCourseAccess(discussion.courseId, userId);

    const subscriptions = await this.subscriptionRepository.find({
      where: { discussionId },
      relations: ['user'],
    });

    return subscriptions.map(sub => sub.user);
  }

  async moderateDiscussion(
    id: string,
    userId: string,
    action: 'pin' | 'unpin' | 'lock' | 'unlock' | 'close' | 'reopen',
  ): Promise<Discussion> {
    const discussion = await this.discussionRepository.findOne({
      where: { id },
    });

    if (!discussion) {
      throw new NotFoundException('Discussion not found');
    }

    await this.checkCourseAccess(discussion.courseId, userId);

    // Check if user has moderation permissions
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canModerate = user?.role === UserRole.INSTRUCTOR || 
                       user?.role === UserRole.ADMIN ||
                       user?.role === UserRole.MODERATOR;

    if (!canModerate) {
      throw new ForbiddenException('You do not have permission to moderate discussions');
    }

    const updates: Partial<Discussion> = {};

    switch (action) {
      case 'pin':
        updates.isPinned = true;
        break;
      case 'unpin':
        updates.isPinned = false;
        break;
      case 'lock':
        updates.isLocked = true;
        break;
      case 'unlock':
        updates.isLocked = false;
        break;
      case 'close':
        updates.status = DiscussionStatus.CLOSED;
        break;
      case 'reopen':
        updates.status = DiscussionStatus.OPEN;
        break;
    }

    await this.discussionRepository.update(id, updates);

    return this.findOne(id, userId);
  }

  async markReplyAsAccepted(
    discussionId: string,
    replyId: string,
    userId: string,
  ): Promise<Discussion> {
    const discussion = await this.discussionRepository.findOne({
      where: { id: discussionId },
      relations: ['course'],
    });

    if (!discussion) {
      throw new NotFoundException('Discussion not found');
    }

    const reply = await this.replyRepository.findOne({
      where: { id: replyId, discussionId },
    });

    if (!reply) {
      throw new NotFoundException('Reply not found');
    }

    await this.checkCourseAccess(discussion.courseId, userId);

    // Only discussion author or instructor can mark replies as accepted
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const canAccept = discussion.authorId === userId || 
                     user?.role === UserRole.INSTRUCTOR || 
                     user?.id === discussion.course?.instructorId;

    if (!canAccept) {
      throw new ForbiddenException('You do not have permission to mark replies as accepted');
    }

    // Unmark previous accepted reply
    if (discussion.acceptedReplyId) {
      await this.replyRepository.update(discussion.acceptedReplyId, {
        isAccepted: false,
      });
    }

    // Mark new reply as accepted
    await this.replyRepository.update(replyId, { isAccepted: true });
    await this.discussionRepository.update(discussionId, {
      acceptedReplyId: replyId,
      status: DiscussionStatus.RESOLVED,
    });

    // Send notification
    await this.notificationsService.notifyDiscussionResolved(discussion, reply);

    return this.findOne(discussionId, userId);
  }

  private async checkCourseAccess(courseId: string, userId: string): Promise<void> {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['instructor'],
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Check if user is the instructor
    if (course.instructorId === userId) {
      return;
    }

    // Check if user is enrolled in the course
    const enrollment = await this.enrollmentRepository.findOne({
      where: { courseId, studentId: userId },
    });

    if (!enrollment) {
      throw new ForbiddenException('You do not have access to this course');
    }
  }

  private createDiscussionQueryBuilder(userId: string): SelectQueryBuilder<Discussion> {
    return this.discussionRepository
      .createQueryBuilder('discussion')
      .leftJoinAndSelect('discussion.author', 'author')
      .leftJoinAndSelect('discussion.course', 'course')
      .leftJoinAndSelect('discussion.lesson', 'lesson')
      .leftJoin('discussion_likes', 'likes', 'likes.targetId = discussion.id AND likes.userId = :userId AND likes.type = :likeType', {
        userId,
        likeType: LikeType.DISCUSSION,
      })
      .addSelect('CASE WHEN likes.id IS NOT NULL THEN true ELSE false END', 'isLikedByCurrentUser');
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<Discussion>,
    filterDto: DiscussionFilterDto,
    userId: string,
  ): void {
    if (filterDto.type) {
      queryBuilder.andWhere('discussion.type = :type', { type: filterDto.type });
    }

    if (filterDto.status) {
      queryBuilder.andWhere('discussion.status = :status', { status: filterDto.status });
    }

    if (filterDto.lessonId) {
      queryBuilder.andWhere('discussion.lessonId = :lessonId', { lessonId: filterDto.lessonId });
    }

    if (filterDto.authorId) {
      queryBuilder.andWhere('discussion.authorId = :authorId', { authorId: filterDto.authorId });
    }

    if (filterDto.search) {
      queryBuilder.andWhere(
        '(discussion.title ILIKE :search OR discussion.content ILIKE :search)',
        { search: `%${filterDto.search}%` },
      );
    }

    if (filterDto.tags && filterDto.tags.length > 0) {
      queryBuilder.andWhere('discussion.tags && :tags', { tags: filterDto.tags });
    }

    if (filterDto.isPinned !== undefined) {
      queryBuilder.andWhere('discussion.isPinned = :isPinned', { isPinned: filterDto.isPinned });
    }

    if (filterDto.hasAcceptedAnswer !== undefined) {
      if (filterDto.hasAcceptedAnswer) {
        queryBuilder.andWhere('discussion.acceptedReplyId IS NOT NULL');
      } else {
        queryBuilder.andWhere('discussion.acceptedReplyId IS NULL');
      }
    }

    if (filterDto.unanswered) {
      queryBuilder.andWhere('discussion.replyCount = 0');
    }

    if (filterDto.myDiscussions) {
      queryBuilder.andWhere('discussion.authorId = :userId', { userId });
    }
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<Discussion>,
    filterDto: DiscussionFilterDto,
  ): void {
    // Always sort pinned discussions first
    queryBuilder.addOrderBy('discussion.isPinned', 'DESC');

    switch (filterDto.sortBy) {
      case 'createdAt':
        queryBuilder.addOrderBy('discussion.createdAt', filterDto.sortOrder);
        break;
      case 'updatedAt':
        queryBuilder.addOrderBy('discussion.updatedAt', filterDto.sortOrder);
        break;
      case 'lastReplyAt':
        queryBuilder.addOrderBy('discussion.lastReplyAt', filterDto.sortOrder, 'NULLS LAST');
        break;
      case 'replyCount':
        queryBuilder.addOrderBy('discussion.replyCount', filterDto.sortOrder);
        break;
      case 'likeCount':
        queryBuilder.addOrderBy('discussion.likeCount', filterDto.sortOrder);
        break;
      case 'viewCount':
        queryBuilder.addOrderBy('discussion.viewCount', filterDto.sortOrder);
        break;
      default:
        queryBuilder.addOrderBy('discussion.lastReplyAt', 'DESC', 'NULLS LAST');
    }
  }

  private async addLikeInformation(discussions: Discussion[], userId: string): Promise<void> {
    if (discussions.length === 0) return;

    const discussionIds = discussions.map(d => d.id);
    const likes = await this.likeRepository.find({
      where: {
        targetId: In(discussionIds),
        userId,
        type: LikeType.DISCUSSION,
      },
    });

    const likedDiscussionIds = new Set(likes.map(like => like.targetId));

    discussions.forEach(discussion => {
      (discussion as any).isLikedByCurrentUser = likedDiscussionIds.has(discussion.id);
    });
  }

  private async getReplyNestingLevel(replyId: string): Promise<number> {
    let level = 0;
    let currentReplyId = replyId;

    while (currentReplyId) {
      const reply = await this.replyRepository.findOne({
        where: { id: currentReplyId },
        select: ['parentId'],
      });

      if (!reply?.parentId) {
        break;
      }

      level++;
      currentReplyId = reply.parentId;

      if (level > 10) { // Safety check to prevent infinite loops
        break;
      }
    }

    return level;
  }

  private async getLikeCount(targetId: string, type: LikeType): Promise<number> {
    return this.likeRepository.count({
      where: { targetId, type },
    });
  }
}