'use client';

import { useState } from 'react';
import { DiscussionReply } from '../../types/discussion';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '../ui/Button';
import { ReplyComposer } from './ReplyComposer';

interface ReplyListProps {
  replies: DiscussionReply[];
  currentUserId: string;
  discussionAuthorId: string;
  onLike: (replyId: string) => void;
  onAccept?: (replyId: string) => void;
  acceptedReplyId?: string;
  level?: number;
}

export function ReplyList({
  replies,
  currentUserId,
  discussionAuthorId,
  onLike,
  onAccept,
  acceptedReplyId,
  level = 0,
}: ReplyListProps) {
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const toggleExpanded = (replyId: string) => {
    const newExpanded = new Set(expandedReplies);
    if (newExpanded.has(replyId)) {
      newExpanded.delete(replyId);
    } else {
      newExpanded.add(replyId);
    }
    setExpandedReplies(newExpanded);
  };

  const handleReplyCreated = () => {
    setReplyingTo(null);
    // Refresh the discussion to show the new reply
    window.location.reload();
  };

  // Sort replies: accepted first, then by creation date
  const sortedReplies = [...replies].sort((a, b) => {
    if (a.isAccepted && !b.isAccepted) return -1;
    if (!a.isAccepted && b.isAccepted) return 1;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  const maxLevel = 3; // Maximum nesting level

  return (
    <div className="space-y-4">
      {sortedReplies.map((reply) => (
        <div key={reply.id} className={`${level > 0 ? 'ml-8' : ''}`}>
          <div className={`bg-white border rounded-lg p-4 ${
            reply.isAccepted ? 'border-green-200 bg-green-50' : 'border-gray-200'
          }`}>
            {/* Reply Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                {reply.author.avatar ? (
                  <img
                    src={reply.author.avatar}
                    alt={reply.author.fullName}
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                    <span className="text-xs font-medium text-gray-600">
                      {reply.author.firstName[0]}{reply.author.lastName[0]}
                    </span>
                  </div>
                )}
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">
                      {reply.isAnonymous ? 'Anonymous' : reply.author.fullName}
                    </span>
                    {reply.author.role === 'instructor' && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Instructor
                      </span>
                    )}
                    {reply.isInstructorReply && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Staff
                      </span>
                    )}
                    {reply.isAccepted && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ✅ Accepted Answer
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                    {reply.isEdited && reply.editedAt && (
                      <span className="ml-2">
                        • Edited {formatDistanceToNow(new Date(reply.editedAt), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Accept Button */}
              {onAccept && !reply.isAccepted && acceptedReplyId !== reply.id && (
                <Button
                  onClick={() => onAccept(reply.id)}
                  className="px-3 py-1 text-sm bg-green-100 text-green-700 hover:bg-green-200 rounded"
                  variant="ghost"
                >
                  ✓ Accept
                </Button>
              )}
            </div>

            {/* Reply Content */}
            <div className="prose max-w-none mb-3">
              <div
                className="text-gray-900"
                dangerouslySetInnerHTML={{
                  __html: reply.content.replace(/\n/g, '<br>')
                }}
              />
            </div>

            {/* Attachments */}
            {reply.attachments && reply.attachments.length > 0 && (
              <div className="mb-3">
                <div className="space-y-2">
                  {reply.attachments.map((attachment, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-3 p-2 border border-gray-200 rounded hover:bg-gray-50"
                    >
                      <div className="flex-shrink-0">
                        {attachment.type.startsWith('image/') ? (
                          <span className="text-green-600">🖼️</span>
                        ) : (
                          <span className="text-blue-600">📄</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {attachment.name}
                        </p>
                      </div>
                      <a
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Download
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reply Actions */}
            <div className="flex items-center space-x-4 pt-2 border-t border-gray-100">
              {/* Like Button */}
              <button
                onClick={() => onLike(reply.id)}
                className={`flex items-center space-x-1 px-2 py-1 rounded font-medium text-sm transition-colors ${
                  reply.isLikedByCurrentUser
                    ? 'bg-red-50 text-red-600 hover:bg-red-100'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span>{reply.isLikedByCurrentUser ? '❤️' : '🤍'}</span>
                <span>{reply.likeCount}</span>
              </button>

              {/* Reply Button */}
              {level < maxLevel && (
                <button
                  onClick={() => setReplyingTo(replyingTo === reply.id ? null : reply.id)}
                  className="flex items-center space-x-1 px-2 py-1 rounded font-medium text-sm text-gray-600 hover:bg-gray-100"
                >
                  <span>💬</span>
                  <span>Reply</span>
                </button>
              )}

              {/* Show/Hide Children */}
              {reply.children && reply.children.length > 0 && (
                <button
                  onClick={() => toggleExpanded(reply.id)}
                  className="flex items-center space-x-1 px-2 py-1 rounded font-medium text-sm text-gray-600 hover:bg-gray-100"
                >
                  <span>{expandedReplies.has(reply.id) ? '⬇️' : '➡️'}</span>
                  <span>
                    {expandedReplies.has(reply.id) ? 'Hide' : 'Show'} {reply.children.length} repl{reply.children.length !== 1 ? 'ies' : 'y'}
                  </span>
                </button>
              )}
            </div>

            {/* Reply Composer */}
            {replyingTo === reply.id && (
              <div className="mt-4 p-3 bg-gray-50 rounded">
                <ReplyComposer
                  discussionId={reply.discussionId}
                  parentId={reply.id}
                  onReplyCreated={handleReplyCreated}
                  placeholder={`Reply to ${reply.isAnonymous ? 'Anonymous' : reply.author.fullName}...`}
                />
              </div>
            )}
          </div>

          {/* Nested Replies */}
          {reply.children && reply.children.length > 0 && expandedReplies.has(reply.id) && (
            <div className="mt-4">
              <ReplyList
                replies={reply.children}
                currentUserId={currentUserId}
                discussionAuthorId={discussionAuthorId}
                onLike={onLike}
                onAccept={onAccept}
                acceptedReplyId={acceptedReplyId}
                level={level + 1}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}