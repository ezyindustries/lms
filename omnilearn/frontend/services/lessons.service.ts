import api from './api';

export interface LessonProgress {
  id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  watchTime: number;
  lastWatchedPosition?: number;
  viewCount: number;
  completedAt?: Date;
  startedAt: Date;
  lastAccessedAt: Date;
  notes?: Array<{
    timestamp: number;
    content: string;
    createdAt: Date;
  }>;
  bookmarks?: Array<{
    timestamp: number;
    title: string;
    createdAt: Date;
  }>;
}

export interface Lesson {
  id: string;
  title: string;
  slug: string;
  description?: string;
  courseId: string;
  type: 'video' | 'text' | 'pdf' | 'audio' | 'quiz' | 'assignment' | 'live_session';
  status: 'draft' | 'published' | 'archived';
  sortOrder: number;
  duration: number;
  videoUrl?: string;
  videoProvider?: string;
  content?: string;
  pdfUrl?: string;
  audioUrl?: string;
  thumbnailUrl?: string;
  attachments?: Array<{
    name: string;
    url: string;
    size: number;
    type: string;
  }>;
  resources?: Array<{
    title: string;
    url: string;
    type: string;
  }>;
  isFree: boolean;
  isPublished: boolean;
  isMandatory: boolean;
  viewCount: number;
  completionCount: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  progress?: LessonProgress;
}

export interface UpdateProgressDto {
  currentPosition?: number;
  totalDuration?: number;
  progressPercentage?: number;
  watchTime?: number;
  notes?: Array<{
    timestamp: number;
    content: string;
  }>;
  bookmarks?: Array<{
    timestamp: number;
    title: string;
  }>;
}

export interface CompleteLessonDto {
  feedback?: string;
}

export const lessonsService = {
  // Get lesson details with content URL
  getLesson: async (lessonId: string): Promise<Lesson> => {
    const response = await api.get(`/lessons/${lessonId}`);
    return response.data;
  },

  // Get user's progress for a lesson
  getProgress: async (lessonId: string): Promise<LessonProgress> => {
    const response = await api.get(`/lessons/${lessonId}/progress`);
    return response.data;
  },

  // Update progress
  updateProgress: async (
    lessonId: string,
    data: UpdateProgressDto
  ): Promise<LessonProgress> => {
    const response = await api.post(`/lessons/${lessonId}/progress`, data);
    return response.data;
  },

  // Mark lesson as completed
  completeLesson: async (
    lessonId: string,
    data: CompleteLessonDto = {}
  ): Promise<LessonProgress> => {
    const response = await api.post(`/lessons/${lessonId}/complete`, data);
    return response.data;
  },
};