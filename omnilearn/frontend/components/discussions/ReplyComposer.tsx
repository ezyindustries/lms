'use client';

import { useState } from 'react';
import { discussionService } from '../../services/discussion.service';
import { CreateReplyData, DiscussionReply } from '../../types/discussion';
import { Button } from '../ui/Button';

interface ReplyComposerProps {
  discussionId: string;
  parentId?: string;
  onReplyCreated: (reply: DiscussionReply) => void;
  placeholder?: string;
}

export function ReplyComposer({
  discussionId,
  parentId,
  onReplyCreated,
  placeholder = 'Write your reply...',
}: ReplyComposerProps) {
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      setError('Please enter a reply');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const replyData: CreateReplyData = {
        content: content.trim(),
        parentId,
        isAnonymous,
      };

      const newReply = await discussionService.createReply(discussionId, replyData);
      setContent('');
      setIsAnonymous(false);
      onReplyCreated(newReply);
    } catch (err) {
      setError('Failed to submit reply. Please try again.');
      console.error('Error creating reply:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const formatContent = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 rounded">$1</code>')
      .replace(/\n/g, '<br>');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Content Input */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            {parentId ? 'Reply' : 'Your Reply'}
          </label>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {showPreview ? 'Edit' : 'Preview'}
            </button>
          </div>
        </div>

        {showPreview ? (
          <div className="min-h-[120px] p-3 border border-gray-300 rounded-lg bg-gray-50">
            <div className="prose max-w-none">
              {content ? (
                <div dangerouslySetInnerHTML={{ __html: formatContent(content) }} />
              ) : (
                <p className="text-gray-500 italic">Nothing to preview</p>
              )}
            </div>
          </div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
            disabled={isSubmitting}
          />
        )}

        <div className="mt-2 text-xs text-gray-500">
          <p>
            Tip: Use **bold**, *italic*, `code`. Press Ctrl+Enter to submit.
          </p>
        </div>
      </div>

      {error && (
        <div className="text-red-600 text-sm">{error}</div>
      )}

      {/* Options */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              disabled={isSubmitting}
            />
            <span className="ml-2 text-sm text-gray-700">Post anonymously</span>
          </label>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            type="button"
            onClick={() => {
              setContent('');
              setIsAnonymous(false);
              setError(null);
            }}
            variant="ghost"
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!content.trim() || isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Posting...
              </>
            ) : (
              'Post Reply'
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}