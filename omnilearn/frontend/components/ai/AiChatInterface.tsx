'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, User, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import TextareaAutosize from 'react-textarea-autosize';
import { aiService } from '../../services/ai.service';
import { AiMessage, AiConversation, AskAiRequest, MessageFeedback } from '../../types/ai';
import { useAuth } from '../../hooks/useAuth';

interface AiChatInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
  courseId?: string;
  initialMessage?: string;
  conversationId?: string;
}

export const AiChatInterface: React.FC<AiChatInterfaceProps> = ({
  isOpen,
  onClose,
  courseId,
  initialMessage,
  conversationId: initialConversationId,
}) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [inputMessage, setInputMessage] = useState(initialMessage || '');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(initialConversationId);
  const [conversationTitle, setConversationTitle] = useState('New Conversation');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (initialMessage && isOpen) {
      handleSendMessage();
    }
  }, [initialMessage, isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !user) return;

    const userMessage: AiMessage = {
      id: Date.now().toString(),
      content: inputMessage,
      role: 'user',
      type: 'text',
      createdAt: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const request: AskAiRequest = {
        message: inputMessage,
        conversationId,
        courseId,
        type: 'text',
        includeCourseContext: true,
      };

      const response = await aiService.askAi(request);

      const aiMessage: AiMessage = {
        id: response.messageId,
        content: response.message,
        role: 'assistant',
        type: response.type,
        citationSources: response.sources?.join(', '),
        createdAt: response.timestamp,
        metadata: {
          confidence: response.confidence,
          usage: response.usage,
        },
      };

      setMessages(prev => [...prev, aiMessage]);
      setConversationId(response.conversationId);

      // Update conversation title based on first message
      if (!conversationId && inputMessage.length > 0) {
        const title = inputMessage.slice(0, 50) + (inputMessage.length > 50 ? '...' : '');
        setConversationTitle(title);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage: AiMessage = {
        id: Date.now().toString(),
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        role: 'assistant',
        type: 'text',
        createdAt: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFeedback = async (messageId: string, type: 'thumbs_up' | 'thumbs_down') => {
    try {
      const feedback: MessageFeedback = { type };
      await aiService.addFeedback(messageId, feedback);
    } catch (error) {
      console.error('Error adding feedback:', error);
    }
  };

  const MessageContent: React.FC<{ message: AiMessage }> = ({ message }) => {
    return (
      <div className="prose prose-sm max-w-none">
        <ReactMarkdown
          components={{
            code: ({ node, inline, className, children, ...props }) => {
              const match = /language-(\w+)/.exec(className || '');
              return !inline && match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={match[1]}
                  PreTag="div"
                  {...props}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            },
          }}
        >
          {message.content}
        </ReactMarkdown>
        
        {message.citationSources && (
          <div className="mt-2 p-2 bg-gray-100 rounded text-xs text-gray-600">
            <strong>Sources:</strong> {message.citationSources}
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-2">
            <Bot className="w-6 h-6 text-blue-600" />
            <h2 className="text-lg font-semibold">AI Assistant</h2>
            <span className="text-sm text-gray-500">- {conversationTitle}</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <Bot className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Hello! I'm your AI learning assistant.</p>
              <p>Ask me anything about your course or any topic you'd like to learn!</p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`flex max-w-[80%] ${
                  message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white ml-2'
                      : 'bg-gray-200 text-gray-600 mr-2'
                  }`}
                >
                  {message.role === 'user' ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>
                
                <div
                  className={`rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  {message.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  ) : (
                    <MessageContent message={message} />
                  )}
                  
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs opacity-70">
                      {new Date(message.createdAt).toLocaleTimeString()}
                    </span>
                    
                    {message.role === 'assistant' && (
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleFeedback(message.id, 'thumbs_up')}
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                          title="Helpful"
                        >
                          <ThumbsUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleFeedback(message.id, 'thumbs_down')}
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                          title="Not helpful"
                        >
                          <ThumbsDown className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-3">
                <Bot className="w-4 h-4 text-gray-600" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t p-4">
          <div className="flex space-x-2">
            <div className="flex-1 relative">
              <TextareaAutosize
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask me anything..."
                className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxRows={4}
                disabled={isLoading}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          
          {courseId && (
            <p className="text-xs text-gray-500 mt-2">
              AI responses will include context from your current course materials.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};