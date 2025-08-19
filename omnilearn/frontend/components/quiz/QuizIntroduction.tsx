'use client';

import { useState, useEffect } from 'react';
import { Quiz, quizService } from '../../services/quiz.service';
import { Button } from '../ui/Button';
import { 
  ClockIcon, 
  AcademicCapIcon, 
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

interface QuizIntroductionProps {
  quiz: Quiz;
  onStartQuiz: () => void;
  onBackToCourse: () => void;
  enrollmentId: string | null;
}

export default function QuizIntroduction({ 
  quiz, 
  onStartQuiz, 
  onBackToCourse, 
  enrollmentId 
}: QuizIntroductionProps) {
  const [userAttempts, setUserAttempts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [canStart, setCanStart] = useState(false);
  const [startMessage, setStartMessage] = useState('');

  useEffect(() => {
    loadUserAttempts();
  }, [quiz.id]);

  const loadUserAttempts = async () => {
    try {
      const attempts = await quizService.getUserAttempts(quiz.id);
      setUserAttempts(attempts);
      
      const availability = quizService.validateQuizAvailability(quiz);
      const attemptCheck = quizService.canStartNewAttempt(quiz, attempts);
      
      if (!availability.isAvailable) {
        setCanStart(false);
        setStartMessage(availability.reason || 'Quiz is not available');
      } else if (!attemptCheck.canStart) {
        setCanStart(false);
        setStartMessage(attemptCheck.reason || 'Cannot start new attempt');
      } else {
        setCanStart(true);
        setStartMessage(`You have ${attemptCheck.attemptsRemaining} attempt(s) remaining`);
      }
    } catch (error) {
      console.error('Error loading user attempts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} minutes`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 
      ? `${hours}h ${remainingMinutes}m` 
      : `${hours}h`;
  };

  const getQuizTypeColor = (type: string) => {
    switch (type) {
      case 'practice':
        return 'bg-blue-100 text-blue-800';
      case 'graded':
        return 'bg-yellow-100 text-yellow-800';
      case 'final_exam':
        return 'bg-red-100 text-red-800';
      case 'diagnostic':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getQuizTypeLabel = (type: string) => {
    switch (type) {
      case 'practice':
        return 'Practice Quiz';
      case 'graded':
        return 'Graded Quiz';
      case 'final_exam':
        return 'Final Exam';
      case 'diagnostic':
        return 'Diagnostic Test';
      default:
        return 'Quiz';
    }
  };

  if (!enrollmentId) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Enrollment Required
            </h2>
            <p className="text-gray-600 mb-6">
              You must be enrolled in this course to take this quiz.
            </p>
            <Button onClick={onBackToCourse}>
              Go to Course
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getQuizTypeColor(quiz.type)}`}>
                  {getQuizTypeLabel(quiz.type)}
                </span>
                {quiz.type === 'graded' && (
                  <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-medium">
                    Counts toward grade
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-bold text-white">{quiz.title}</h1>
              {quiz.description && (
                <p className="text-blue-100 mt-2">{quiz.description}</p>
              )}
            </div>
            <AcademicCapIcon className="h-16 w-16 text-blue-200" />
          </div>
        </div>

        {/* Quiz Info */}
        <div className="p-8">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Left Column - Quiz Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quiz Details</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <ClockIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <span className="text-sm text-gray-600">Time Limit:</span>
                    <span className="ml-2 font-medium">
                      {formatDuration(quiz.timeLimitMinutes)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <InformationCircleIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <span className="text-sm text-gray-600">Questions:</span>
                    <span className="ml-2 font-medium">{quiz.totalQuestions}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <span className="text-sm text-gray-600">Passing Score:</span>
                    <span className="ml-2 font-medium">{quiz.passingScore}%</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <InformationCircleIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <span className="text-sm text-gray-600">Max Attempts:</span>
                    <span className="ml-2 font-medium">
                      {quiz.maxAttempts === 1 ? '1 attempt' : `${quiz.maxAttempts} attempts`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <InformationCircleIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <span className="text-sm text-gray-600">Total Points:</span>
                    <span className="ml-2 font-medium">{quiz.totalPoints}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Your Progress */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h3>
              {loading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-600">Previous Attempts:</span>
                    <span className="ml-2 font-medium">
                      {userAttempts.filter(a => a.status === 'completed').length} / {quiz.maxAttempts}
                    </span>
                  </div>

                  {userAttempts.length > 0 && (
                    <div>
                      <span className="text-sm text-gray-600">Best Score:</span>
                      <span className="ml-2 font-medium">
                        {Math.max(...userAttempts.map(a => a.score || 0)).toFixed(1)}%
                      </span>
                    </div>
                  )}

                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                    <p className={`text-sm ${canStart ? 'text-blue-800' : 'text-red-800'}`}>
                      {startMessage}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
          {quiz.instructions && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Instructions</h3>
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="prose prose-sm max-w-none">
                  {quiz.instructions.split('\n').map((line, index) => (
                    <p key={index} className="mb-2 last:mb-0">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quiz Rules */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quiz Rules</h3>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start space-x-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>You have {formatDuration(quiz.timeLimitMinutes)} to complete this quiz</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>Your answers will be auto-saved as you progress</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>You can navigate between questions during the quiz</span>
                </li>
                {!quiz.allowReview && (
                  <li className="flex items-start space-x-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span>Once submitted, you cannot review your answers</span>
                  </li>
                )}
                {quiz.shuffleQuestions && (
                  <li className="flex items-start space-x-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span>Questions will appear in random order</span>
                  </li>
                )}
                {quiz.shuffleAnswers && (
                  <li className="flex items-start space-x-2">
                    <span className="text-yellow-600 mt-1">•</span>
                    <span>Answer choices will appear in random order</span>
                  </li>
                )}
                <li className="flex items-start space-x-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>Do not refresh your browser or navigate away during the quiz</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>The quiz will auto-submit when time expires</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={onBackToCourse}
            >
              Back to Course
            </Button>

            <div className="flex space-x-4">
              {canStart && (
                <Button
                  onClick={onStartQuiz}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
                  disabled={loading}
                >
                  {loading ? 'Starting...' : 'Start Quiz'}
                </Button>
              )}
            </div>
          </div>

          {/* Previous Attempts */}
          {userAttempts.length > 0 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Previous Attempts</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Attempt
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Score
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {userAttempts.map((attempt) => (
                      <tr key={attempt.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          Attempt {attempt.attemptNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <span className={`font-medium ${
                              attempt.isPassed ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {attempt.score?.toFixed(1) || 0}%
                            </span>
                            {attempt.isPassed && (
                              <CheckCircleIcon className="h-4 w-4 text-green-500 ml-2" />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            attempt.status === 'completed' 
                              ? 'bg-green-100 text-green-800'
                              : attempt.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {attempt.status === 'completed' ? 'Completed' : 
                             attempt.status === 'in_progress' ? 'In Progress' : 
                             'Timed Out'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(attempt.startedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}