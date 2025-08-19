'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { quizService, Quiz, QuizAttempt } from '../../../services/quiz.service';
import { useAuth } from '../../../hooks/useAuth';
import QuizIntroduction from '../../../components/quiz/QuizIntroduction';
import QuizTakingInterface from '../../../components/quiz/QuizTakingInterface';
import QuizResults from '../../../components/quiz/QuizResults';
import { Button } from '../../../components/ui/Button';

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentAttempt, setCurrentAttempt] = useState<QuizAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<'introduction' | 'taking' | 'results'>('introduction');

  const quizId = params.quizId as string;
  const enrollmentId = searchParams.get('enrollmentId');

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      setError(null);

      const [quizData, userAttempts] = await Promise.all([
        quizService.getQuiz(quizId, false), // Don't include correct answers during quiz taking
        quizService.getUserAttempts(quizId)
      ]);

      setQuiz(quizData);

      // Check for existing in-progress attempt
      const inProgressAttempt = userAttempts.find(attempt => attempt.status === 'in_progress');
      if (inProgressAttempt) {
        setCurrentAttempt(inProgressAttempt);
        setPhase('taking');
      }

      // Check if should show results from URL params
      const showResults = searchParams.get('showResults');
      const attemptId = searchParams.get('attemptId');
      if (showResults && attemptId) {
        const results = await quizService.getQuizResults(attemptId);
        setCurrentAttempt(results);
        setPhase('results');
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quiz');
      console.error('Error loading quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = async () => {
    if (!quiz || !enrollmentId) return;

    try {
      setLoading(true);
      const attempt = await quizService.startQuizAttempt(quiz.id, { enrollmentId });
      setCurrentAttempt(attempt);
      setPhase('taking');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start quiz');
      console.error('Error starting quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizComplete = (results: any) => {
    setCurrentAttempt(results);
    setPhase('results');
  };

  const handleRetakeQuiz = () => {
    setCurrentAttempt(null);
    setPhase('introduction');
  };

  const handleBackToCourse = () => {
    if (quiz?.courseId) {
      router.push(`/courses/${quiz.courseId}`);
    } else {
      router.push('/courses');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">{error}</div>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600 text-xl mb-4">Quiz not found</div>
          <Button onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {phase === 'introduction' && (
        <QuizIntroduction
          quiz={quiz}
          onStartQuiz={handleStartQuiz}
          onBackToCourse={handleBackToCourse}
          enrollmentId={enrollmentId}
        />
      )}

      {phase === 'taking' && currentAttempt && (
        <QuizTakingInterface
          quiz={quiz}
          attempt={currentAttempt}
          onQuizComplete={handleQuizComplete}
          onBackToCourse={handleBackToCourse}
        />
      )}

      {phase === 'results' && currentAttempt && (
        <QuizResults
          results={currentAttempt}
          quiz={quiz}
          onRetakeQuiz={handleRetakeQuiz}
          onBackToCourse={handleBackToCourse}
        />
      )}
    </div>
  );
}