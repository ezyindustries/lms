'use client';

import { useState, useEffect } from 'react';
import { QuizQuestion } from '../../../types';
import { CheckCircleIcon } from '@heroicons/react/24/outline';

interface MultipleChoiceQuestionProps {
  question: QuizQuestion;
  answer: any;
  onAnswerChange: (answer: any) => void;
  onSubmitAnswer: (answer: any) => void;
}

export default function MultipleChoiceQuestion({
  question,
  answer,
  onAnswerChange,
  onSubmitAnswer
}: MultipleChoiceQuestionProps) {
  const [selectedAnswerId, setSelectedAnswerId] = useState<string>('');
  const [hasMultipleCorrect, setHasMultipleCorrect] = useState(false);
  const [selectedAnswerIds, setSelectedAnswerIds] = useState<string[]>([]);

  useEffect(() => {
    // Check if this is a multiple selection question
    const correctAnswers = question.answers.filter(a => a.isCorrect);
    setHasMultipleCorrect(correctAnswers.length > 1);

    // Initialize from existing answer
    if (answer) {
      if (hasMultipleCorrect && answer.selectedAnswerIds) {
        setSelectedAnswerIds(answer.selectedAnswerIds);
      } else if (answer.selectedAnswerId) {
        setSelectedAnswerId(answer.selectedAnswerId);
      }
    }
  }, [question, answer, hasMultipleCorrect]);

  const handleSingleSelection = (answerId: string) => {
    setSelectedAnswerId(answerId);
    const answerData = { selectedAnswerId: answerId };
    onAnswerChange(answerData);
    
    // Auto-submit for single selection
    setTimeout(() => {
      onSubmitAnswer(answerData);
    }, 300);
  };

  const handleMultipleSelection = (answerId: string) => {
    let newSelectedIds: string[];
    
    if (selectedAnswerIds.includes(answerId)) {
      newSelectedIds = selectedAnswerIds.filter(id => id !== answerId);
    } else {
      newSelectedIds = [...selectedAnswerIds, answerId];
    }
    
    setSelectedAnswerIds(newSelectedIds);
    const answerData = { selectedAnswerIds: newSelectedIds };
    onAnswerChange(answerData);
    
    // Auto-submit after a short delay for multiple selection
    setTimeout(() => {
      onSubmitAnswer(answerData);
    }, 500);
  };

  const isSelected = (answerId: string): boolean => {
    if (hasMultipleCorrect) {
      return selectedAnswerIds.includes(answerId);
    }
    return selectedAnswerId === answerId;
  };

  const getAnswerStyles = (answerId: string): string => {
    const selected = isSelected(answerId);
    let baseStyles = 'w-full p-4 text-left border-2 rounded-lg transition-all duration-200 ';
    
    if (selected) {
      baseStyles += 'border-blue-500 bg-blue-50 text-blue-900 ';
    } else {
      baseStyles += 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 ';
    }
    
    return baseStyles;
  };

  // Sort answers by sortOrder
  const sortedAnswers = [...question.answers].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-4">
      {hasMultipleCorrect && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="text-sm text-blue-800 font-medium">
            Multiple Selection: Choose all correct answers
          </div>
        </div>
      )}
      
      <div className="space-y-3">
        {sortedAnswers.map((answerOption, index) => (
          <div key={answerOption.id} className="relative">
            <button
              onClick={() => 
                hasMultipleCorrect 
                  ? handleMultipleSelection(answerOption.id)
                  : handleSingleSelection(answerOption.id)
              }
              className={getAnswerStyles(answerOption.id)}
            >
              <div className="flex items-start space-x-3">
                {/* Selection Indicator */}
                <div className="flex-shrink-0 mt-0.5">
                  {hasMultipleCorrect ? (
                    <div className={`w-5 h-5 border-2 rounded ${
                      isSelected(answerOption.id)
                        ? 'bg-blue-500 border-blue-500'
                        : 'border-gray-300 bg-white'
                    }`}>
                      {isSelected(answerOption.id) && (
                        <CheckCircleIcon className="w-full h-full text-white" />
                      )}
                    </div>
                  ) : (
                    <div className={`w-5 h-5 border-2 rounded-full ${
                      isSelected(answerOption.id)
                        ? 'bg-blue-500 border-blue-500'
                        : 'border-gray-300 bg-white'
                    }`}>
                      {isSelected(answerOption.id) && (
                        <div className="w-full h-full rounded-full bg-white m-0.5"></div>
                      )}
                    </div>
                  )}
                </div>

                {/* Option Letter */}
                <div className="flex-shrink-0">
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-sm font-medium ${
                    isSelected(answerOption.id)
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {String.fromCharCode(65 + index)}
                  </span>
                </div>

                {/* Answer Content */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium mb-1">
                    {answerOption.answerText}
                  </div>
                  
                  {answerOption.imageUrl && (
                    <div className="mt-2">
                      <img
                        src={answerOption.imageUrl}
                        alt={`Option ${String.fromCharCode(65 + index)}`}
                        className="max-w-xs h-auto rounded border border-gray-200"
                      />
                    </div>
                  )}
                </div>
              </div>
            </button>
            
            {/* Selection Animation */}
            {isSelected(answerOption.id) && (
              <div className="absolute inset-0 border-2 border-blue-500 rounded-lg pointer-events-none animate-pulse"></div>
            )}
          </div>
        ))}
      </div>

      {/* Selection Summary */}
      <div className="mt-6 p-3 bg-gray-50 rounded-lg">
        <div className="text-sm text-gray-600">
          {hasMultipleCorrect ? (
            selectedAnswerIds.length > 0 ? (
              <span>
                Selected {selectedAnswerIds.length} option{selectedAnswerIds.length > 1 ? 's' : ''}
              </span>
            ) : (
              <span>No options selected</span>
            )
          ) : (
            selectedAnswerId ? (
              <span>
                Selected option {String.fromCharCode(65 + sortedAnswers.findIndex(a => a.id === selectedAnswerId))}
              </span>
            ) : (
              <span>No option selected</span>
            )
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="text-xs text-gray-500 mt-4">
        {hasMultipleCorrect ? (
          <p>• Click to select or deselect multiple options</p>
        ) : (
          <p>• Click on an option to select it</p>
        )}
        <p>• Your answer will be saved automatically</p>
      </div>
    </div>
  );
}