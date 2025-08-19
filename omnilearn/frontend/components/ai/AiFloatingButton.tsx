'use client';

import React, { useState } from 'react';
import { MessageSquare, X, Bot } from 'lucide-react';
import { AiChatInterface } from './AiChatInterface';

interface AiFloatingButtonProps {
  courseId?: string;
  className?: string;
}

export const AiFloatingButton: React.FC<AiFloatingButtonProps> = ({
  courseId,
  className = '',
}) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);

  const handleToggleChat = () => {
    setIsChatOpen(!isChatOpen);
    if (!isChatOpen) {
      setHasNewMessage(false);
    }
  };

  return (
    <>
      <div className={`fixed bottom-6 right-6 z-40 ${className}`}>
        <button
          onClick={handleToggleChat}
          className="relative bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-300"
          aria-label="Open AI Assistant"
        >
          {isChatOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Bot className="w-6 h-6" />
          )}
          
          {hasNewMessage && !isChatOpen && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          )}
        </button>
        
        {!isChatOpen && (
          <div className="absolute bottom-16 right-0 bg-white rounded-lg shadow-lg p-3 max-w-xs opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <p className="text-sm text-gray-700">
              <Bot className="w-4 h-4 inline mr-1" />
              Need help? Ask your AI assistant!
            </p>
          </div>
        )}
      </div>

      <AiChatInterface
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        courseId={courseId}
      />
    </>
  );
};