'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { discussionService } from '../../../../../services/discussion.service';
import { Discussion, DiscussionReply } from '../../../../../types/discussion';
import { DiscussionView } from '../../../../../components/discussions/DiscussionView';
import { ReplyList } from '../../../../../components/discussions/ReplyList';
import { ReplyComposer } from '../../../../../components/discussions/ReplyComposer';
import { DiscussionActions } from '../../../../../components/discussions/DiscussionActions';
import { Button } from '../../../../../components/ui/Button';
import { useAuth } from '../../../../../hooks/useAuth';

export default function DiscussionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const courseId = params.courseId as string;
  const discussionId = params.discussionId as string;

  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    loadDiscussion();
  }, [discussionId]);

  const loadDiscussion = async () => {
    try {
      setLoading(true);
      const data = await discussionService.getDiscussion(discussionId);
      setDiscussion(data);
      setIsSubscribed(data.isSubscribed || false);
    } catch (err) {
      setError('Failed to load discussion');
      console.error('Error loading discussion:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReplyCreated = (newReply: DiscussionReply) => {
    if (discussion) {
      setDiscussion({
        ...discussion,
        replies: [...(discussion.replies || []), newReply],
        replyCount: discussion.replyCount + 1,
      });
    }
  };

  const handleLikeToggle = async () => {
    if (!discussion) return;

    try {
      const result = await discussionService.toggleDiscussionLike(discussion.id);
      setDiscussion({
        ...discussion,
        isLikedByCurrentUser: result.isLiked,
        likeCount: result.likeCount,
      });
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const handleSubscriptionToggle = async () => {
    if (!discussion) return;

    try {
      if (isSubscribed) {
        await discussionService.unsubscribe(discussion.id);
        setIsSubscribed(false);
      } else {
        await discussionService.subscribe(discussion.id);
        setIsSubscribed(true);
      }
    } catch (err) {
      console.error('Error toggling subscription:', err);
    }
  };

  const handleReplyLike = async (replyId: string) => {
    if (!discussion) return;

    try {
      const result = await discussionService.toggleReplyLike(replyId);
      
      const updateReplyLike = (replies: DiscussionReply[]): DiscussionReply[] => {
        return replies.map(reply => {
          if (reply.id === replyId) {
            return {
              ...reply,
              isLikedByCurrentUser: result.isLiked,
              likeCount: result.likeCount,
            };
          }
          if (reply.children) {
            return {
              ...reply,
              children: updateReplyLike(reply.children),
            };
          }
          return reply;
        });
      };

      setDiscussion({
        ...discussion,
        replies: updateReplyLike(discussion.replies || []),
      });
    } catch (err) {
      console.error('Error toggling reply like:', err);
    }
  };

  const handleReplyAccept = async (replyId: string) => {
    if (!discussion) return;

    try {
      const updatedDiscussion = await discussionService.markReplyAsAccepted(discussion.id, replyId);
      setDiscussion(updatedDiscussion);
    } catch (err) {
      console.error('Error accepting reply:', err);
    }
  };

  const handleModeration = async (action: 'pin' | 'unpin' | 'lock' | 'unlock' | 'close' | 'reopen') => {
    if (!discussion) return;

    try {
      const updatedDiscussion = await discussionService.moderate(discussion.id, action);
      setDiscussion(updatedDiscussion);
    } catch (err) {
      console.error('Error moderating discussion:', err);
    }
  };

  const handleBackToDiscussions = () => {
    router.push(`/courses/${courseId}/discussions`);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Please log in to view this discussion.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !discussion) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || 'Discussion not found'}</p>
        <Button
          onClick={handleBackToDiscussions}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Back to Discussions
        </Button>
      </div>
    );
  }

  const canModerate = user.role === 'instructor' || user.role === 'admin' || user.role === 'moderator';
  const isAuthor = discussion.authorId === user.id;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Navigation */}
      <div className="mb-6">
        <Button
          onClick={handleBackToDiscussions}
          className="text-blue-600 hover:text-blue-800 font-medium"
          variant="ghost"
        >
          ← Back to Discussions
        </Button>
      </div>

      {/* Discussion */}
      <div className="space-y-6">
        <DiscussionView
          discussion={discussion}
          currentUserId={user.id}
          onLike={handleLikeToggle}
          isSubscribed={isSubscribed}
          onSubscriptionToggle={handleSubscriptionToggle}
        />

        {/* Actions */}
        {(canModerate || isAuthor) && (
          <DiscussionActions
            discussion={discussion}
            canModerate={canModerate}
            isAuthor={isAuthor}
            onModerate={handleModeration}
          />
        )}

        {/* Replies */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold mb-4">
            Replies ({discussion.replyCount})
          </h3>
          
          {discussion.replies && discussion.replies.length > 0 ? (
            <ReplyList
              replies={discussion.replies}
              currentUserId={user.id}
              discussionAuthorId={discussion.authorId}
              onLike={handleReplyLike}
              onAccept={canModerate || isAuthor ? handleReplyAccept : undefined}
              acceptedReplyId={discussion.acceptedReplyId}
            />
          ) : (
            <p className="text-gray-500 text-center py-8">
              No replies yet. Be the first to reply!
            </p>
          )}
        </div>

        {/* Reply Composer */}
        {!discussion.isLocked && (
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Add Reply</h3>
            <ReplyComposer
              discussionId={discussion.id}
              onReplyCreated={handleReplyCreated}
            />
          </div>
        )}

        {discussion.isLocked && (
          <div className="border-t pt-6">
            <p className="text-center text-gray-500 py-4">
              This discussion is locked. No new replies can be added.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}