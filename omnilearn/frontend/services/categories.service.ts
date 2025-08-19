import { api } from './api';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  color?: string;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  courseCount: number;
  children?: Category[];
  parent?: Category;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryFilters {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  parentId?: string;
  includeCourseCount?: boolean;
  includeChildren?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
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

class CategoriesService {
  async getCategories(filters?: CategoryFilters): Promise<PaginatedResult<Category>> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const response = await api.get(`/categories?${params.toString()}`);
    return response.data;
  }

  async getCategoryTree(): Promise<Category[]> {
    const response = await api.get('/categories/tree');
    return response.data;
  }

  async getCategoriesWithCounts(): Promise<Category[]> {
    const response = await api.get('/categories/with-counts');
    return response.data;
  }

  async getCategoryById(id: string): Promise<Category> {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  }

  async getCategoryBySlug(slug: string): Promise<Category> {
    const response = await api.get(`/categories/slug/${slug}`);
    return response.data;
  }
}

export const categoriesService = new CategoriesService();