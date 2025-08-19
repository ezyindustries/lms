'use client';

import { useState } from 'react';
import { Discussion, DiscussionType, DiscussionStatus } from '../../types/discussion';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '../ui/Button';

interface DiscussionViewProps {
  discussion: Discussion;
  currentUserId: string;
  onLike: () => void;
  isSubscribed: boolean;
  onSubscriptionToggle: () => void;
}

export function DiscussionView({
  discussion,
  currentUserId,
  onLike,
  isSubscribed,
  onSubscriptionToggle,
}: DiscussionViewProps) {
  const [isLiking, setIsLiking] = useState(false);
  const [isTogglingSub, setIsTogglingSub] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      await onLike();
    } finally {
      setIsLiking(false);
    }
  };

  const handleSubscriptionToggle = async () => {
    if (isTogglingSub) return;
    setIsTogglingSub(true);
    try {
      await onSubscriptionToggle();
    } finally {
      setIsTogglingSub(false);
    }
  };

  const getTypeIcon = (type: DiscussionType) => {
    switch (type) {
      case DiscussionType.QUESTION:
        return '❓';
      case DiscussionType.ANNOUNCEMENT:
        return '📢';
      case DiscussionType.RESOURCE:
        return '📎';
      default:
        return '💬';
    }
  };

  const getStatusBadge = (status: DiscussionStatus, isPinned: boolean, isLocked: boolean) => {
    const badges = [];
    
    if (isPinned) {
      badges.push(
        <span key="pinned" className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          📌 Pinned
        </span>
      );
    }
    
    if (isLocked) {
      badges.push(
        <span key="locked" className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
          🔒 Locked
        </span>
      );
    }

    if (status === DiscussionStatus.RESOLVED) {
      badges.push(
        <span key="resolved" className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          ✅ Resolved
        </span>
      );
    }

    if (status === DiscussionStatus.CLOSED) {
      badges.push(
        <span key="closed" className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          Closed
        </span>
      );
    }

    return badges;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{getTypeIcon(discussion.type)}</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{discussion.title}</h1>
            <div className="flex items-center space-x-2 mt-1">
              {getStatusBadge(discussion.status, discussion.isPinned, discussion.isLocked)}
            </div>
          </div>
        </div>

        {/* Subscription Button */}
        <Button
          onClick={handleSubscriptionToggle}
          disabled={isTogglingSub}
          className={`px-4 py-2 rounded-lg font-medium ${
            isSubscribed
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
          }`}
          variant="ghost"
        >
          {isTogglingSub ? (
            'Loading...'
          ) : isSubscribed ? (
            <>
              <span className="mr-2">🔔</span>
              Subscribed
            </>
          ) : (
            <>
              <span className="mr-2">🔕</span>
              Subscribe
            </>
          )}
        </Button>
      </div>

      {/* Author Info */}
      <div className="flex items-center space-x-3 mb-4">
        {discussion.author.avatar ? (
          <img
            src={discussion.author.avatar}
            alt={discussion.author.fullName}
            className="w-10 h-10 rounded-full"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
            <span className="text-sm font-medium text-gray-600">
              {discussion.author.firstName[0]}{discussion.author.lastName[0]}
            </span>
          </div>
        )}
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-medium text-gray-900">
              {discussion.isAnonymous ? 'Anonymous' : discussion.author.fullName}
            </span>
            {discussion.author.role === 'instructor' && (
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Instructor
              </span>
            )}
          </div>
          <div className="text-sm text-gray-500">
            Posted {formatDistanceToNow(new Date(discussion.createdAt), { addSuffix: true })}
            {discussion.editedAt && (
              <span className="ml-2">
                • Edited {formatDistanceToNow(new Date(discussion.editedAt), { addSuffix: true })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="prose max-w-none mb-6">
        <div
          className="text-gray-900"
          dangerouslySetInnerHTML={{
            __html: discussion.content.replace(/\n/g, '<br>')
          }}
        />
      </div>

      {/* Tags */}
      {discussion.tags && discussion.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {discussion.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Attachments */}
      {discussion.attachments && discussion.attachments.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Attachments</h4>
          <div className="space-y-2">
            {discussion.attachments.map((attachment, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex-shrink-0">
                  {attachment.type.startsWith('image/') ? (
                    <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                      <span className="text-green-600 text-sm">🖼️</span>
                    </div>
                  ) : (
                    <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                      <span className="text-blue-600 text-sm">📄</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {attachment.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {(attachment.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <a
                  href={attachment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Download
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex items-center space-x-6">
          {/* Like Button */}
          <button
            onClick={handleLike}
            disabled={isLiking}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-colors ${
              discussion.isLikedByCurrentUser
                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="text-lg">
              {discussion.isLikedByCurrentUser ? '❤️' : '🤍'}
            </span>
            <span>{discussion.likeCount}</span>
            <span>Like{discussion.likeCount !== 1 ? 's' : ''}</span>
          </button>

          {/* Reply Count */}
          <div className="flex items-center space-x-2 text-gray-600">
            <span className="text-lg">💬</span>
            <span>{discussion.replyCount} Repl{discussion.replyCount !== 1 ? 'ies' : 'y'}</span>
          </div>

          {/* View Count */}
          <div className="flex items-center space-x-2 text-gray-600">
            <span className="text-lg">👁️</span>
            <span>{discussion.viewCount} View{discussion.viewCount !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Last Activity */}
        {discussion.lastReplyAt && (
          <div className="text-sm text-gray-500">
            Last activity {formatDistanceToNow(new Date(discussion.lastReplyAt), { addSuffix: true })}
          </div>
        )}
      </div>
    </div>
  );
}