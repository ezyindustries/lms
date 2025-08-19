import api from './api';

export interface DashboardOverview {
  totalCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  publishedCourses: number;
  draftCourses: number;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    enrollments: number;
  }>;
  recentActivity: Array<{
    type: string;
    message: string;
    timestamp: Date;
    metadata?: any;
  }>;
  topCourses: Array<{
    id: string;
    title: string;
    enrollments: number;
    revenue: number;
    rating: number;
  }>;
}

export interface CourseAnalytics {
  courseId: string;
  courseTitle: string;
  totalEnrollments: number;
  activeStudents: number;
  completionRate: number;
  averageWatchTime: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  enrollmentTrends: Array<{
    month: string;
    enrollments: number;
  }>;
  lessonCompletionRates: Array<{
    lessonId: string;
    lessonTitle: string;
    completionRate: number;
  }>;
  quizPerformance: Array<{
    quizId: string;
    quizTitle: string;
    averageScore: number;
    attemptCount: number;
  }>;
}

export interface StudentProgress {
  studentId: string;
  studentName: string;
  studentEmail: string;
  enrolledAt: Date;
  progressPercentage: number;
  completedLessons: number;
  totalLessons: number;
  quizScores: Array<{
    quizId: string;
    quizTitle: string;
    score: number;
    attempts: number;
  }>;
  lastActivityAt: Date;
  timeSpent: number;
}

export interface Earnings {
  totalEarnings: number;
  pendingEarnings: number;
  paidEarnings: number;
  currentMonthEarnings: number;
  lastMonthEarnings: number;
  earningsGrowth: number;
  monthlyBreakdown: Array<{
    month: string;
    gross: number;
    commission: number;
    net: number;
  }>;
  courseEarnings: Array<{
    courseId: string;
    courseTitle: string;
    grossEarnings: number;
    netEarnings: number;
    enrollments: number;
  }>;
  payoutHistory: Array<{
    id: string;
    amount: number;
    status: string;
    requestedAt: Date;
    paidAt?: Date;
  }>;
}

export interface QuizAnalytics {
  quizId: string;
  title: string;
  totalAttempts: number;
  averageScore: number;
  passRate: number;
  questionPerformance: Array<{
    questionId: string;
    questionText: string;
    correctAnswers: number;
    totalAnswers: number;
    successRate: number;
  }>;
  scoreDistribution: Array<{
    range: string;
    count: number;
  }>;
  completionTimeStats: {
    average: number;
    median: number;
    fastest: number;
    slowest: number;
  };
}

export interface EngagementMetrics {
  courseId: string;
  dailyActiveUsers: Array<{
    date: string;
    activeUsers: number;
  }>;
  videoEngagement: Array<{
    lessonId: string;
    lessonTitle: string;
    averageWatchTime: number;
    completionRate: number;
    dropOffPoints: Array<{
      timestamp: number;
      percentage: number;
    }>;
  }>;
  discussionParticipation: {
    totalDiscussions: number;
    totalReplies: number;
    activeParticipants: number;
    avgRepliesPerDiscussion: number;
  };
  assignmentSubmissions: Array<{
    assignmentId: string;
    assignmentTitle: string;
    submissionRate: number;
    averageGrade: number;
  }>;
}

export interface CreateCourseDto {
  title: string;
  description: string;
  shortDescription?: string;
  categoryId?: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  discountPrice?: number;
  language?: string;
  tags?: string[];
  learningOutcomes?: string[];
  requirements?: string[];
  targetAudience?: string[];
  passingGrade?: number;
  certificateEnabled?: boolean;
}

export interface UpdateCourseDto {
  title?: string;
  description?: string;
  shortDescription?: string;
  categoryId?: string;
  level?: 'beginner' | 'intermediate' | 'advanced';
  price?: number;
  discountPrice?: number;
  language?: string;
  tags?: string[];
  learningOutcomes?: string[];
  requirements?: string[];
  targetAudience?: string[];
  passingGrade?: number;
  certificateEnabled?: boolean;
  status?: 'draft' | 'published' | 'archived';
}

export interface CreateLessonDto {
  title: string;
  description?: string;
  content: string;
  contentType: string;
  videoUrl?: string;
  pdfUrl?: string;
  duration?: number;
  order?: number;
  isFree?: boolean;
}

export interface CreateAnnouncementDto {
  title: string;
  content: string;
  sendEmail?: boolean;
  sendPush?: boolean;
  scheduledAt?: Date;
}

export interface MessageStudentsDto {
  subject: string;
  content: string;
  studentIds?: string[];
  sendToAll?: boolean;
  messageType?: string;
}

class InstructorService {
  // Dashboard APIs
  async getDashboardOverview(): Promise<DashboardOverview> {
    const response = await api.get('/instructor/dashboard/overview');
    return response.data;
  }

  async getCourseAnalytics(courseId: string): Promise<CourseAnalytics> {
    const response = await api.get(`/instructor/courses/${courseId}/analytics`);
    return response.data;
  }

  async getCourseStudents(courseId: string): Promise<StudentProgress[]> {
    const response = await api.get(`/instructor/courses/${courseId}/students`);
    return response.data;
  }

  async getEarnings(): Promise<Earnings> {
    const response = await api.get('/instructor/earnings');
    return response.data;
  }

