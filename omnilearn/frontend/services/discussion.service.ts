import { api } from './api';
import {
  Discussion,
  CreateDiscussionData,
  CreateReplyData,
  DiscussionFilters,
  PaginatedDiscussions,
  DiscussionReply,
} from '../types/discussion';

export const discussionService = {
  // Get discussions for a course
  async getDiscussions(courseId: string, filters: DiscussionFilters = {}): Promise<PaginatedDiscussions> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(item => params.append(key, item.toString()));
        } else {
          params.append(key, value.toString());
        }
      }
    });

    const response = await api.get(`/courses/${courseId}/discussions?${params.toString()}`);
    return response.data;
  },

  // Get a single discussion
  async getDiscussion(discussionId: string): Promise<Discussion> {
    const response = await api.get(`/discussions/${discussionId}`);
    return response.data;
  },

  // Create a new discussion
  async createDiscussion(courseId: string, data: CreateDiscussionData): Promise<Discussion> {
    const response = await api.post(`/courses/${courseId}/discussions`, data);
    return response.data;
  },

  // Update a discussion
  async updateDiscussion(discussionId: string, data: Partial<CreateDiscussionData>): Promise<Discussion> {
    const response = await api.patch(`/discussions/${discussionId}`, data);
    return response.data;
  },

  // Delete a discussion
  async deleteDiscussion(discussionId: string): Promise<void> {
    await api.delete(`/discussions/${discussionId}`);
  },

  // Create a reply
  async createReply(discussionId: string, data: CreateReplyData): Promise<DiscussionReply> {
    const response = await api.post(`/discussions/${discussionId}/replies`, data);
    return response.data;
  },

  // Update a reply
  async updateReply(replyId: string, data: Partial<CreateReplyData>): Promise<DiscussionReply> {
    const response = await api.patch(`/discussions/replies/${replyId}`, data);
    return response.data;
  },

  // Delete a reply
  async deleteReply(replyId: string): Promise<void> {
    await api.delete(`/discussions/replies/${replyId}`);
  },

  // Like/unlike a discussion
  async toggleDiscussionLike(discussionId: string): Promise<{ isLiked: boolean; likeCount: number }> {
    const response = await api.post(`/discussions/${discussionId}/like`);
    return response.data;
  },

  // Like/unlike a reply
  async toggleReplyLike(replyId: string): Promise<{ isLiked: boolean; likeCount: number }> {
    const response = await api.post(`/discussions/replies/${replyId}/like`);
    return response.data;
  },

  // Subscribe to discussion notifications
  async subscribe(discussionId: string): Promise<void> {
    await api.post(`/discussions/${discussionId}/subscribe`);
  },

  // Unsubscribe from discussion notifications
  async unsubscribe(discussionId: string): Promise<void> {
    await api.delete(`/discussions/${discussionId}/subscribe`);
  },

  // Get discussion subscribers
  async getSubscribers(discussionId: string): Promise<any[]> {
    const response = await api.get(`/discussions/${discussionId}/subscribers`);
    return response.data;
  },

  // Moderate discussion
  async moderate(
    discussionId: string,
    action: 'pin' | 'unpin' | 'lock' | 'unlock' | 'close' | 'reopen'
  ): Promise<Discussion> {
    const response = await api.post(`/discussions/${discussionId}/moderate/${action}`);
    return response.data;
  },

  // Mark reply as accepted
  async markReplyAsAccepted(discussionId: string, replyId: string): Promise<Discussion> {
    const response = await api.post(`/discussions/${discussionId}/replies/${replyId}/accept`);
    return response.data;
  },

  // Search discussions
  async searchDiscussions(courseId: string, query: string, filters: Partial<DiscussionFilters> = {}): Promise<PaginatedDiscussions> {
    return this.getDiscussions(courseId, {
      ...filters,
      search: query,
    });
  },
};