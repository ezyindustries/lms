'use client';

import { useState, useEffect, useRef } from 'react';
import { QuizQuestion } from '../../../types';
import { Button } from '../../ui/Button';

interface FillInBlankQuestionProps {
  question: QuizQuestion;
  answer: any;
  onAnswerChange: (answer: any) => void;
  onSubmitAnswer: (answer: any) => void;
}

export default function FillInBlankQuestion({
  question,
  answer,
  onAnswerChange,
  onSubmitAnswer
}: FillInBlankQuestionProps) {
  const [answers, setAnswers] = useState<string[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const blanks = question.fillInBlanks?.blanks || [];
  const questionText = question.fillInBlanks?.text || question.question;

  useEffect(() => {
    if (answer && answer.answerText) {
      const parsedAnswers = answer.answerText.split('|');
      setAnswers(parsedAnswers);
    } else {
      setAnswers(new Array(blanks.length).fill(''));
    }
  }, [answer, blanks.length]);

  useEffect(() => {
    // Set up input refs array
    inputRefs.current = inputRefs.current.slice(0, blanks.length);
  }, [blanks.length]);

  const handleInputChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
    setHasChanges(true);

    const answerData = { answerText: newAnswers.join('|') };
    onAnswerChange(answerData);

    // Auto-save after 2 seconds of no typing
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(() => {
      const hasContent = newAnswers.some(answer => answer.trim());
      if (hasContent) {
        onSubmitAnswer(answerData);
        setHasChanges(false);
      }
    }, 2000);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    // Move to next input on Tab or Enter
    if (e.key === 'Tab' || e.key === 'Enter') {
      e.preventDefault();
      const nextIndex = index + 1;
      if (nextIndex < inputRefs.current.length && inputRefs.current[nextIndex]) {
        inputRefs.current[nextIndex]?.focus();
      }
    }
    
    // Move to previous input on Shift+Tab
    if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      const prevIndex = index - 1;
      if (prevIndex >= 0 && inputRefs.current[prevIndex]) {
        inputRefs.current[prevIndex]?.focus();
      }
    }
  };

  const handleManualSave = () => {
    const hasContent = answers.some(answer => answer.trim());
    if (hasContent) {
      const answerData = { answerText: answers.join('|') };
      onSubmitAnswer(answerData);
      setHasChanges(false);
      
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    }
  };

  const getCompletionPercentage = () => {
    const filledBlanks = answers.filter(answer => answer.trim()).length;
    return blanks.length > 0 ? (filledBlanks / blanks.length) * 100 : 0;
  };

  const renderQuestionWithBlanks = () => {
    // Split the question text by blank markers
    const parts = questionText.split(/\{blank\}/gi);
    const elements: React.ReactNode[] = [];

    parts.forEach((part, index) => {
      // Add the text part
      if (part) {
        elements.push(
          <span key={`text-${index}`} className="whitespace-pre-wrap">
            {part}
          </span>
        );
      }

      // Add the input field if there's a corresponding blank
      if (index < blanks.length) {
        const inputValue = answers[index] || '';
        const isCorrectLength = inputValue.length >= (blanks[index]?.length * 0.5 || 0);
        
        elements.push(
          <span key={`blank-${index}`} className="inline-block mx-1">
            <input
              ref={el => inputRefs.current[index] = el}
              type="text"
              value={inputValue}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              placeholder={`Blank ${index + 1}`}
              className={`px-3 py-1 border-2 rounded text-center font-medium transition-all duration-200 ${
                inputValue.trim() 
                  ? isCorrectLength
                    ? 'border-green-500 bg-green-50 text-green-900'
                    : 'border-yellow-500 bg-yellow-50 text-yellow-900'
                  : 'border-gray-300 bg-white focus:border-blue-500 focus:bg-blue-50'
              }`}
              style={{ 
                width: `${Math.max(100, (blanks[index]?.length || 8) * 8 + 20)}px`,
                minWidth: '80px'
              }}
            />
          </span>
        );
      }
    });

    return <div className="text-lg leading-relaxed">{elements}</div>;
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
        <div className="text-sm text-blue-800">
          <strong>Instructions:</strong> Fill in the blanks with appropriate words or phrases. 
          Use Tab or Enter to move to the next blank. Your answers will be auto-saved.
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Completion Progress</span>
          <span>{Math.round(getCompletionPercentage())}% complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${getCompletionPercentage()}%` }}
          />
        </div>
        <div className="text-xs text-gray-500">
          {answers.filter(a => a.trim()).length} of {blanks.length} blanks filled
        </div>
      </div>

      {/* Question with Blanks */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        {renderQuestionWithBlanks()}
      </div>

      {/* Answer Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="text-sm font-medium text-gray-900 mb-3">Your Answers:</div>
        <div className="grid gap-2">
          {blanks.map((_, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className="text-sm text-gray-600 w-20">
                Blank {index + 1}:
              </div>
              <div className={`flex-1 px-3 py-2 border rounded ${
                answers[index]?.trim() 
                  ? 'border-green-300 bg-green-50 text-green-900'
                  : 'border-gray-300 bg-white text-gray-500'
              }`}>
                {answers[index]?.trim() || 'No answer'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          {answers.some(a => a.trim()) ? (
            <div className="space-y-1">
              <div className={getCompletionPercentage() === 100 ? 'text-green-600' : 'text-yellow-600'}>
                • {getCompletionPercentage() === 100 ? 'All blanks filled' : 'Some blanks remaining'}
              </div>
              {hasChanges && (
                <div className="text-yellow-600">• Changes not saved yet</div>
              )}
            </div>
          ) : (
            <span className="text-gray-500">• No answers provided</span>
          )}
        </div>
        
        <Button
          onClick={handleManualSave}
          disabled={!answers.some(a => a.trim()) || !hasChanges}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Save Answers
        </Button>
      </div>

      {/* Tips */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <div className="text-xs text-gray-600">
          <div className="font-medium mb-1">Tips:</div>
          <ul className="space-y-1">
            <li>• Consider the context and grammar when filling blanks</li>
            <li>• Check your spelling and word forms</li>
            <li>• Use Tab or Enter to move between blanks</li>
            <li>• Your answers are auto-saved every 2 seconds</li>
          </ul>
        </div>
      </div>
    </div>
  );
}