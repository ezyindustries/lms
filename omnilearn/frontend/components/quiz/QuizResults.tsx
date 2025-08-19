'use client';

import { useState } from 'react';
import { Quiz, QuizResults as QuizResultsType } from '../../services/quiz.service';
import { Button } from '../ui/Button';
import { 
  CheckCircleIcon, 
  XCircleIcon, 
  ClockIcon,
  TrophyIcon,
  AcademicCapIcon,
  ChartBarIcon,
  InformationCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface QuizResultsProps {
  results: QuizResultsType;
  quiz: Quiz;
  onRetakeQuiz: () => void;
  onBackToCourse: () => void;
}

export default function QuizResults({ 
  results, 
  quiz, 
  onRetakeQuiz, 
  onBackToCourse 
}: QuizResultsProps) {
  const [showDetailedResults, setShowDetailedResults] = useState(false);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  const getScoreColor = (score: number): string => {
    if (score >= quiz.passingScore) {
      return 'text-green-600';
    } else if (score >= quiz.passingScore * 0.7) {
      return 'text-yellow-600';
    }
    return 'text-red-600';
  };

  const getGradeLabel = (score: number): string => {
    if (score >= 97) return 'A+';
    if (score >= 93) return 'A';
    if (score >= 90) return 'A-';
    if (score >= 87) return 'B+';
    if (score >= 83) return 'B';
    if (score >= 80) return 'B-';
    if (score >= 77) return 'C+';
    if (score >= 73) return 'C';
    if (score >= 70) return 'C-';
    if (score >= 67) return 'D+';
    if (score >= 60) return 'D';
    return 'F';
  };

  const canRetake = (): boolean => {
    return results.attemptNumber < quiz.maxAttempts;
  };

  const getResultIcon = () => {
    if (results.isPassed) {
      return <TrophyIcon className="h-16 w-16 text-yellow-500" />;
    }
    return <XCircleIcon className="h-16 w-16 text-red-500" />;
  };

  const getResultMessage = () => {
    if (results.isPassed) {
      return quiz.successMessage || "Congratulations! You passed the quiz.";
    }
    return quiz.failureMessage || "You did not meet the passing score. Please review the material and try again.";
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className={`px-8 py-6 ${
          results.isPassed 
            ? 'bg-gradient-to-r from-green-600 to-green-700' 
            : 'bg-gradient-to-r from-red-600 to-red-700'
        }`}>
          <div className="flex items-center justify-between text-white">
            <div>
              <h1 className="text-3xl font-bold">{quiz.title}</h1>
              <p className="text-lg opacity-90 mt-1">Quiz Results</p>
            </div>
            {getResultIcon()}
          </div>
        </div>

        {/* Main Results */}
        <div className="p-8">
          {/* Status Message */}
          <div className={`text-center p-6 rounded-lg mb-8 ${
            results.isPassed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className={`text-2xl font-bold mb-2 ${
              results.isPassed ? 'text-green-800' : 'text-red-800'
            }`}>
              {results.isPassed ? 'Quiz Passed!' : 'Quiz Not Passed'}
            </div>
            <p className={`text-lg ${
              results.isPassed ? 'text-green-700' : 'text-red-700'
            }`}>
              {getResultMessage()}
            </p>
          </div>

          {/* Score Overview */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <div className={`text-4xl font-bold mb-2 ${getScoreColor(results.score)}`}>
                {results.score.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">Overall Score</div>
              <div className={`text-lg font-semibold mt-1 ${getScoreColor(results.score)}`}>
                Grade: {getGradeLabel(results.score)}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {results.pointsEarned}
              </div>
              <div className="text-sm text-gray-600">Points Earned</div>
              <div className="text-sm text-gray-500 mt-1">
                out of {results.totalPoints}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {results.correctAnswers}
              </div>
              <div className="text-sm text-gray-600">Correct Answers</div>
              <div className="text-sm text-gray-500 mt-1">
                out of {results.correctAnswers + results.incorrectAnswers + results.unansweredQuestions}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <div className="text-3xl font-bold text-gray-600 mb-2">
                {formatTime(results.timeSpentSeconds)}
              </div>
              <div className="text-sm text-gray-600">Time Spent</div>
              <div className="text-sm text-gray-500 mt-1">
                Limit: {quiz.timeLimitMinutes}m
              </div>
            </div>
          </div>

          {/* Detailed Breakdown */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Correct Answers:</span>
                  <span className="font-medium text-green-600">{results.correctAnswers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Incorrect Answers:</span>
                  <span className="font-medium text-red-600">{results.incorrectAnswers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Unanswered Questions:</span>
                  <span className="font-medium text-gray-600">{results.unansweredQuestions}</span>
                </div>
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">Accuracy Rate:</span>
                    <span className="font-bold text-blue-600">
                      {((results.correctAnswers / (results.correctAnswers + results.incorrectAnswers + results.unansweredQuestions)) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quiz Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Attempt Number:</span>
                  <span className="font-medium">{results.attemptNumber} of {quiz.maxAttempts}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Passing Score:</span>
                  <span className="font-medium">{quiz.passingScore}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Quiz Type:</span>
                  <span className="font-medium capitalize">{quiz.type.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Completed At:</span>
                  <span className="font-medium text-sm">
                    {new Date(results.completedAt || results.updatedAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Results Toggle */}
          {quiz.allowReview && results.detailedResults && (
            <div className="mb-8">
              <Button
                onClick={() => setShowDetailedResults(!showDetailedResults)}
                variant="outline"
                className="w-full"
              >
                <ChartBarIcon className="h-5 w-5 mr-2" />
                {showDetailedResults ? 'Hide' : 'Show'} Detailed Question Review
              </Button>
            </div>
          )}

          {/* Detailed Question Review */}
          {showDetailedResults && quiz.allowReview && results.detailedResults && (
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Question by Question Review</h3>
              <div className="space-y-6">
                {results.detailedResults.map((detail, index) => (
                  <div key={detail.questionId} className="bg-gray-50 rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="w-8 h-8 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </span>
                        <div className="flex items-center space-x-2">
                          {detail.isCorrect ? (
                            <CheckCircleIcon className="h-6 w-6 text-green-600" />
                          ) : (
                            <XCircleIcon className="h-6 w-6 text-red-600" />
                          )}
                          <span className={`font-medium ${
                            detail.isCorrect ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {detail.isCorrect ? 'Correct' : 'Incorrect'}
                          </span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {detail.pointsEarned} points • {formatTime(detail.timeSpent)}
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="font-medium text-gray-900 mb-2">Question:</div>
                      <div className="text-gray-700">{detail.question}</div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-sm font-medium text-gray-600 mb-1">Your Answer:</div>
                        <div className={`p-3 rounded ${
                          detail.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {detail.userAnswer || 'No answer provided'}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-600 mb-1">Correct Answer:</div>
                        <div className="p-3 bg-green-100 text-green-800 rounded">
                          {detail.correctAnswer}
                        </div>
                      </div>
                    </div>

                    {detail.explanation && (
                      <div className="bg-blue-50 border border-blue-200 rounded p-3">
                        <div className="flex items-start space-x-2">
                          <InformationCircleIcon className="h-5 w-5 text-blue-600 mt-0.5" />
                          <div>
                            <div className="text-sm font-medium text-blue-900 mb-1">Explanation:</div>
                            <div className="text-sm text-blue-800">{detail.explanation}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={onBackToCourse}
              variant="outline"
              className="px-8 py-3"
            >
              <AcademicCapIcon className="h-5 w-5 mr-2" />
              Back to Course
            </Button>

            {canRetake() && (
              <Button
                onClick={onRetakeQuiz}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
              >
                <ArrowPathIcon className="h-5 w-5 mr-2" />
                Retake Quiz
                <span className="ml-2 text-sm opacity-75">
                  ({quiz.maxAttempts - results.attemptNumber} attempts left)
                </span>
              </Button>
            )}
          </div>

          {/* Additional Information */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-center text-sm text-gray-600">
              {results.isPassed ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-center space-x-2 text-green-600">
                    <TrophyIcon className="h-5 w-5" />
                    <span className="font-medium">Quiz completed successfully!</span>
                  </div>
                  {quiz.type === 'graded' && (
                    <div>This score will be recorded in your gradebook.</div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div>You need {quiz.passingScore}% to pass this quiz.</div>
                  {canRetake() && (
                    <div>Review the course material and try again when ready.</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}