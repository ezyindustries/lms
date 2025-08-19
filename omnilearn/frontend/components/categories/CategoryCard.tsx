'use client';

import { Category } from '@/services/categories.service';
import Link from 'next/link';
import { Book, ChevronRight } from 'lucide-react';

interface CategoryCardProps {
  category: Category;
  className?: string;
  showCourseCount?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function CategoryCard({ 
  category, 
  className = '',
  showCourseCount = true,
  size = 'md'
}: CategoryCardProps) {
  const sizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  return (
    <Link
      href={`/courses?category=${category.id}`}
      className={`group block bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 ${sizeClasses[size]} ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Category Icon */}
          <div 
            className={`${iconSizes[size]} rounded-lg flex items-center justify-center text-white font-semibold`}
            style={{ backgroundColor: category.color || '#3B82F6' }}
          >
            {category.icon ? (
              <span className={`${textSizes[size]}`}>{category.icon}</span>
            ) : (
              <Book className={`${size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-6 h-6' : 'w-8 h-8'} text-white`} />
            )}
          </div>

          {/* Category Info */}
          <div className="flex-1 min-w-0">
            <h3 className={`font-semibold text-gray-900 group-hover:text-blue-600 transition-colors ${textSizes[size]}`}>
              {category.name}
            </h3>
            {category.description && size !== 'sm' && (
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {category.description}
              </p>
            )}
            {showCourseCount && (
              <div className="flex items-center mt-2 text-sm text-gray-500">
                <Book className="w-4 h-4 mr-1" />
                <span>
                  {category.courseCount} {category.courseCount === 1 ? 'course' : 'courses'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Arrow */}
        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
      </div>

      {/* Featured badge */}
      {category.isFeatured && (
        <div className="mt-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Featured
          </span>
        </div>
      )}
    </Link>
  );
}