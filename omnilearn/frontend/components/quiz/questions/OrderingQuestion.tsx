'use client';

import { useState, useEffect } from 'react';
import { QuizQuestion } from '../../../types';
import { Button } from '../../ui/Button';
import { 
  ArrowUpIcon, 
  ArrowDownIcon, 
  Bars3Icon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

interface OrderingQuestionProps {
  question: QuizQuestion;
  answer: any;
  onAnswerChange: (answer: any) => void;
  onSubmitAnswer: (answer: any) => void;
}

interface OrderItem {
  id: string;
  text: string;
  originalIndex: number;
}

export default function OrderingQuestion({
  question,
  answer,
  onAnswerChange,
  onSubmitAnswer
}: OrderingQuestionProps) {
  const [orderedItems, setOrderedItems] = useState<OrderItem[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const originalOrder = question.correctOrder || [];

  useEffect(() => {
    if (answer && answer.orderedItems) {
      setOrderedItems(answer.orderedItems);
    } else {
      // Initialize with shuffled items
      const items: OrderItem[] = originalOrder.map((text, index) => ({
        id: `item-${index}`,
        text,
        originalIndex: index
      }));
      
      // Shuffle the items
      const shuffled = [...items].sort(() => Math.random() - 0.5);
      setOrderedItems(shuffled);
    }
  }, [answer, originalOrder]);

  const handleReorder = (fromIndex: number, toIndex: number) => {
    const newItems = [...orderedItems];
    const [removed] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, removed);
    
    setOrderedItems(newItems);
    setHasChanges(true);
    
    const answerData = { orderedItems: newItems };
    onAnswerChange(answerData);
    
    // Auto-save
    setTimeout(() => {
      onSubmitAnswer(answerData);
      setHasChanges(false);
    }, 500);
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      handleReorder(index, index - 1);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < orderedItems.length - 1) {
      handleReorder(index, index + 1);
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      handleReorder(draggedIndex, dropIndex);
    }
    
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleManualSave = () => {
    const answerData = { orderedItems };
    onSubmitAnswer(answerData);
    setHasChanges(false);
  };

  const handleReset = () => {
    // Shuffle items again
    const shuffled = [...orderedItems].sort(() => Math.random() - 0.5);
    setOrderedItems(shuffled);
    setHasChanges(true);
    
    const answerData = { orderedItems: shuffled };
    onAnswerChange(answerData);
  };

  const getItemStyles = (index: number) => {
    let baseStyles = 'bg-white border-2 rounded-lg p-4 transition-all duration-200 ';
    
    if (draggedIndex === index) {
      baseStyles += 'border-blue-500 shadow-lg opacity-50 ';
    } else {
      baseStyles += 'border-gray-300 hover:border-gray-400 shadow-sm ';
    }
    
    return baseStyles;
  };

  const getPositionColor = (index: number) => {
    // Color code based on position for visual feedback
    const colors = [
      'bg-red-100 text-red-800',
      'bg-orange-100 text-orange-800',
      'bg-yellow-100 text-yellow-800',
      'bg-green-100 text-green-800',
      'bg-blue-100 text-blue-800',
      'bg-purple-100 text-purple-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800'
    ];
    
    return colors[index % colors.length] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="text-sm text-blue-800">
          <strong>Instructions:</strong> Arrange the items in the correct order from first to last. 
          You can drag and drop items or use the arrow buttons to reorder them.
        </div>
      </div>

      {/* Ordering Interface */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="text-lg font-semibold text-gray-900">
            Order the following items:
          </h4>
          <Button
            onClick={handleReset}
            variant="outline"
            size="sm"
            className="text-gray-600"
          >
            Shuffle Again
          </Button>
        </div>

        <div className="space-y-2">
          {orderedItems.map((item, index) => (
            <div
              key={item.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={getItemStyles(index)}
            >
              <div className="flex items-center space-x-4">
                {/* Position Indicator */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getPositionColor(index)}`}>
                  {index + 1}
                </div>

                {/* Drag Handle */}
                <div className="text-gray-400 cursor-move">
                  <Bars3Icon className="h-5 w-5" />
                </div>

                {/* Item Content */}
                <div className="flex-1 font-medium text-gray-900">
                  {item.text}
                </div>

                {/* Move Buttons */}
                <div className="flex space-x-1">
                  <button
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move up"
                  >
                    <ArrowUpIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleMoveDown(index)}
                    disabled={index === orderedItems.length - 1}
                    className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move down"
                  >
                    <ArrowDownIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Current Order Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="text-sm font-medium text-gray-900 mb-3">Current Order:</div>
        <div className="flex flex-wrap gap-2">
          {orderedItems.map((item, index) => (
            <div
              key={item.id}
              className={`px-3 py-1 rounded-full text-xs font-medium ${getPositionColor(index)}`}
            >
              {index + 1}. {item.text.length > 20 ? `${item.text.substring(0, 20)}...` : item.text}
            </div>
          ))}
        </div>
      </div>

      {/* Visual Flow */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="text-sm font-medium text-gray-900 mb-3">Sequence Flow:</div>
        <div className="flex items-center space-x-2 overflow-x-auto pb-2">
          {orderedItems.map((item, index) => (
            <div key={item.id} className="flex items-center space-x-2 flex-shrink-0">
              <div className={`px-3 py-2 rounded-lg text-sm font-medium ${getPositionColor(index)} min-w-0`}>
                <div className="truncate max-w-24" title={item.text}>
                  {item.text}
                </div>
              </div>
              {index < orderedItems.length - 1 && (
                <div className="text-gray-400">→</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          {orderedItems.length > 0 ? (
            <div className="space-y-1">
              <div className="text-blue-600">
                • {orderedItems.length} items arranged
              </div>
              {hasChanges && (
                <div className="text-yellow-600">• Changes not saved yet</div>
              )}
            </div>
          ) : (
            <span className="text-gray-500">• No items to order</span>
          )}
        </div>
        
        <Button
          onClick={handleManualSave}
          disabled={!hasChanges}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Save Order
        </Button>
      </div>

      {/* Tips */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <div className="text-xs text-gray-600">
          <div className="font-medium mb-1">Ordering Tips:</div>
          <ul className="space-y-1">
            <li>• Drag items to reorder them quickly</li>
            <li>• Use arrow buttons for precise movement</li>
            <li>• Consider the logical sequence or chronological order</li>
            <li>• Your order is saved automatically</li>
          </ul>
        </div>
      </div>
    </div>
  );
}