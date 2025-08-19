export enum DiscussionType {
  QUESTION = 'question',
  DISCUSSION = 'discussion',
  ANNOUNCEMENT = 'announcement',
  RESOURCE = 'resource',
}

export enum DiscussionStatus {
  OPEN = 'open',
  CLOSED = 'closed',
  RESOLVED = 'resolved',
  PINNED = 'pinned',
}

export interface Author {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatar?: string;
  role: string;
}

export interface Attachment {
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface DiscussionReply {
  id: string;
  content: string;
  discussionId: string;
  authorId: string;
  author: Author;
  parentId?: string;
  isAccepted: boolean;
  isInstructorReply: boolean;
  isAnonymous: boolean;
  likeCount: number;
  isLikedByCurrentUser?: boolean;
  attachments?: Attachment[];
  isEdited: boolean;
  editedAt?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  children?: DiscussionReply[];
}

export interface Discussion {
  id: string;
  title: string;
  content: string;
  authorId: string;
  author: Author;
  courseId: string;
  lessonId?: string;
  type: DiscussionType;
  status: DiscussionStatus;
  isPinned: boolean;
  isLocked: boolean;
  isAnonymous: boolean;
  viewCount: number;
  replyCount: number;
  likeCount: number;
  isLikedByCurrentUser?: boolean;
  tags?: string[];
  attachments?: Attachment[];
  acceptedReplyId?: string;
  lastReplyAt?: string;
  lastReplyById?: string;
  createdAt: string;
  updatedAt: string;
  editedAt?: string;
  replies?: DiscussionReply[];
  isSubscribed?: boolean;
}

export interface CreateDiscussionData {
  title: string;
  content: string;
  type?: DiscussionType;
  lessonId?: string;
  isAnonymous?: boolean;
  tags?: string[];
  attachments?: Attachment[];
}

export interface CreateReplyData {
  content: string;
  parentId?: string;
  isAnonymous?: boolean;
  attachments?: Attachment[];
}

export interface DiscussionFilters {
  page?: number;
  limit?: number;
  type?: DiscussionType;
  status?: DiscussionStatus;
  lessonId?: string;
  authorId?: string;
  search?: string;
  tags?: string[];
  isPinned?: boolean;
  hasAcceptedAnswer?: boolean;
  unanswered?: boolean;
  myDiscussions?: boolean;
  sortBy?: 'createdAt' | 'updatedAt' | 'lastReplyAt' | 'replyCount' | 'likeCount' | 'viewCount';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedDiscussions {
  data: Discussion[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}