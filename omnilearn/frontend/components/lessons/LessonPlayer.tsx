'use client';

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { lessonsService, Lesson } from '../../services/lessons.service';
import { VideoPlayer } from './VideoPlayer';
import { PDFViewer } from './PDFViewer';
import { LessonPlayerSkeleton } from '../ui/Skeleton';
import { useErrorHandler } from '../../hooks/useErrorHandler';
import {
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Clock,
  FileText,
  Video,
  FileAudio,
  Monitor,
  RefreshCw,
} from 'lucide-react';

interface LessonPlayerProps {
  lessonId: string;
  courseId?: string;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lessonId,
  courseId,
}) => {
  const router = useRouter();
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const { error: errorState, handleError, retry, isRetrying } = useErrorHandler();

  // Fetch lesson data
  const {
    data: lesson,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: () => lessonsService.getLesson(lessonId),
    enabled: !!lessonId,
    onError: handleError,
  });

  // Handle progress update
  const handleProgressUpdate = (progress: number) => {
    // You can add any additional logic here
    console.log(`Lesson progress: ${progress}%`);
  };

  // Handle lesson completion
  const handleLessonComplete = () => {
    setShowCompleteModal(true);
    setTimeout(() => setShowCompleteModal(false), 3000);
  };

  // Navigate to next/previous lesson
  const navigateToLesson = (direction: 'next' | 'prev') => {
    // This would need to be implemented based on your course structure
    // For now, we'll just show a placeholder
    console.log(`Navigate to ${direction} lesson`);
  };

  // Get lesson type icon
  const getLessonIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5" />;
      case 'pdf':
        return <FileText className="w-5 h-5" />;
      case 'audio':
        return <FileAudio className="w-5 h-5" />;
      case 'live_session':
        return <Monitor className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  // Loading state
  if (isLoading && !lesson) {
    return <LessonPlayerSkeleton />;
  }

  // Error state
  if ((error || errorState || !lesson) && !isRetrying) {
    const displayError = errorState || (error instanceof Error ? { message: error.message, isRetryable: true } : { message: 'Unknown error occurred', isRetryable: true });
    
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Failed to load lesson</h2>
          <p className="text-gray-600 mb-4">
            {displayError.message}
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => router.back()}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Go Back
            </button>
            {displayError.isRetryable && (
              <button
                onClick={() => retry(refetch)}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Retrying state
  if (isRetrying) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Retrying...</p>
        </div>
      </div>
    );
  }

  // Render appropriate player based on lesson type
  const renderPlayer = () => {
    switch (lesson.type) {
      case 'video':
        if (!lesson.videoUrl) {
          return (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <p>Video content not available</p>
            </div>
          );
        }
        return (
          <VideoPlayer
            lessonId={lessonId}
            videoUrl={lesson.videoUrl}
            initialProgress={lesson.progress?.lastWatchedPosition}
            onProgressUpdate={handleProgressUpdate}
            onComplete={handleLessonComplete}
          />
        );

      case 'pdf':
        if (!lesson.pdfUrl) {
          return (
            <div className="text-center py-12">
              <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <p>PDF content not available</p>
            </div>
          );
        }
        return (
          <PDFViewer
            lessonId={lessonId}
            pdfUrl={lesson.pdfUrl}
            initialPage={lesson.progress?.lastWatchedPosition}
            onProgressUpdate={handleProgressUpdate}
            onComplete={handleLessonComplete}
          />
        );

      case 'text':
        return (
          <div className="bg-white rounded-lg p-8 max-w-4xl mx-auto">
            <div
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: lesson.content || '' }}
            />
          </div>
        );

      case 'audio':
        return (
          <div className="text-center py-12">
            <FileAudio className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p>Audio player coming soon</p>
          </div>
        );

      case 'live_session':
        return (
          <div className="text-center py-12">
            <Monitor className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p>Live session viewer coming soon</p>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <p>Unsupported lesson type: {lesson.type}</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center min-w-0 flex-1">
              <button
                onClick={() => router.back()}
                className="mr-2 sm:mr-4 p-2 rounded-md hover:bg-gray-100 flex-shrink-0"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center min-w-0">
                <span className="flex-shrink-0">{getLessonIcon(lesson.type)}</span>
                <h1 className="ml-2 text-base sm:text-lg font-semibold truncate">{lesson.title}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {/* Progress indicator - hidden on mobile */}
              <div className="hidden sm:flex items-center text-sm text-gray-600">
                {lesson.progress?.status === 'completed' ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                    Completed
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 mr-1" />
                    {lesson.progress?.progressPercentage || 0}% Complete
                  </>
                )}
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  onClick={() => navigateToLesson('prev')}
                  className="p-1.5 sm:p-2 rounded-md hover:bg-gray-100"
                  aria-label="Previous lesson"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  onClick={() => navigateToLesson('next')}
                  className="p-1.5 sm:p-2 rounded-md hover:bg-gray-100"
                  aria-label="Next lesson"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Mobile progress indicator */}
          <div className="sm:hidden pb-2">
            <div className="flex items-center text-xs text-gray-600">
              {lesson.progress?.status === 'completed' ? (
                <>
                  <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                  Completed
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 mr-1" />
                  {lesson.progress?.progressPercentage || 0}% Complete
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-8">
          {/* Player section */}
          <div className="lg:col-span-3 order-1">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              {renderPlayer()}
            </div>

            {/* Lesson info */}
            {lesson.description && (
              <div className="mt-4 sm:mt-6 bg-white rounded-lg p-4 sm:p-6 shadow-sm">
                <h2 className="text-base sm:text-lg font-semibold mb-2 sm:mb-4">About this lesson</h2>
                <p className="text-sm sm:text-base text-gray-700">{lesson.description}</p>
              </div>
            )}

            {/* Resources - on mobile, show after stats */}
            {lesson.resources && lesson.resources.length > 0 && (
              <div className="mt-4 sm:mt-6 bg-white rounded-lg p-4 sm:p-6 shadow-sm order-3 lg:order-2">
                <h2 className="text-base sm:text-lg font-semibold mb-2 sm:mb-4">Resources</h2>
                <ul className="space-y-2">
                  {lesson.resources.map((resource, index) => (
                    <li key={index}>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center text-sm sm:text-base"
                      >
                        <FileText className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{resource.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar - on mobile, show after player */}
          <div className="lg:col-span-1 order-2 lg:order-3">
            {/* Lesson stats */}
            <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm mb-4 sm:mb-6">
              <h3 className="font-semibold mb-2 sm:mb-4 text-base sm:text-lg">Lesson Stats</h3>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Duration</span>
                  <span>{lesson.duration} mins</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Views</span>
                  <span>{lesson.viewCount}</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Completions</span>
                  <span>{lesson.completionCount}</span>
                </div>
              </div>
            </div>

            {/* Attachments */}
            {lesson.attachments && lesson.attachments.length > 0 && (
              <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm">
                <h3 className="font-semibold mb-2 sm:mb-4 text-base sm:text-lg">Attachments</h3>
                <ul className="space-y-2">
                  {lesson.attachments.map((attachment, index) => (
                    <li key={index}>
                      <a
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-xs sm:text-sm flex items-center"
                      >
                        <FileText className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{attachment.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Completion modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg p-6 sm:p-8 max-w-md w-full mx-auto animate-scale-in">
            <CheckCircle className="w-12 h-12 sm:w-16 sm:h-16 text-green-500 mx-auto mb-3 sm:mb-4" />
            <h2 className="text-xl sm:text-2xl font-bold text-center mb-2">
              Lesson Completed!
            </h2>
            <p className="text-sm sm:text-base text-gray-600 text-center">
              Great job! You've completed this lesson.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};