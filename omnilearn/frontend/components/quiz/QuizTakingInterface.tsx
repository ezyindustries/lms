'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Quiz, QuizAttempt, quizService } from '../../services/quiz.service';
import QuizTimer from './QuizTimer';
import QuizNavigation from './QuizNavigation';
import QuestionRenderer from './QuestionRenderer';
import { Button } from '../ui/Button';
import { 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface QuizTakingInterfaceProps {
  quiz: Quiz;
  attempt: QuizAttempt;
  onQuizComplete: (results: any) => void;
  onBackToCourse: () => void;
}

export default function QuizTakingInterface({
  quiz,
  attempt: initialAttempt,
  onQuizComplete,
  onBackToCourse
}: QuizTakingInterfaceProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [questionId: string]: any }>({});
  const [attempt, setAttempt] = useState(initialAttempt);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [suspiciousActivity, setSuspiciousActivity] = useState<string[]>([]);
  const [questionTimes, setQuestionTimes] = useState<{ [questionId: string]: number }>({});

  const autoSaveIntervalRef = useRef<NodeJS.Timeout>();
  const questionStartTimeRef = useRef<number>(Date.now());
  const warningTimeoutRef = useRef<NodeJS.Timeout>();

  // Get questions in the order they should appear
  const orderedQuestions = quiz.questions.sort((a, b) => {
    if (attempt.questionOrder) {
      const aIndex = attempt.questionOrder.indexOf(a.id);
      const bIndex = attempt.questionOrder.indexOf(b.id);
      return aIndex - bIndex;
    }
    return a.sortOrder - b.sortOrder;
  });

  const currentQuestion = orderedQuestions[currentQuestionIndex];

  // Initialize timer
  useEffect(() => {
    const calculateTimeRemaining = () => {
      const startTime = new Date(attempt.startedAt).getTime();
      const currentTime = Date.now();
      const timeLimit = quiz.timeLimitMinutes * 60 * 1000;
      const elapsed = currentTime - startTime;
      return Math.max(0, Math.floor((timeLimit - elapsed) / 1000));
    };

    setTimeRemaining(calculateTimeRemaining());

    const timer = setInterval(() => {
      const remaining = calculateTimeRemaining();
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        handleTimeUp();
      } else if (remaining <= 300 && !showWarning) { // 5 minutes warning
        setShowWarning(true);
        setWarningMessage('5 minutes remaining!');
        warningTimeoutRef.current = setTimeout(() => setShowWarning(false), 5000);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
      }
    };
  }, [attempt.startedAt, quiz.timeLimitMinutes]);

  // Auto-save functionality
  useEffect(() => {
    autoSaveIntervalRef.current = setInterval(() => {
      autoSaveCurrentAnswer();
    }, 30000); // Auto-save every 30 seconds

    return () => {
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current);
      }
    };
  }, [currentQuestion?.id, answers]);

  // Track question viewing time
  useEffect(() => {
    questionStartTimeRef.current = Date.now();
    
    return () => {
      if (currentQuestion) {
        const timeSpent = Date.now() - questionStartTimeRef.current;
        setQuestionTimes(prev => ({
          ...prev,
          [currentQuestion.id]: (prev[currentQuestion.id] || 0) + timeSpent
        }));
      }
    };
  }, [currentQuestion?.id]);

  // Fullscreen and anti-cheating measures
  useEffect(() => {
    const enableFullScreen = async () => {
      try {
        await document.documentElement.requestFullscreen();
        setIsFullScreen(true);
      } catch (error) {
        console.warn('Could not enable fullscreen:', error);
      }
    };

    const handleFullScreenChange = () => {
      const isNowFullScreen = !!document.fullscreenElement;
      setIsFullScreen(isNowFullScreen);
      
      if (!isNowFullScreen && !isSubmitting) {
        setSuspiciousActivity(prev => [...prev, `Exited fullscreen at ${new Date().toLocaleTimeString()}`]);
        setShowWarning(true);
        setWarningMessage('Please return to fullscreen mode');
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && !isSubmitting) {
        setSuspiciousActivity(prev => [...prev, `Tab switched at ${new Date().toLocaleTimeString()}`]);
        setShowWarning(true);
        setWarningMessage('Tab switching detected!');
      }
    };

    const handleContextMenu = (e: Event) => {
      e.preventDefault();
      setSuspiciousActivity(prev => [...prev, `Right-click attempt at ${new Date().toLocaleTimeString()}`]);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent common cheating key combinations
      if (
        (e.ctrlKey || e.metaKey) && 
        (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 'a' || e.key === 'f')
      ) {
        e.preventDefault();
        setSuspiciousActivity(prev => [...prev, `Blocked ${e.key} key combination at ${new Date().toLocaleTimeString()}`]);
      }
      
      // Prevent F12, F5, etc.
      if ([112, 116, 123].includes(e.keyCode)) {
        e.preventDefault();
      }
    };

    enableFullScreen();
    
    document.addEventListener('fullscreenchange', handleFullScreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullScreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting]);

  const autoSaveCurrentAnswer = useCallback(async () => {
    if (!currentQuestion || !answers[currentQuestion.id]) return;

    try {
      await quizService.autoSaveAnswer(attempt.id, {
        questionId: currentQuestion.id,
        ...answers[currentQuestion.id],
        timeSpent: Math.floor((questionTimes[currentQuestion.id] || 0) / 1000)
      });
    } catch (error) {
      console.warn('Auto-save failed:', error);
    }
  }, [attempt.id, currentQuestion, answers, questionTimes]);

  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleSubmitAnswer = async (questionId: string, answer: any) => {
    try {
      const timeSpent = Math.floor((questionTimes[questionId] || 0) / 1000);
      
      await quizService.submitAnswer(attempt.id, {
        questionId,
        ...answer,
        timeSpent
      });

      // Update local answers
      setAnswers(prev => ({
        ...prev,
        [questionId]: answer
      }));

    } catch (error) {
      console.error('Error submitting answer:', error);
      setShowWarning(true);
      setWarningMessage('Failed to save answer. Please try again.');
    }
  };

  const handleNavigateToQuestion = (index: number) => {
    autoSaveCurrentAnswer();
    setCurrentQuestionIndex(index);
  };

  const handleNextQuestion = () => {
    autoSaveCurrentAnswer();
    if (currentQuestionIndex < orderedQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    autoSaveCurrentAnswer();
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleTimeUp = async () => {
    setIsSubmitting(true);
    try {
      const results = await quizService.submitQuiz(attempt.id, {
        feedback: 'Auto-submitted due to time limit',
        earlySubmission: false
      });
      
      // Exit fullscreen
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      
      onQuizComplete(results);
    } catch (error) {
      console.error('Error auto-submitting quiz:', error);
      setShowWarning(true);
      setWarningMessage('Failed to auto-submit quiz. Please contact support.');
    }
  };

  const handleSubmitQuiz = async () => {
    const unansweredQuestions = orderedQuestions.filter(q => !answers[q.id]);
    
    if (unansweredQuestions.length > 0) {
      const confirmed = window.confirm(
        `You have ${unansweredQuestions.length} unanswered question(s). Are you sure you want to submit?`
      );
      if (!confirmed) return;
    }

    const finalConfirm = window.confirm(
      'Are you sure you want to submit your quiz? This action cannot be undone.'
    );
    if (!finalConfirm) return;

    setIsSubmitting(true);
    
    try {
      // Submit current answer first
      if (currentQuestion && answers[currentQuestion.id]) {
        await handleSubmitAnswer(currentQuestion.id, answers[currentQuestion.id]);
      }

      const results = await quizService.submitQuiz(attempt.id, {
        feedback: suspiciousActivity.length > 0 ? 
          `Suspicious activities detected: ${suspiciousActivity.join('; ')}` : 
          undefined,
        earlySubmission: timeRemaining > 0
      });

      // Exit fullscreen
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }

      onQuizComplete(results);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      setShowWarning(true);
      setWarningMessage('Failed to submit quiz. Please try again.');
      setIsSubmitting(false);
    }
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).length;
  };

  const getProgressPercentage = () => {
    return (getAnsweredCount() / orderedQuestions.length) * 100;
  };

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Questions Available</h2>
          <Button onClick={onBackToCourse}>Back to Course</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Warning Modal */}
      {showWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <ExclamationTriangleIcon className="h-8 w-8 text-red-500" />
              <h3 className="text-lg font-semibold text-gray-900">Warning</h3>
            </div>
            <p className="text-gray-600 mb-4">{warningMessage}</p>
            <Button 
              onClick={() => setShowWarning(false)}
              className="w-full"
            >
              Understood
            </Button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{quiz.title}</h1>
            <p className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} of {orderedQuestions.length}
            </p>
          </div>
          
          <div className="flex items-center space-x-6">
            {/* Progress */}
            <div className="text-sm text-gray-600">
              <span className="font-medium">{getAnsweredCount()}</span> / {orderedQuestions.length} answered
            </div>
            
            {/* Timer */}
            <QuizTimer timeRemaining={timeRemaining} />
            
            {/* Fullscreen Status */}
            {!isFullScreen && (
              <div className="flex items-center space-x-2 text-red-600">
                <ExclamationTriangleIcon className="h-5 w-5" />
                <span className="text-sm">Not Fullscreen</span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${getProgressPercentage()}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Navigation Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 h-screen overflow-y-auto">
          <QuizNavigation
            questions={orderedQuestions}
            currentQuestionIndex={currentQuestionIndex}
            answers={answers}
            onNavigateToQuestion={handleNavigateToQuestion}
          />
          
          {/* Submit Button */}
          <div className="p-4 border-t border-gray-200">
            <Button
              onClick={handleSubmitQuiz}
              disabled={isSubmitting}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <QuestionRenderer
              question={currentQuestion}
              answer={answers[currentQuestion.id]}
              onAnswerChange={(answer) => handleAnswerChange(currentQuestion.id, answer)}
              onSubmitAnswer={(answer) => handleSubmitAnswer(currentQuestion.id, answer)}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={orderedQuestions.length}
            />

            {/* Navigation Controls */}
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
              >
                Previous
              </Button>
              
              <Button
                onClick={handleNextQuestion}
                disabled={currentQuestionIndex === orderedQuestions.length - 1}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Suspicious Activity Log (for debugging/admin) */}
      {suspiciousActivity.length > 0 && process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-red-100 border border-red-300 rounded p-2 text-xs max-w-sm">
          <div className="font-semibold text-red-800">Suspicious Activities:</div>
          {suspiciousActivity.slice(-3).map((activity, index) => (
            <div key={index} className="text-red-700">{activity}</div>
          ))}
        </div>
      )}
    </div>
  );
}