  async getQuizAnalytics(quizId: string): Promise<QuizAnalytics> {
    const response = await api.get(`/instructor/quiz-analytics/${quizId}`);
    return response.data;
  }

  async getEngagementMetrics(courseId: string): Promise<EngagementMetrics> {
    const response = await api.get(`/instructor/engagement/${courseId}`);
    return response.data;
  }

  // Course Management APIs
  async getCourses(): Promise<any[]> {
    const response = await api.get('/instructor/courses');
    return response.data;
  }

  async createCourse(courseData: CreateCourseDto): Promise<any> {
    const response = await api.post('/instructor/courses', courseData);
    return response.data;
  }

  async updateCourse(courseId: string, courseData: UpdateCourseDto): Promise<any> {
    const response = await api.put(`/instructor/courses/${courseId}`, courseData);
    return response.data;
  }

  async deleteCourse(courseId: string): Promise<void> {
    await api.delete(`/instructor/courses/${courseId}`);
  }

  async createLesson(courseId: string, lessonData: CreateLessonDto): Promise<any> {
    const response = await api.post(`/instructor/courses/${courseId}/lessons`, lessonData);
    return response.data;
  }

  async updateLesson(lessonId: string, lessonData: Partial<CreateLessonDto>): Promise<any> {
    const response = await api.put(`/instructor/lessons/${lessonId}`, lessonData);
    return response.data;
  }

  async deleteLesson(lessonId: string): Promise<void> {
    await api.delete(`/instructor/lessons/${lessonId}`);
  }

  // Quiz Management APIs
  async createQuiz(courseId: string, quizData: any): Promise<any> {
    const response = await api.post('/instructor/quizzes', { ...quizData, courseId });
    return response.data;
  }

  async updateQuiz(quizId: string, quizData: any): Promise<any> {
    const response = await api.put(`/instructor/quizzes/${quizId}`, quizData);
    return response.data;
  }

  async deleteQuiz(quizId: string): Promise<void> {
    await api.delete(`/instructor/quizzes/${quizId}`);
  }

  // Communication APIs
  async createAnnouncement(courseId: string, announcementData: CreateAnnouncementDto): Promise<any> {
    const response = await api.post(`/instructor/courses/${courseId}/announcements`, announcementData);
    return response.data;
  }

  async messageStudents(courseId: string, messageData: MessageStudentsDto): Promise<any> {
    const response = await api.post(`/instructor/courses/${courseId}/students/message`, messageData);
    return response.data;
  }

  async gradeStudent(courseId: string, studentId: string, gradeData: any): Promise<any> {
    const response = await api.put(`/instructor/courses/${courseId}/students/${studentId}/grade`, gradeData);
    return response.data;
  }

  // Discussion Management APIs
  async getCourseDiscussions(courseId: string, page: number = 1, limit: number = 20): Promise<any> {
    const response = await api.get(`/instructor/courses/${courseId}/discussions`, {
      params: { page, limit }
    });
    return response.data;
  }

  async getReviews(courseId?: string, page: number = 1, limit: number = 20): Promise<any> {
    const params: any = { page, limit };
    if (courseId) params.courseId = courseId;
    
    const response = await api.get('/instructor/reviews', { params });
    return response.data;
  }

  // Student Management APIs
  async getAllStudents(): Promise<any[]> {
    const response = await api.get('/instructor/students');
    return response.data;
  }

  async getStudentDetails(studentId: string): Promise<any> {
    const response = await api.get(`/instructor/students/${studentId}`);
    return response.data;
  }

  // Analytics APIs
  async getAnalytics(timeframe: string = '30d'): Promise<any> {
    const response = await api.get(`/instructor/analytics`, {
      params: { timeframe }
    });
    return response.data;
  }

  async exportStudentData(courseId?: string): Promise<Blob> {
    const params: any = {};
    if (courseId) params.courseId = courseId;
    
    const response = await api.get('/instructor/export/students', {
      params,
      responseType: 'blob'
    });
    return response.data;
  }

  async exportAnalytics(timeframe: string = '30d'): Promise<Blob> {
    const response = await api.get('/instructor/export/analytics', {
      params: { timeframe },
      responseType: 'blob'
    });
    return response.data;
  }

  // Content Management APIs
  async uploadCourseImage(courseId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post(`/instructor/courses/${courseId}/upload/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.url;
  }

  async uploadLessonVideo(lessonId: string, file: File, onProgress?: (progress: number) => void): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post(`/instructor/lessons/${lessonId}/upload/video`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      }
    });
    return response.data.url;
  }

  async uploadLessonPDF(lessonId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post(`/instructor/lessons/${lessonId}/upload/pdf`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.url;
  }

  // Settings APIs
  async getInstructorProfile(): Promise<any> {
    const response = await api.get('/instructor/profile');
    return response.data;
  }

  async updateInstructorProfile(profileData: any): Promise<any> {
    const response = await api.put('/instructor/profile', profileData);
    return response.data;
  }

  async getPayoutSettings(): Promise<any> {
    const response = await api.get('/instructor/payout-settings');
    return response.data;
  }

  async updatePayoutSettings(settings: any): Promise<any> {
    const response = await api.put('/instructor/payout-settings', settings);
    return response.data;
  }

  async requestPayout(amount: number): Promise<any> {
    const response = await api.post('/instructor/request-payout', { amount });
    return response.data;
  }
}

export default new InstructorService();