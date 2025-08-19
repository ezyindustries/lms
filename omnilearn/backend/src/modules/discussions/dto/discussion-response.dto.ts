import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { DiscussionType, DiscussionStatus } from '../entities/discussion.entity';

export class AuthorDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  firstName: string;

  @ApiProperty()
  @Expose()
  lastName: string;

  @ApiProperty()
  @Expose()
  avatar?: string;

  @ApiProperty()
  @Expose()
  role: string;

  @ApiProperty()
  @Expose()
  @Transform(({ obj }) => `${obj.firstName} ${obj.lastName}`)
  fullName: string;
}

export class AttachmentResponseDto {
  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  url: string;

  @ApiProperty()
  @Expose()
  type: string;

  @ApiProperty()
  @Expose()
  size: number;
}

export class DiscussionReplyResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  content: string;

  @ApiProperty()
  @Expose()
  discussionId: string;

  @ApiProperty()
  @Expose()
  authorId: string;

  @ApiProperty({ type: AuthorDto })
  @Expose()
  @Type(() => AuthorDto)
  author: AuthorDto;

  @ApiProperty()
  @Expose()
  parentId?: string;

  @ApiProperty()
  @Expose()
  isAccepted: boolean;

  @ApiProperty()
  @Expose()
  isInstructorReply: boolean;

  @ApiProperty()
  @Expose()
  isAnonymous: boolean;

  @ApiProperty()
  @Expose()
  likeCount: number;

  @ApiProperty()
  @Expose()
  isLikedByCurrentUser?: boolean;

  @ApiProperty({ type: [AttachmentResponseDto] })
  @Expose()
  @Type(() => AttachmentResponseDto)
  attachments?: AttachmentResponseDto[];

  @ApiProperty()
  @Expose()
  isEdited: boolean;

  @ApiProperty()
  @Expose()
  editedAt?: Date;

  @ApiProperty()
  @Expose()
  isDeleted: boolean;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;

  @ApiProperty({ type: [DiscussionReplyResponseDto] })
  @Expose()
  @Type(() => DiscussionReplyResponseDto)
  children?: DiscussionReplyResponseDto[];
}

export class DiscussionResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  title: string;

  @ApiProperty()
  @Expose()
  content: string;

  @ApiProperty()
  @Expose()
  authorId: string;

  @ApiProperty({ type: AuthorDto })
  @Expose()
  @Type(() => AuthorDto)
  author: AuthorDto;

  @ApiProperty()
  @Expose()
  courseId: string;

  @ApiProperty()
  @Expose()
  lessonId?: string;

  @ApiProperty({ enum: DiscussionType })
  @Expose()
  type: DiscussionType;

  @ApiProperty({ enum: DiscussionStatus })
  @Expose()
  status: DiscussionStatus;

  @ApiProperty()
  @Expose()
  isPinned: boolean;

  @ApiProperty()
  @Expose()
  isLocked: boolean;

  @ApiProperty()
  @Expose()
  isAnonymous: boolean;

  @ApiProperty()
  @Expose()
  viewCount: number;

  @ApiProperty()
  @Expose()
  replyCount: number;

  @ApiProperty()
  @Expose()
  likeCount: number;

  @ApiProperty()
  @Expose()
  isLikedByCurrentUser?: boolean;

  @ApiProperty()
  @Expose()
  tags?: string[];

  @ApiProperty({ type: [AttachmentResponseDto] })
  @Expose()
  @Type(() => AttachmentResponseDto)
  attachments?: AttachmentResponseDto[];

  @ApiProperty()
  @Expose()
  acceptedReplyId?: string;

  @ApiProperty()
  @Expose()
  lastReplyAt?: Date;

  @ApiProperty()
  @Expose()
  lastReplyById?: string;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;

  @ApiProperty()
  @Expose()
  editedAt?: Date;

  @ApiProperty({ type: [DiscussionReplyResponseDto] })
  @Expose()
  @Type(() => DiscussionReplyResponseDto)
  replies?: DiscussionReplyResponseDto[];

  @ApiProperty()
  @Expose()
  isSubscribed?: boolean;
}