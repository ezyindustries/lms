'use client';

import { useState, useEffect, useRef } from 'react';
import { QuizQuestion } from '../../../types';
import { Button } from '../../ui/Button';
import { 
  DocumentTextIcon, 
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface EssayQuestionProps {
  question: QuizQuestion;
  answer: any;
  onAnswerChange: (answer: any) => void;
  onSubmitAnswer: (answer: any) => void;
}

export default function EssayQuestion({
  question,
  answer,
  onAnswerChange,
  onSubmitAnswer
}: EssayQuestionProps) {
  const [answerText, setAnswerText] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const minWords = 50; // Minimum word count for essays
  const maxCharacters = 2000; // Maximum character limit
  const recommendedWords = 200; // Recommended word count

  useEffect(() => {
    if (answer && answer.answerText) {
      setAnswerText(answer.answerText);
      updateCounts(answer.answerText);
    }
  }, [answer]);

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(200, textareaRef.current.scrollHeight)}px`;
    }
  }, [answerText]);

  const updateCounts = (text: string) => {
    setCharCount(text.length);
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    setWordCount(words.length);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    
    if (text.length <= maxCharacters) {
      setAnswerText(text);
      updateCounts(text);
      setHasChanges(true);
      
      const answerData = { answerText: text };
      onAnswerChange(answerData);

      // Auto-save after 5 seconds of no typing (longer for essays)
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
      
      autoSaveTimeoutRef.current = setTimeout(() => {
        if (text.trim()) {
          onSubmitAnswer(answerData);
          setHasChanges(false);
          setLastSaved(new Date());
        }
      }, 5000);
    }
  };

  const handleManualSave = () => {
    if (answerText.trim()) {
      const answerData = { answerText: answerText.trim() };
      onSubmitAnswer(answerData);
      setHasChanges(false);
      setLastSaved(new Date());
      
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Submit on Ctrl+S or Cmd+S
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleManualSave();
    }
  };

  const getWordCountColor = () => {
    if (wordCount < minWords) return 'text-red-600';
    if (wordCount >= recommendedWords) return 'text-green-600';
    return 'text-yellow-600';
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
    baseStyles += 'font-mono text-sm leading-relaxed ';
    
    if (hasChanges) {
      baseStyles += 'border-yellow-300 bg-yellow-50 ';
    } else if (answerText.trim()) {
      baseStyles += 'border-green-300 bg-green-50 ';
    } else {
      baseStyles += 'border-gray-300 bg-white ';
    }
    
    return baseStyles;
  };

  const getProgressBarWidth = () => {
    return Math.min(100, (wordCount / recommendedWords) * 100);
  };

  const getProgressBarColor = () => {
    if (wordCount < minWords) return 'bg-red-500';
    if (wordCount >= recommendedWords) return 'bg-green-500';
    return 'bg-yellow-500';
  };

  const formatLastSaved = () => {
    if (!lastSaved) return 'Never';
    const now = new Date();
    const diff = Math.floor((now.getTime() - lastSaved.getTime()) / 1000);
    
    if (diff < 60) return `${diff} seconds ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    return lastSaved.toLocaleTimeString();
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
    <div className="space-y-6">
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <DocumentTextIcon className="h-6 w-6 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-sm font-medium text-blue-900 mb-2">Essay Instructions:</div>
            <div className="text-sm text-blue-800 space-y-1">
              <div>• Write a comprehensive response that demonstrates your understanding</div>
              <div>• Minimum {minWords} words, recommended {recommendedWords} words</div>
              <div>• Your essay will be auto-saved every 5 seconds</div>
              <div>• Use proper grammar, spelling, and paragraph structure</div>
            </div>
          </div>
        </div>
      </div>

      {/* Writing Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-xs text-gray-500 mb-1">Word Count</div>
          <div className={`text-lg font-semibold ${getWordCountColor()}`}>
            {wordCount}
          </div>
          <div className="text-xs text-gray-500">
            Min: {minWords} / Rec: {recommendedWords}
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-xs text-gray-500 mb-1">Characters</div>
          <div className={`text-lg font-semibold ${getCharCountColor()}`}>
            {charCount}
          </div>
          <div className="text-xs text-gray-500">
            Max: {maxCharacters}
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-xs text-gray-500 mb-1">Last Saved</div>
          <div className="text-sm font-medium text-gray-700 flex items-center space-x-1">
            <ClockIcon className="h-4 w-4" />
            <span>{formatLastSaved()}</span>
          </div>
          {hasChanges && (
            <div className="text-xs text-yellow-600 mt-1">Unsaved changes</div>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-gray-600">
          <span>Writing Progress</span>
          <span>{Math.round(getProgressBarWidth())}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${getProgressBarColor()}`}
            style={{ width: `${getProgressBarWidth()}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>0 words</span>
          <span className="text-red-600">{minWords} (min)</span>
          <span className="text-green-600">{recommendedWords} (recommended)</span>
        </div>
      </div>

      {/* Essay Input */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Your Essay:
        </label>
        
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={answerText}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Begin writing your essay here. Make sure to address all aspects of the question and provide detailed explanations with examples where appropriate..."
            className={getTextareaStyles()}
            rows={8}
            maxLength={maxCharacters}
          />
          
          {/* Status Indicator */}
          {hasChanges && (
            <div className="absolute top-3 right-3 flex items-center space-x-2 bg-yellow-100 border border-yellow-300 rounded px-2 py-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-yellow-700">Unsaved changes</span>
            </div>
          )}
          
          {!hasChanges && answerText.trim() && (
            <div className="absolute top-3 right-3 flex items-center space-x-2 bg-green-100 border border-green-300 rounded px-2 py-1">
              <CheckCircleIcon className="w-4 h-4 text-green-600" />
              <span className="text-xs text-green-700">Saved</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          {answerText.trim() ? (
            <div className="space-y-1">
              <div className={wordCount >= minWords ? 'text-green-600' : 'text-red-600'}>
                • {wordCount >= minWords ? 'Meets minimum word count' : `Need ${minWords - wordCount} more words`}
              </div>
              {hasChanges && (
                <div className="text-yellow-600">• Changes not saved yet</div>
              )}
            </div>
          ) : (
            <span className="text-gray-500">• No essay written yet</span>
          )}
        </div>
        
        <Button
          onClick={handleManualSave}
          disabled={!answerText.trim() || !hasChanges}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Save Essay
        </Button>
      </div>

      {/* Writing Tips */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="text-sm text-gray-700">
          <div className="font-medium mb-2">Essay Writing Tips:</div>
          <div className="grid md:grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <div>• Structure: Introduction, body, conclusion</div>
            <div>• Use specific examples and evidence</div>
            <div>• Stay focused on the question asked</div>
            <div>• Review and edit before submitting</div>
            <div>• Use clear, concise language</div>
            <div>• Press Ctrl+S to save manually</div>
          </div>
        </div>
      </div>
    </div>
  );
}