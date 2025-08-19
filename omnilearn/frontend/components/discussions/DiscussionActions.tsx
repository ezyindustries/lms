'use client';

import { useState } from 'react';
import { Discussion } from '../../types/discussion';
import { Button } from '../ui/Button';

interface DiscussionActionsProps {
  discussion: Discussion;
  canModerate: boolean;
  isAuthor: boolean;
  onModerate: (action: 'pin' | 'unpin' | 'lock' | 'unlock' | 'close' | 'reopen') => void;
}

export function DiscussionActions({
  discussion,
  canModerate,
  isAuthor,
  onModerate,
}: DiscussionActionsProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleModerate = async (action: 'pin' | 'unpin' | 'lock' | 'unlock' | 'close' | 'reopen') => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    try {
      await onModerate(action);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!canModerate && !isAuthor) {
    return null;
  }

  const actions = [];

  // Pin/Unpin actions
  if (canModerate) {
    if (discussion.isPinned) {
      actions.push({
        key: 'unpin',
        label: 'Unpin',
        icon: '📌',
        action: () => handleModerate('unpin'),
        variant: 'secondary' as const,
      });
    } else {
      actions.push({
        key: 'pin',
        label: 'Pin',
        icon: '📌',
        action: () => handleModerate('pin'),
        variant: 'secondary' as const,
      });
    }
  }

  // Lock/Unlock actions
  if (canModerate) {
    if (discussion.isLocked) {
      actions.push({
        key: 'unlock',
        label: 'Unlock',
        icon: '🔓',
        action: () => handleModerate('unlock'),
        variant: 'secondary' as const,
      });
    } else {
      actions.push({
        key: 'lock',
        label: 'Lock',
        icon: '🔒',
        action: () => handleModerate('lock'),
        variant: 'secondary' as const,
      });
    }
  }

  // Close/Reopen actions
  if (canModerate) {
    if (discussion.status === 'closed') {
      actions.push({
        key: 'reopen',
        label: 'Reopen',
        icon: '🔓',
        action: () => handleModerate('reopen'),
        variant: 'success' as const,
      });
    } else {
      actions.push({
        key: 'close',
        label: 'Close',
        icon: '🚫',
        action: () => handleModerate('close'),
        variant: 'danger' as const,
      });
    }
  }

  if (actions.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-900">Discussion Actions</h3>
        {canModerate && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            Moderator Tools
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button
            key={action.key}
            onClick={action.action}
            disabled={isProcessing}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              action.variant === 'danger'
                ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-200'
                : action.variant === 'success'
                ? 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <span className="mr-2">{action.icon}</span>
            {action.label}
          </Button>
        ))}
      </div>

      {/* Action descriptions */}
      <div className="mt-3 text-xs text-gray-500 space-y-1">
        {discussion.isPinned && (
          <p>📌 This discussion is pinned and will appear at the top of the list.</p>
        )}
        {discussion.isLocked && (
          <p>🔒 This discussion is locked. No new replies can be added.</p>
        )}
        {discussion.status === 'closed' && (
          <p>🚫 This discussion is closed and archived.</p>
        )}
        {discussion.status === 'resolved' && (
          <p>✅ This discussion has been marked as resolved.</p>
        )}
      </div>
    </div>
  );
}