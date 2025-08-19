'use client';

import React, { useState } from 'react';
import { X, Code, CheckCircle, AlertTriangle, AlertCircle, XCircle } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import TextareaAutosize from 'react-textarea-autosize';
import { aiService } from '../../services/ai.service';
import { CodeReviewRequest, CodeReviewResponse } from '../../types/ai';

interface CodeReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCode?: string;
  initialLanguage?: string;
}

export const CodeReviewModal: React.FC<CodeReviewModalProps> = ({
  isOpen,
  onClose,
  initialCode = '',
  initialLanguage = 'javascript',
}) => {
  const [code, setCode] = useState(initialCode);
  const [language, setLanguage] = useState(initialLanguage);
  const [reviewType, setReviewType] = useState<'general' | 'security' | 'performance' | 'best_practices' | 'bug_detection' | 'code_style'>('general');
  const [focusAreas, setFocusAreas] = useState('');
  const [review, setReview] = useState<CodeReviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'csharp', label: 'C#' },
    { value: 'cpp', label: 'C++' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'php', label: 'PHP' },
    { value: 'ruby', label: 'Ruby' },
  ];

  const reviewTypes = [
    { value: 'general', label: 'General Review', description: 'Overall code quality and readability' },
    { value: 'security', label: 'Security Review', description: 'Security vulnerabilities and best practices' },
    { value: 'performance', label: 'Performance Review', description: 'Performance optimization opportunities' },
    { value: 'best_practices', label: 'Best Practices', description: 'Industry standards and patterns' },
    { value: 'bug_detection', label: 'Bug Detection', description: 'Potential bugs and edge cases' },
    { value: 'code_style', label: 'Code Style', description: 'Formatting and style consistency' },
  ];

  const severityColors = {
    low: 'text-blue-700 bg-blue-100',
    medium: 'text-yellow-700 bg-yellow-100',
    high: 'text-orange-700 bg-orange-100',
    critical: 'text-red-700 bg-red-100',
  };

  const severityIcons = {
    low: CheckCircle,
    medium: AlertTriangle,
    high: AlertCircle,
    critical: XCircle,
  };

  const handleReviewCode = async () => {
    if (!code.trim()) {
      setError('Please enter some code to review');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const request: CodeReviewRequest = {
        code: code.trim(),
        language: language as any,
        reviewType: reviewType as any,
        focusAreas: focusAreas || undefined,
      };

      const reviewResponse = await aiService.reviewCode(request);
      setReview(reviewResponse);
    } catch (err) {
      setError('Failed to review code. Please try again.');
      console.error('Error reviewing code:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setReview(null);
    setError(null);
  };

  const getQualityScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold flex items-center">
            <Code className="w-6 h-6 mr-2 text-blue-600" />
            AI Code Review
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Input Panel */}
          <div className="w-1/2 p-6 border-r overflow-y-auto">
            <div className="space-y-4">
              {/* Language Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Programming Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Review Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Review Type
                </label>
                <select
                  value={reviewType}
                  onChange={(e) => setReviewType(e.target.value as any)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {reviewTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {reviewTypes.find(t => t.value === reviewType)?.description}
                </p>
              </div>

              {/* Focus Areas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specific Focus Areas (Optional)
                </label>
                <TextareaAutosize
                  value={focusAreas}
                  onChange={(e) => setFocusAreas(e.target.value)}
                  placeholder="e.g., error handling, data validation, performance bottlenecks..."
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  maxRows={3}
                />
              </div>

              {/* Code Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Code to Review
                </label>
                <TextareaAutosize
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={`Paste your ${language} code here...`}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
                  minRows={10}
                  maxRows={20}
                />
              </div>

              {/* Error Display */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={handleReviewCode}
                disabled={isLoading || !code.trim()}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Reviewing Code...' : 'Review Code'}
              </button>
            </div>
          </div>

          {/* Results Panel */}
          <div className="w-1/2 p-6 overflow-y-auto">
            {review ? (
              <div className="space-y-6">
                {/* Overall Assessment */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">Overall Assessment</h3>
                    <span className={`text-2xl font-bold ${getQualityScoreColor(review.qualityScore)}`}>
                      {review.qualityScore}/10
                    </span>
                  </div>
                  <p className="text-gray-700 text-sm">{review.assessment}</p>
                </div>

                {/* Issues */}
                {review.issues.length > 0 && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Issues Found</h3>
                    <div className="space-y-3">
                      {review.issues.map((issue, index) => {
                        const SeverityIcon = severityIcons[issue.severity];
                        return (
                          <div key={index} className="border rounded-lg p-3">
                            <div className="flex items-start space-x-2">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${severityColors[issue.severity]}`}>
                                <SeverityIcon className="w-3 h-3 mr-1" />
                                {issue.severity}
                              </span>
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900 text-sm">{issue.type}</h4>
                                {issue.lineNumber && (
                                  <p className="text-xs text-gray-500">Line {issue.lineNumber}</p>
                                )}
                                <p className="text-gray-700 text-sm mt-1">{issue.description}</p>
                                <p className="text-blue-600 text-sm mt-1">{issue.suggestion}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Strengths */}
                {review.strengths.length > 0 && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Strengths</h3>
                    <div className="bg-green-50 rounded-lg p-3">
                      <ul className="space-y-1">
                        {review.strengths.map((strength, index) => (
                          <li key={index} className="text-green-700 text-sm flex items-start">
                            <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                            {strength}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {review.suggestions.length > 0 && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Improvement Suggestions</h3>
                    <div className="space-y-3">
                      {review.suggestions.map((suggestion, index) => (
                        <div key={index} className="border-l-4 border-blue-500 pl-3">
                          <h4 className="font-medium text-gray-900 text-sm">{suggestion.category}</h4>
                          <p className="text-gray-700 text-sm mt-1">{suggestion.description}</p>
                          {suggestion.example && (
                            <div className="mt-2">
                              <SyntaxHighlighter
                                language={language}
                                style={vscDarkPlus}
                                className="text-xs"
                                customStyle={{ fontSize: '12px', padding: '8px' }}
                              >
                                {suggestion.example}
                              </SyntaxHighlighter>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Improved Code */}
                {review.improvedCode && (
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Suggested Improvements</h3>
                    <div className="border rounded-lg overflow-hidden">
                      <SyntaxHighlighter
                        language={language}
                        style={vscDarkPlus}
                        className="text-sm"
                      >
                        {review.improvedCode}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-between pt-4">
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Review New Code
                  </button>
                  <button
                    onClick={onClose}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Code className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Enter your code and click "Review Code" to get started</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};