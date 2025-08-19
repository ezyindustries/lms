'use client';

import { useState, useEffect } from 'react';
import { QuizQuestion } from '../../types';
import MultipleChoiceQuestion from './questions/MultipleChoiceQuestion';
import TrueFalseQuestion from './questions/TrueFalseQuestion';
import ShortAnswerQuestion from './questions/ShortAnswerQuestion';
import EssayQuestion from './questions/EssayQuestion';
import FillInBlankQuestion from './questions/FillInBlankQuestion';
import MatchingQuestion from './questions/MatchingQuestion';
import OrderingQuestion from './questions/OrderingQuestion';
import { 
  InformationCircleIcon, 
  LightBulbIcon,
  PhotoIcon,
  SpeakerWaveIcon
} from '@heroicons/react/24/outline';

interface QuestionRendererProps {
  question: QuizQuestion;
  answer: any;
  onAnswerChange: (answer: any) => void;
  onSubmitAnswer: (answer: any) => void;
  questionNumber: number;
  totalQuestions: number;
}

export default function QuestionRenderer({
  question,
  answer,
  onAnswerChange,
  onSubmitAnswer,
  questionNumber,
  totalQuestions
}: QuestionRendererProps) {
  const [showHint, setShowHint] = useState(false);
  const [showImage, setShowImage] = useState(false);

  useEffect(() => {
    setShowHint(false);
    setShowImage(false);
  }, [question.id]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'hard':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'multiple_choice':
        return 'Multiple Choice';
      case 'true_false':
        return 'True/False';
      case 'short_answer':
        return 'Short Answer';
      case 'essay':
        return 'Essay';
      case 'fill_in_blank':
        return 'Fill in the Blank';
      case 'matching':
        return 'Matching';
      case 'ordering':
        return 'Ordering';
      default:
        return 'Question';
    }
  };

  const playAudio = () => {
    if (question.audioUrl) {
      const audio = new Audio(question.audioUrl);
      audio.play().catch(error => {
        console.error('Error playing audio:', error);
      });
    }
  };

  const renderQuestionContent = () => {
    switch (question.type) {
      case 'multiple_choice':
        return (
          <MultipleChoiceQuestion
            question={question}
            answer={answer}
            onAnswerChange={onAnswerChange}
            onSubmitAnswer={onSubmitAnswer}
          />
        );
      case 'true_false':
        return (
          <TrueFalseQuestion
            question={question}
            answer={answer}
            onAnswerChange={onAnswerChange}
            onSubmitAnswer={onSubmitAnswer}
          />
        );
      case 'short_answer':
        return (
          <ShortAnswerQuestion
            question={question}
            answer={answer}
            onAnswerChange={onAnswerChange}
            onSubmitAnswer={onSubmitAnswer}
          />
        );
      case 'essay':
        return (
          <EssayQuestion
            question={question}
            answer={answer}
            onAnswerChange={onAnswerChange}
            onSubmitAnswer={onSubmitAnswer}
          />
        );
      case 'fill_in_blank':
        return (
          <FillInBlankQuestion
            question={question}
            answer={answer}
            onAnswerChange={onAnswerChange}
            onSubmitAnswer={onSubmitAnswer}
          />
        );
      case 'matching':
        return (
          <MatchingQuestion
            question={question}
            answer={answer}
            onAnswerChange={onAnswerChange}
            onSubmitAnswer={onSubmitAnswer}
          />
        );
      case 'ordering':
        return (
          <OrderingQuestion
            question={question}
            answer={answer}
            onAnswerChange={onAnswerChange}
            onSubmitAnswer={onSubmitAnswer}
          />
        );
      default:
        return (
          <div className="text-center p-8 text-gray-500">
            Unsupported question type: {question.type}
          </div>
        );
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Question Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              Question {questionNumber} of {totalQuestions}
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getDifficultyColor(question.difficulty)}`}>
              {getQuestionTypeLabel(question.type)}
            </div>
            <div className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
              {question.difficulty}
            </div>
            {question.isRequired && (
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-medium">
                Required
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {question.points > 1 && (
              <span className="text-sm text-gray-600">
                {question.points} points
              </span>
            )}
            
            {question.audioUrl && (
              <button
                onClick={playAudio}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Play audio"
              >
                <SpeakerWaveIcon className="h-5 w-5" />
              </button>
            )}
            
            {question.imageUrl && (
              <button
                onClick={() => setShowImage(!showImage)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Show/hide image"
              >
                <PhotoIcon className="h-5 w-5" />
              </button>
            )}
            
            {question.hint && (
              <button
                onClick={() => setShowHint(!showHint)}
                className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                title="Show/hide hint"
              >
                <LightBulbIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Content */}
      <div className="p-6">
        {/* Question Text */}
        <div className="mb-6">
          <div className="text-lg font-medium text-gray-900 mb-4 leading-relaxed">
            {question.question}
          </div>
          
          {/* Question Image */}
          {question.imageUrl && showImage && (
            <div className="mb-4">
              <img
                src={question.imageUrl}
                alt="Question illustration"
                className="max-w-full h-auto rounded-lg border border-gray-200"
                style={{ maxHeight: '400px' }}
              />
            </div>
          )}
          
          {/* Question Hint */}
          {question.hint && showHint && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start space-x-2">
                <LightBulbIcon className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-sm font-medium text-yellow-800 mb-1">Hint:</div>
                  <div className="text-sm text-yellow-700">{question.hint}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Question Type Specific Content */}
        {renderQuestionContent()}
      </div>

      {/* Question Footer */}
      {question.tags && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <InformationCircleIcon className="h-4 w-4" />
            <span>Tags: {question.tags}</span>
          </div>
        </div>
      )}
    </div>
  );
}