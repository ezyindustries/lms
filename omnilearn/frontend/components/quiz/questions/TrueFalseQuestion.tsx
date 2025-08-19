'use client';

import { useState, useEffect } from 'react';
import { QuizQuestion } from '../../../types';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface TrueFalseQuestionProps {
  question: QuizQuestion;
  answer: any;
  onAnswerChange: (answer: any) => void;
  onSubmitAnswer: (answer: any) => void;
}

export default function TrueFalseQuestion({
  question,
  answer,
  onAnswerChange,
  onSubmitAnswer
}: TrueFalseQuestionProps) {
  const [selectedValue, setSelectedValue] = useState<boolean | null>(null);

  useEffect(() => {
    if (answer && answer.answerText !== undefined) {
      setSelectedValue(answer.answerText === 'true');
    }
  }, [answer]);

  const handleSelection = (value: boolean) => {
    setSelectedValue(value);
    const answerData = { answerText: value.toString() };
    onAnswerChange(answerData);
    
    // Auto-submit after selection
    setTimeout(() => {
      onSubmitAnswer(answerData);
    }, 300);
  };

  const getButtonStyles = (isTrue: boolean): string => {
    const isSelected = selectedValue === isTrue;
    let baseStyles = 'flex-1 p-6 rounded-lg border-2 transition-all duration-200 font-medium ';
    
    if (isSelected) {
      if (isTrue) {
        baseStyles += 'border-green-500 bg-green-50 text-green-900 ';
      } else {
        baseStyles += 'border-red-500 bg-red-50 text-red-900 ';
      }
    } else {
      baseStyles += 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 ';
    }
    
    return baseStyles;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {/* True Button */}
        <button
          onClick={() => handleSelection(true)}
          className={getButtonStyles(true)}
        >
          <div className="flex flex-col items-center space-y-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              selectedValue === true 
                ? 'bg-green-500 text-white' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              <CheckIcon className="w-6 h-6" />
            </div>
            <div className="text-lg font-semibold">True</div>
            <div className="text-sm text-center opacity-75">
              Select if the statement is correct
            </div>
          </div>
          
          {/* Selection Indicator */}
          {selectedValue === true && (
            <div className="absolute inset-0 border-2 border-green-500 rounded-lg pointer-events-none animate-pulse"></div>
          )}
        </button>

        {/* False Button */}
        <button
          onClick={() => handleSelection(false)}
          className={getButtonStyles(false)}
        >
          <div className="flex flex-col items-center space-y-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              selectedValue === false 
                ? 'bg-red-500 text-white' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              <XMarkIcon className="w-6 h-6" />
            </div>
            <div className="text-lg font-semibold">False</div>
            <div className="text-sm text-center opacity-75">
              Select if the statement is incorrect
            </div>
          </div>
          
          {/* Selection Indicator */}
          {selectedValue === false && (
            <div className="absolute inset-0 border-2 border-red-500 rounded-lg pointer-events-none animate-pulse"></div>
          )}
        </button>
      </div>

      {/* Selection Summary */}
      <div className="p-3 bg-gray-50 rounded-lg">
        <div className="text-sm text-gray-600">
          {selectedValue === null ? (
            <span>No answer selected</span>
          ) : (
            <span className={selectedValue ? 'text-green-700' : 'text-red-700'}>
              You selected: <strong>{selectedValue ? 'True' : 'False'}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="text-xs text-gray-500">
        <p>• Click on True or False to select your answer</p>
        <p>• Your answer will be saved automatically</p>
        <p>• You can change your selection at any time</p>
      </div>
    </div>
  );
}