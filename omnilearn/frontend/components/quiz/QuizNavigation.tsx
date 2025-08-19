'use client';

import { QuizQuestion } from '../../types';
import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface QuizNavigationProps {
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  answers: { [questionId: string]: any };
  onNavigateToQuestion: (index: number) => void;
}

export default function QuizNavigation({ 
  questions, 
  currentQuestionIndex, 
  answers, 
  onNavigateToQuestion 
}: QuizNavigationProps) {
  const getQuestionStatus = (question: QuizQuestion) => {
    const hasAnswer = !!answers[question.id];
    const isRequired = question.isRequired;
    
    if (hasAnswer) {
      return 'answered';
    } else if (isRequired) {
      return 'required';
    } else {
      return 'optional';
    }
  };

  const getQuestionIcon = (question: QuizQuestion, index: number) => {
    const status = getQuestionStatus(question);
    const isCurrent = index === currentQuestionIndex;
    
    if (status === 'answered') {
      return <CheckCircleIcon className="h-5 w-5 text-green-600" />;
    } else if (status === 'required' && !isCurrent) {
      return <ExclamationCircleIcon className="h-5 w-5 text-red-500" />;
    }
    return null;
  };

  const getQuestionStyles = (question: QuizQuestion, index: number) => {
    const status = getQuestionStatus(question);
    const isCurrent = index === currentQuestionIndex;
    
    let baseStyles = 'flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200 ';
    
    if (isCurrent) {
      baseStyles += 'bg-blue-100 border-2 border-blue-500 text-blue-900 ';
    } else if (status === 'answered') {
      baseStyles += 'bg-green-50 border border-green-200 text-green-800 hover:bg-green-100 ';
    } else if (status === 'required') {
      baseStyles += 'bg-red-50 border border-red-200 text-red-800 hover:bg-red-100 ';
    } else {
      baseStyles += 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100 ';
    }
    
    return baseStyles;
  };

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'multiple_choice':
        return 'MC';
      case 'true_false':
        return 'T/F';
      case 'short_answer':
        return 'SA';
      case 'essay':
        return 'Essay';
      case 'fill_in_blank':
        return 'Fill';
      case 'matching':
        return 'Match';
      case 'ordering':
        return 'Order';
      default:
        return 'Q';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCompletionStats = () => {
    const answered = questions.filter(q => answers[q.id]).length;
    const required = questions.filter(q => q.isRequired).length;
    const requiredAnswered = questions.filter(q => q.isRequired && answers[q.id]).length;
    
    return {
      total: questions.length,
      answered,
      required,
      requiredAnswered,
      percentage: Math.round((answered / questions.length) * 100)
    };
  };

  const stats = getCompletionStats();

  return (
    <div className="p-4">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Question Overview</h3>
        
        {/* Progress Stats */}
        <div className="bg-gray-50 rounded-lg p-3 mb-4">
          <div className="text-sm text-gray-600 mb-2">
            <div className="flex justify-between">
              <span>Answered:</span>
              <span className="font-medium">{stats.answered} / {stats.total}</span>
            </div>
            <div className="flex justify-between">
              <span>Required:</span>
              <span className="font-medium">{stats.requiredAnswered} / {stats.required}</span>
            </div>
            <div className="flex justify-between">
              <span>Progress:</span>
              <span className="font-medium">{stats.percentage}%</span>
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>

        {/* Legend */}
        <div className="text-xs text-gray-600 space-y-1">
          <div className="flex items-center space-x-2">
            <CheckCircleIcon className="h-4 w-4 text-green-600" />
            <span>Answered</span>
          </div>
          <div className="flex items-center space-x-2">
            <ExclamationCircleIcon className="h-4 w-4 text-red-500" />
            <span>Required</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-100 border-2 border-blue-500 rounded"></div>
            <span>Current</span>
          </div>
        </div>
      </div>

      {/* Question List */}
      <div className="space-y-2">
        <h4 className="font-medium text-gray-900 text-sm mb-3">Questions</h4>
        {questions.map((question, index) => (
          <div
            key={question.id}
            className={getQuestionStyles(question, index)}
            onClick={() => onNavigateToQuestion(index)}
          >
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-white rounded-full flex items-center justify-center text-sm font-medium border">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                    {getQuestionTypeLabel(question.type)}
                  </span>
                  {question.points > 1 && (
                    <span className="text-xs text-gray-500">
                      {question.points} pts
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-600 truncate">
                  {question.question.length > 40 
                    ? `${question.question.substring(0, 40)}...` 
                    : question.question}
                </div>
              </div>
            </div>
            <div className="flex-shrink-0">
              {getQuestionIcon(question, index)}
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="text-sm font-medium text-blue-900 mb-1">
            Ready to Submit?
          </div>
          <div className="text-xs text-blue-700">
            {stats.requiredAnswered < stats.required 
              ? `${stats.required - stats.requiredAnswered} required question(s) remaining`
              : 'All required questions answered'}
          </div>
          {stats.answered < stats.total && (
            <div className="text-xs text-blue-600 mt-1">
              {stats.total - stats.answered} optional question(s) remaining
            </div>
          )}
        </div>
      </div>
    </div>
  );
}