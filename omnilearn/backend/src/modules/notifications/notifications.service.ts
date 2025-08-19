import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './entities/notification.entity';
import { User } from '../users/entities/user.entity';
import { DiscussionSubscription } from '../discussions/entities/discussion-subscription.entity';
import { Discussion } from '../discussions/entities/discussion.entity';
import { DiscussionReply } from '../discussions/entities/discussion-reply.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(DiscussionSubscription)
    private subscriptionRepository: Repository<DiscussionSubscription>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async notifyDiscussionReply(
    discussion: Discussion,
    reply: DiscussionReply,
    authorId: string,
  ): Promise<void> {
    // Get all subscribers except the reply author
    const subscriptions = await this.subscriptionRepository.find({
      where: { discussionId: discussion.id },
      relations: ['user'],
    });

    const notifications = subscriptions
      .filter(sub => sub.userId !== authorId && sub.inAppNotifications)
      .map(subscription =>
        this.notificationRepository.create({
          userId: subscription.userId,
          type: NotificationType.DISCUSSION_REPLY,
          title: `New reply in "${discussion.title}"`,
          message: `${reply.author?.firstName} replied to a discussion you're subscribed to`,
          metadata: {
            discussionId: discussion.id,
            replyId: reply.id,
            courseId: discussion.courseId,
          },
        }),
      );

    if (notifications.length > 0) {
      await this.notificationRepository.save(notifications);
    }

    // Send email notifications for subscribers who opted in
    await this.sendEmailNotifications(subscriptions, discussion, reply, authorId);
  }

  async notifyMention(
    mentionedUserId: string,
    discussion: Discussion,
    reply: DiscussionReply,
    authorId: string,
  ): Promise<void> {
    if (mentionedUserId === authorId) return; // Don't notify self

    const notification = this.notificationRepository.create({
      userId: mentionedUserId,
      type: NotificationType.DISCUSSION_MENTION,
      title: `You were mentioned in "${discussion.title}"`,
      message: `${reply.author?.firstName} mentioned you in a discussion`,
      metadata: {
        discussionId: discussion.id,
        replyId: reply.id,
        courseId: discussion.courseId,
      },
    });

    await this.notificationRepository.save(notification);
  }

  async notifyDiscussionLike(
    discussion: Discussion,
    likerId: string,
  ): Promise<void> {
    if (discussion.authorId === likerId) return; // Don't notify self

    const liker = await this.userRepository.findOne({
      where: { id: likerId },
      select: ['firstName', 'lastName'],
    });

    const notification = this.notificationRepository.create({
      userId: discussion.authorId,
      type: NotificationType.DISCUSSION_LIKED,
      title: 'Someone liked your discussion',
      message: `${liker?.firstName} liked your discussion "${discussion.title}"`,
      metadata: {
        discussionId: discussion.id,
        courseId: discussion.courseId,
        likerId,
      },
    });

    await this.notificationRepository.save(notification);
  }

  async notifyReplyLike(
    reply: DiscussionReply,
    likerId: string,
  ): Promise<void> {
    if (reply.authorId === likerId) return; // Don't notify self

    const liker = await this.userRepository.findOne({
      where: { id: likerId },
      select: ['firstName', 'lastName'],
    });

    const notification = this.notificationRepository.create({
      userId: reply.authorId,
      type: NotificationType.DISCUSSION_LIKED, // Using existing enum value
      title: 'Someone liked your reply',
      message: `${liker?.firstName} liked your reply`,
      metadata: {
        discussionId: reply.discussionId,
        replyId: reply.id,
        likerId,
      },
    });

    await this.notificationRepository.save(notification);
  }

  async notifyDiscussionResolved(
    discussion: Discussion,
    acceptedReply: DiscussionReply,
  ): Promise<void> {
    // Notify the reply author that their answer was accepted
    if (acceptedReply.authorId !== discussion.authorId) {
      const notification = this.notificationRepository.create({
        userId: acceptedReply.authorId,
        type: NotificationType.ACHIEVEMENT_UNLOCKED, // Using existing enum value
        title: 'Your answer was accepted!',
        message: `Your reply to "${discussion.title}" was marked as the accepted answer`,
        metadata: {
          discussionId: discussion.id,
          replyId: acceptedReply.id,
          courseId: discussion.courseId,
        },
      });

      await this.notificationRepository.save(notification);
    }
  }

  async getUserNotifications(
    userId: string,
    page: number = 1,
    limit: number = 20,
    unreadOnly: boolean = false,
  ): Promise<{ notifications: Notification[]; total: number; unreadCount: number }> {
    const queryBuilder = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId })
      .orderBy('notification.createdAt', 'DESC');

    if (unreadOnly) {
      queryBuilder.andWhere('notification.isRead = false');
    }

    const [notifications, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const unreadCount = await this.notificationRepository.count({
      where: { userId, isRead: false },
    });

    return { notifications, total, unreadCount };
  }

  async markAsRead(notificationId: string, userId: string): Promise<void> {
    await this.notificationRepository.update(
      { id: notificationId, userId },
      { isRead: true, readAt: new Date() },
    );
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );
  }

  private async sendEmailNotifications(
    subscriptions: DiscussionSubscription[],
    discussion: Discussion,
    reply: DiscussionReply,
    authorId: string,
  ): Promise<void> {
    // Filter for email notifications
    const emailSubscriptions = subscriptions.filter(
      sub => sub.userId !== authorId && sub.emailNotifications && sub.user.emailNotifications,
    );

    if (emailSubscriptions.length === 0) return;

    // TODO: Implement email sending logic
    // This would typically use a service like SendGrid, AWS SES, or similar
    // For now, we'll just log the emails that would be sent
    console.log(`Would send ${emailSubscriptions.length} email notifications for discussion ${discussion.id}`);
    
    // Example implementation:
    // for (const subscription of emailSubscriptions) {
    //   await this.emailService.sendDiscussionReplyNotification({
    //     to: subscription.user.email,
    //     discussionTitle: discussion.title,
    //     replyAuthor: reply.author?.firstName,
    //     discussionUrl: `${process.env.FRONTEND_URL}/courses/${discussion.courseId}/discussions/${discussion.id}`,
    //   });
    // }
  }

  // Extract mentions from content (simplified implementation)
  extractMentions(content: string): string[] {
    const mentionRegex = /@(\w+)/g;
    const mentions = [];
    let match;

    while ((match = mentionRegex.exec(content)) !== null) {
      mentions.push(match[1]);
    }

    return mentions;
  }

  // Find user IDs by usernames
  async findUsersByMentions(mentions: string[]): Promise<User[]> {
    if (mentions.length === 0) return [];

    return this.userRepository
      .createQueryBuilder('user')
      .where('LOWER(user.firstName) IN (:...mentions) OR LOWER(user.lastName) IN (:...mentions)', {
        mentions: mentions.map(m => m.toLowerCase()),
      })
      .getMany();
  }
}