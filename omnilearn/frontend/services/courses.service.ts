import { api } from './api';

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  thumbnail?: string;
  previewVideo?: string;
  price: number;
  discountPrice?: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  totalLessons: number;
  averageRating: number;
  totalRatings: number;
  enrollmentCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  language?: string;
  tags?: string[];
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    bio?: string;
  };
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CoursePreview {
  title: string;
  description: string;
  shortDescription?: string;
  previewVideo?: string;
  thumbnail?: string;
  duration: number;
  totalLessons: number;
  learningOutcomes?: string[];
  requirements?: string[];
  targetAudience?: string[];
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
    bio?: string;
    avatar?: string;
    totalCourses?: number;
    totalStudents?: number;
  };
  sampleLessons: any[];
  recentReviews: any[];
  curriculum: {
    sectionTitle: string;
    lessons: {
      id: string;
      title: string;
      duration: number;
      isFree: boolean;
      type: string;
    }[];
  }[];
}

export interface CourseFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  level?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  language?: string;
  minDuration?: number;
  maxDuration?: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  tags?: string[];
  sortBy?: 'newest' | 'price' | 'rating' | 'students' | 'popularity';
  sortOrder?: 'ASC' | 'DESC';
}

export interface CourseSearchParams extends CourseFilters {
  query: string;
  includeInstructor?: boolean;
  includeDescription?: boolean;
  includeTags?: boolean;
  fuzzySearch?: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

class CoursesService {
  async getCourses(filters?: CourseFilters): Promise<PaginatedResult<Course>> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            params.append(key, value.join(','));
          } else {
            params.append(key, value.toString());
          }
        }
      });
    }

    const response = await api.get(`/courses?${params.toString()}`);
    return response.data;
  }

  async searchCourses(searchParams: CourseSearchParams): Promise<PaginatedResult<Course>> {
    const params = new URLSearchParams();
    
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          params.append(key, value.join(','));
        } else {
          params.append(key, value.toString());
        }
      }
    });

    const response = await api.get(`/courses/search?${params.toString()}`);
    return response.data;
  }

  async getFeaturedCourses(limit = 12): Promise<Course[]> {
    const response = await api.get(`/courses/featured?limit=${limit}`);
    return response.data;
  }

  async getPopularCourses(limit = 12): Promise<Course[]> {
    const response = await api.get(`/courses/popular?limit=${limit}`);
    return response.data;
  }

  async getTrendingCourses(limit = 12): Promise<Course[]> {
    const response = await api.get(`/courses/trending?limit=${limit}`);
    return response.data;
  }

  async getCourseById(id: string): Promise<Course> {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  }

  async getCourseBySlug(slug: string): Promise<Course> {
    const response = await api.get(`/courses/slug/${slug}`);
    return response.data;
  }

  async getCoursePreview(id: string): Promise<CoursePreview> {
    const response = await api.post(`/courses/${id}/preview`);
    return response.data;
  }

  async getRelatedCourses(id: string, limit = 6): Promise<Course[]> {
    const response = await api.get(`/courses/${id}/related?limit=${limit}`);
    return response.data;
  }
}

export const coursesService = new CoursesService();