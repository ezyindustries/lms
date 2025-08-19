'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Video,
  FileText,
  FileAudio,
  Monitor,
  CheckCircle,
  Clock,
  Lock,
  PlayCircle,
  ChevronRight,
  Loader2,
} from 'lucide-react';

// Mock data for now - replace with actual API call
const mockCourseLessons = {
  courseTitle: 'React Development Masterclass',
  lessons: [
    {
      id: '1',
      title: 'Introduction to React',
      type: 'video',
      duration: 15,
      isFree: true,
      progress: {
        status: 'completed',
        progressPercentage: 100,
      },
    },
    {
      id: '2',
      title: 'Setting Up Your Development Environment',
      type: 'video',
      duration: 20,
      isFree: true,
      progress: {
        status: 'in_progress',
        progressPercentage: 65,
      },
    },
    {
      id: '3',
      title: 'React Components Deep Dive',
      type: 'pdf',
      duration: 30,
      isFree: false,
      progress: {
        status: 'not_started',
        progressPercentage: 0,
      },
    },
    {
      id: '4',
      title: 'State Management with Hooks',
      type: 'video',
      duration: 45,
      isFree: false,
      progress: {
        status: 'not_started',
        progressPercentage: 0,
      },
    },
  ],
};

interface CourseLessonsPageProps {
  params: {
    courseId: string;
  };
}

export default function CourseLessonsPage({ params }: CourseLessonsPageProps) {
  const router = useRouter();
  const { courseId } = params;

  // In real implementation, fetch course lessons from API
  const { data: course, isLoading } = useQuery({
    queryKey: ['course-lessons', courseId],
    queryFn: async () => {
      // Replace with actual API call
      return mockCourseLessons;
    },
  });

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

  const getStatusIcon = (status: string, progressPercentage: number) => {
    if (status === 'completed') {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    } else if (status === 'in_progress') {
      return (
        <div className="relative">
          <Clock className="w-5 h-5 text-blue-500" />
          <span className="absolute -bottom-1 -right-1 text-xs bg-blue-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
            {progressPercentage}%
          </span>
        </div>
      );
    } else {
      return <PlayCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Course not found</h2>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Course header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{course.courseTitle}</h1>
          <p className="text-gray-600">
            {course.lessons.length} lessons • Track your progress below
          </p>
        </div>

        {/* Lessons list */}
        <div className="space-y-4">
          {course.lessons.map((lesson, index) => {
            const isLocked = !lesson.isFree && lesson.progress.status === 'not_started';
            
            return (
              <Link
                key={lesson.id}
                href={`/lessons/${lesson.id}?courseId=${courseId}`}
                className={`block ${isLocked ? 'pointer-events-none' : ''}`}
              >
                <div
                  className={`
                    bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow
                    ${isLocked ? 'opacity-60' : 'cursor-pointer'}
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center flex-1">
                      {/* Lesson number */}
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mr-4">
                        <span className="text-sm font-semibold">{index + 1}</span>
                      </div>

                      {/* Lesson info */}
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                          {getLessonIcon(lesson.type)}
                          <h3 className="ml-2 text-lg font-semibold">
                            {lesson.title}
                          </h3>
                          {lesson.isFree && (
                            <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                              Free
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {lesson.duration} minutes
                        </p>
                      </div>

                      {/* Status */}
                      <div className="flex items-center gap-4">
                        {isLocked ? (
                          <Lock className="w-5 h-5 text-gray-400" />
                        ) : (
                          getStatusIcon(lesson.progress.status, lesson.progress.progressPercentage)
                        )}
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  {lesson.progress.progressPercentage > 0 && (
                    <div className="mt-4 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${lesson.progress.progressPercentage}%` }}
                      />
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Course completion */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">Course Progress</h2>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Overall Progress</span>
              <span>
                {
                  course.lessons.filter(l => l.progress.status === 'completed').length
                } / {course.lessons.length} lessons completed
              </span>
            </div>
            <div className="bg-gray-200 rounded-full h-3">
              <div
                className="bg-green-500 h-3 rounded-full transition-all duration-300"
                style={{
                  width: `${
                    (course.lessons.filter(l => l.progress.status === 'completed').length /
                      course.lessons.length) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}