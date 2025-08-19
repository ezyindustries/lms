'use client';

import React, { useState } from 'react';
import { X, HelpCircle, Lightbulb, BookOpen, Target } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { aiService } from '../../services/ai.service';
import { QuizHelpRequest, QuizHelpResponse } from '../../types/ai';

interface QuizHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  quizId: string;
  question: string;
  studentAnswer?: string;
}

export const QuizHelpModal: React.FC<QuizHelpModalProps> = ({
  isOpen,
  onClose,
  quizId,
  question,
  studentAnswer,
}) => {
  const [helpType, setHelpType] = useState<'hint' | 'explanation' | 'concept_review' | 'similar_examples'>('hint');
  const [response, setResponse] = useState<QuizHelpResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const helpOptions = [
    {
      type: 'hint' as const,
      icon: Lightbulb,
      title: 'Get a Hint',
      description: 'Receive a gentle nudge in the right direction',
    },
    {
      type: 'explanation' as const,
      icon: BookOpen,
      title: 'Explain Concepts',
      description: 'Understand the underlying concepts',
    },
    {
      type: 'concept_review' as const,
      icon: HelpCircle,
      title: 'Review Key Concepts',
      description: 'Review fundamental concepts for this question',
    },
    {
      type: 'similar_examples' as const,
      icon: Target,
      title: 'Similar Examples',
      description: 'See examples that demonstrate the same concepts',
    },
  ];

  const handleGetHelp = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const request: QuizHelpRequest = {
        quizId,
        question,
        helpType,
        studentAnswer,
      };

      const helpResponse = await aiService.getQuizHelp(request);
      setResponse(helpResponse);
    } catch (err) {
      setError('Failed to get help. Please try again.');
      console.error('Error getting quiz help:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResponse(null);
    setError(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold flex items-center">
            <HelpCircle className="w-6 h-6 mr-2 text-blue-600" />
            Quiz Help
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Question Display */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-2">Question:</h3>
            <p className="text-gray-700">{question}</p>
            {studentAnswer && (
              <div className="mt-3 pt-3 border-t">
                <h4 className="font-medium text-gray-900 mb-1">Your Answer:</h4>
                <p className="text-gray-700">{studentAnswer}</p>
              </div>
            )}
          </div>

          {!response ? (
            <>
              {/* Help Type Selection */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">What kind of help do you need?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {helpOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.type}
                        onClick={() => setHelpType(option.type)}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          helpType === option.type
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <Icon className={`w-6 h-6 mt-0.5 ${
                            helpType === option.type ? 'text-blue-600' : 'text-gray-500'
                          }`} />
                          <div>
                            <h4 className="font-medium text-gray-900">{option.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Error Display */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700">{error}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGetHelp}
                  disabled={isLoading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Getting Help...' : 'Get Help'}
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Help Response */}
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="font-medium text-blue-900 mb-2 flex items-center">
                    {helpOptions.find(opt => opt.type === response.helpType)?.icon && (
                      React.createElement(helpOptions.find(opt => opt.type === response.helpType)!.icon, {
                        className: "w-5 h-5 mr-2"
                      })
                    )}
                    {helpOptions.find(opt => opt.type === response.helpType)?.title}
                  </h3>
                  <div className="prose prose-sm max-w-none text-gray-700">
                    <ReactMarkdown>{response.response}</ReactMarkdown>
                  </div>
                </div>

                {/* Related Concepts */}
                {response.relatedConcepts && response.relatedConcepts.length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Related Concepts:</h4>
                    <div className="flex flex-wrap gap-2">
                      {response.relatedConcepts.map((concept, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-white rounded-full text-sm text-gray-700 border"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Study Materials */}
                {response.studyMaterials && response.studyMaterials.length > 0 && (
                  <div className="bg-green-50 rounded-lg p-4">
                    <h4 className="font-medium text-green-900 mb-2">Recommended Study Materials:</h4>
                    <div className="space-y-2">
                      {response.studyMaterials.map((material, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="text-sm text-green-700 capitalize">
                            {material.type}:
                          </span>
                          {material.url ? (
                            <a
                              href={material.url}
                              className="text-sm text-blue-600 hover:underline"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {material.title}
                            </a>
                          ) : (
                            <span className="text-sm text-gray-700">{material.title}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confidence Indicator */}
                <div className="text-xs text-gray-500">
                  Confidence: {Math.round(response.confidence * 100)}%
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Ask Different Question
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};