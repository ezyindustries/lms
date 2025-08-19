'use client';

import { useState, useEffect, useRef } from 'react';
import { QuizQuestion } from '../../../types';
import { Button } from '../../ui/Button';

interface ShortAnswerQuestionProps {
  question: QuizQuestion;
  answer: any;
  onAnswerChange: (answer: any) => void;
  onSubmitAnswer: (answer: any) => void;
}

export default function ShortAnswerQuestion({
  question,
  answer,
  onAnswerChange,
  onSubmitAnswer
}: ShortAnswerQuestionProps) {
  const [answerText, setAnswerText] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const maxCharacters = 500; // Reasonable limit for short answers

  useEffect(() => {
    if (answer && answer.answerText) {
      setAnswerText(answer.answerText);
      setCharCount(answer.answerText.length);
    }
  }, [answer]);

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [answerText]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    
    if (text.length <= maxCharacters) {
      setAnswerText(text);
      setCharCount(text.length);
      setHasChanges(true);
      
      const answerData = { answerText: text };
      onAnswerChange(answerData);

      // Auto-save after 2 seconds of no typing
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
      
      autoSaveTimeoutRef.current = setTimeout(() => {
        if (text.trim()) {
          onSubmitAnswer(answerData);
          setHasChanges(false);
        }
      }, 2000);
    }
  };

  const handleManualSave = () => {
    if (answerText.trim()) {
      const answerData = { answerText: answerText.trim() };
      onSubmitAnswer(answerData);
      setHasChanges(false);
      
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Submit on Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleManualSave();
    }
  };

  const getCharCountColor = () => {
    const percentage = (charCount / maxCharacters) * 100;
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-gray-500';
  };

  const getTextareaStyles = () => {
    let baseStyles = 'w-full p-4 border-2 rounded-lg resize-none transition-all duration-200 ';
    baseStyles += 'focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none ';
    
    if (hasChanges) {
      baseStyles += 'border-yellow-300 bg-yellow-50 ';
    } else if (answerText.trim()) {
      baseStyles += 'border-green-300 bg-green-50 ';
    } else {
      baseStyles += 'border-gray-300 bg-white ';
    }
    
    return baseStyles;
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="space-y-4">
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <div className="text-sm text-blue-800">
          <strong>Instructions:</strong> Provide a concise answer in your own words. 
          Your answer will be auto-saved as you type.
        </div>
      </div>

      {/* Answer Input */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Your Answer:
        </label>
        
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={answerText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your answer here..."
            className={getTextareaStyles()}
            rows={3}
            maxLength={maxCharacters}
          />
          
          {/* Status Indicator */}
          {hasChanges && (
            <div className="absolute top-2 right-2 flex items-center space-x-1 text-yellow-600">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
              <span className="text-xs">Unsaved</span>
            </div>
          )}
          
          {!hasChanges && answerText.trim() && (
            <div className="absolute top-2 right-2 flex items-center space-x-1 text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-xs">Saved</span>
            </div>
          )}
        </div>

        {/* Character Count */}
        <div className="flex justify-between items-center text-xs">
          <div className={getCharCountColor()}>
            {charCount} / {maxCharacters} characters
          </div>
          <div className="text-gray-500">
            Press Ctrl+Enter to save manually
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          {answerText.trim() ? (
            hasChanges ? (
              <span className="text-yellow-600">• Changes not saved yet</span>
            ) : (
              <span className="text-green-600">• Answer saved</span>
            )
          ) : (
            <span>• No answer provided</span>
          )}
        </div>
        
        <Button
          onClick={handleManualSave}
          disabled={!answerText.trim() || !hasChanges}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Save Answer
        </Button>
      </div>

      {/* Writing Tips */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <div className="text-xs text-gray-600">
          <div className="font-medium mb-1">Writing Tips:</div>
          <ul className="space-y-1">
            <li>• Be specific and concise</li>
            <li>• Use proper grammar and spelling</li>
            <li>• Answer all parts of the question</li>
            <li>• Your answer is auto-saved every 2 seconds</li>
          </ul>
        </div>
      </div>
    </div>
  );
}