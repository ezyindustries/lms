'use client';

import { useState, useEffect } from 'react';
import { QuizQuestion } from '../../../types';
import { Button } from '../../ui/Button';
import { ArrowRightIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface MatchingQuestionProps {
  question: QuizQuestion;
  answer: any;
  onAnswerChange: (answer: any) => void;
  onSubmitAnswer: (answer: any) => void;
}

interface Match {
  leftId: string;
  rightId: string;
}

export default function MatchingQuestion({
  question,
  answer,
  onAnswerChange,
  onSubmitAnswer
}: MatchingQuestionProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [draggedSide, setDraggedSide] = useState<'left' | 'right' | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const leftItems = question.matchingPairs?.map((pair, index) => ({
    id: `left-${index}`,
    text: pair.left
  })) || [];

  const rightItems = question.matchingPairs?.map((pair, index) => ({
    id: `right-${index}`,
    text: pair.right
  })) || [];

  // Shuffle right items for display (optional)
  const shuffledRightItems = [...rightItems].sort(() => Math.random() - 0.5);

  useEffect(() => {
    if (answer && answer.matches) {
      setMatches(answer.matches);
    }
  }, [answer]);

  const handleMatch = (leftId: string, rightId: string) => {
    // Remove any existing matches for this left item
    const newMatches = matches.filter(match => match.leftId !== leftId);
    
    // Add the new match
    newMatches.push({ leftId, rightId });
    
    setMatches(newMatches);
    setHasChanges(true);
    
    const answerData = { matches: newMatches };
    onAnswerChange(answerData);
    
    // Auto-save
    setTimeout(() => {
      onSubmitAnswer(answerData);
      setHasChanges(false);
    }, 500);
  };

  const handleRemoveMatch = (leftId: string) => {
    const newMatches = matches.filter(match => match.leftId !== leftId);
    setMatches(newMatches);
    setHasChanges(true);
    
    const answerData = { matches: newMatches };
    onAnswerChange(answerData);
    
    // Auto-save
    setTimeout(() => {
      onSubmitAnswer(answerData);
      setHasChanges(false);
    }, 500);
  };

  const getMatchForLeft = (leftId: string): Match | undefined => {
    return matches.find(match => match.leftId === leftId);
  };

  const isRightItemUsed = (rightId: string): boolean => {
    return matches.some(match => match.rightId === rightId);
  };

  const handleDragStart = (e: React.DragEvent, itemId: string, side: 'left' | 'right') => {
    setDraggedItem(itemId);
    setDraggedSide(side);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string, targetSide: 'left' | 'right') => {
    e.preventDefault();
    
    if (!draggedItem || !draggedSide) return;
    
    // Only allow matching between left and right items
    if (draggedSide === 'left' && targetSide === 'right') {
      handleMatch(draggedItem, targetId);
    } else if (draggedSide === 'right' && targetSide === 'left') {
      handleMatch(targetId, draggedItem);
    }
    
    setDraggedItem(null);
    setDraggedSide(null);
  };

  const handleManualSave = () => {
    if (matches.length > 0) {
      const answerData = { matches };
      onSubmitAnswer(answerData);
      setHasChanges(false);
    }
  };

  const getCompletionPercentage = () => {
    return leftItems.length > 0 ? (matches.length / leftItems.length) * 100 : 0;
  };

  const getLeftItemStyles = (leftId: string) => {
    const hasMatch = getMatchForLeft(leftId);
    let baseStyles = 'p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ';
    
    if (hasMatch) {
      baseStyles += 'border-green-500 bg-green-50 text-green-900 ';
    } else {
      baseStyles += 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50 ';
    }
    
    return baseStyles;
  };

  const getRightItemStyles = (rightId: string) => {
    const isUsed = isRightItemUsed(rightId);
    let baseStyles = 'p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ';
    
    if (isUsed) {
      baseStyles += 'border-green-500 bg-green-50 text-green-900 ';
    } else {
      baseStyles += 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50 ';
    }
    
    return baseStyles;
  };

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="text-sm text-blue-800">
          <strong>Instructions:</strong> Match items from the left column with items from the right column. 
          You can drag and drop or click to select matches. Each item should have exactly one match.
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Matching Progress</span>
          <span>{Math.round(getCompletionPercentage())}% complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${getCompletionPercentage()}%` }}
          />
        </div>
        <div className="text-xs text-gray-500">
          {matches.length} of {leftItems.length} items matched
        </div>
      </div>

      {/* Matching Interface */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Column A</h4>
          <div className="space-y-3">
            {leftItems.map((item, index) => {
              const match = getMatchForLeft(item.id);
              const matchedRightItem = match ? rightItems.find(r => r.id === match.rightId) : null;
              
              return (
                <div key={item.id} className="relative">
                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.id, 'left')}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, item.id, 'left')}
                    className={getLeftItemStyles(item.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <span className="font-medium">{item.text}</span>
                      </div>
                      
                      {match && (
                        <button
                          onClick={() => handleRemoveMatch(item.id)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove match"
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    
                    {matchedRightItem && (
                      <div className="mt-2 pt-2 border-t border-green-200">
                        <div className="flex items-center space-x-2 text-sm text-green-700">
                          <ArrowRightIcon className="h-4 w-4" />
                          <span>Matched with: {matchedRightItem.text}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Column B</h4>
          <div className="space-y-3">
            {shuffledRightItems.map((item, index) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => handleDragStart(e, item.id, 'right')}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, item.id, 'right')}
                className={getRightItemStyles(item.id)}
                onClick={() => {
                  // If no left item is pre-selected, this is for mobile/accessibility
                  // In a real implementation, you might want to implement a selection state
                }}
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 h-6 bg-gray-100 text-gray-800 rounded-full flex items-center justify-center text-sm font-medium">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="font-medium">{item.text}</span>
                  {isRightItemUsed(item.id) && (
                    <div className="ml-auto">
                      <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Current Matches Summary */}
      {matches.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="text-sm font-medium text-gray-900 mb-3">Current Matches:</div>
          <div className="space-y-2">
            {matches.map((match, index) => {
              const leftItem = leftItems.find(item => item.id === match.leftId);
              const rightItem = rightItems.find(item => item.id === match.rightId);
              
              return (
                <div key={index} className="flex items-center justify-between bg-white border border-gray-200 rounded p-3">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium text-gray-900">
                      {leftItem?.text}
                    </span>
                    <ArrowRightIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">
                      {rightItem?.text}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveMatch(match.leftId)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Remove this match"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          {matches.length > 0 ? (
            <div className="space-y-1">
              <div className={matches.length === leftItems.length ? 'text-green-600' : 'text-yellow-600'}>
                • {matches.length === leftItems.length ? 'All items matched' : `${leftItems.length - matches.length} items remaining`}
              </div>
              {hasChanges && (
                <div className="text-yellow-600">• Changes not saved yet</div>
              )}
            </div>
          ) : (
            <span className="text-gray-500">• No matches made yet</span>
          )}
        </div>
        
        <Button
          onClick={handleManualSave}
          disabled={matches.length === 0 || !hasChanges}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Save Matches
        </Button>
      </div>

      {/* Tips */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <div className="text-xs text-gray-600">
          <div className="font-medium mb-1">Matching Tips:</div>
          <ul className="space-y-1">
            <li>• Drag items from one column to the other to create matches</li>
            <li>• Each item in Column A should match with exactly one item in Column B</li>
            <li>• Click the X button to remove a match</li>
            <li>• Your matches are saved automatically</li>
          </ul>
        </div>
      </div>
    </div>
  );
}