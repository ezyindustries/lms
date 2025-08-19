'use client';

import { Course } from '@/services/courses.service';
import Image from 'next/image';
import Link from 'next/link';
import { Star, Clock, Users, Book, Heart } from 'lucide-react';
import { useState } from 'react';
import { trackCourseView, trackWishlistAdd, trackWishlistRemove } from '@/utils/analytics';

interface CourseCardProps {
  course: Course;
  showProgress?: boolean;
  progress?: number;
  className?: string;
}

export default function CourseCard({ 
  course, 
  showProgress = false, 
  progress = 0,
  className = '' 
}: CourseCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-1">
        {/* Full stars */}
        {Array.from({ length: fullStars }, (_, i) => (
          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        ))}
        {/* Half star */}
        {hasHalfStar && (
          <div className="relative">
            <Star className="w-4 h-4 text-gray-300" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            </div>
          </div>
        )}
        {/* Empty stars */}
        {Array.from({ length: emptyStars }, (_, i) => (
          <Star key={i} className="w-4 h-4 text-gray-300" />
        ))}
      </div>
    );
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newWishlistState = !isWishlisted;
    setIsWishlisted(newWishlistState);
    
    // Track wishlist action
    if (newWishlistState) {
      trackWishlistAdd(course.id, course.title);
    } else {
      trackWishlistRemove(course.id, course.title);
    }
    
    // TODO: Implement actual wishlist API call
  };

  const handleCourseClick = () => {
    trackCourseView(course.id, course.title);
  };

  return (
    <div className={`group relative bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 overflow-hidden ${className}`}>
      <Link href={`/courses/${course.slug}`} onClick={handleCourseClick}>
        {/* Thumbnail */}
        <div className="relative aspect-video bg-gray-200 overflow-hidden">
          {!imageError && course.thumbnail ? (
            <Image
              src={course.thumbnail}
              alt={course.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-200"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Book className="w-12 h-12 text-white opacity-80" />
            </div>
          )}
          
          {/* Duration badge */}
          <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
            {formatDuration(course.duration)}
          </div>

          {/* Featured/Trending badges */}
          {(course.isFeatured || course.isTrending) && (
            <div className="absolute top-2 left-2">
              {course.isFeatured && (
                <span className="inline-block bg-yellow-500 text-white text-xs px-2 py-1 rounded mb-1">
                  Featured
                </span>
              )}
              {course.isTrending && (
                <span className="inline-block bg-red-500 text-white text-xs px-2 py-1 rounded">
                  Trending
                </span>
              )}
            </div>
          )}

          {/* Wishlist button */}
          <button
            onClick={handleWishlistToggle}
            className="absolute top-2 right-12 bg-white bg-opacity-90 hover:bg-opacity-100 p-1.5 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
          >
            <Heart 
              className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} 
            />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Category */}
          {course.category && (
            <div className="text-xs text-blue-600 font-medium mb-1">
              {course.category.name}
            </div>
          )}

          {/* Title */}
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {course.title}
          </h3>

          {/* Instructor */}
          <p className="text-sm text-gray-600 mb-3">
            {course.instructor.firstName} {course.instructor.lastName}
          </p>

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{formatDuration(course.duration)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Book className="w-4 h-4" />
              <span>{course.totalLessons} lessons</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{course.enrollmentCount}</span>
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            {getRatingStars(course.averageRating)}
            <span className="text-sm font-medium text-gray-900">
              {course.averageRating.toFixed(1)}
            </span>
            <span className="text-sm text-gray-500">
              ({course.totalRatings} reviews)
            </span>
          </div>

          {/* Progress bar (if enrolled) */}
          {showProgress && (
            <div className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Progress</span>
                <span className="text-gray-900 font-medium">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {course.discountPrice ? (
                <>
                  <span className="text-lg font-bold text-gray-900">
                    {formatPrice(course.discountPrice)}
                  </span>
                  <span className="text-sm text-gray-500 line-through">
                    {formatPrice(course.price)}
                  </span>
                </>
              ) : (
                <span className="text-lg font-bold text-gray-900">
                  {course.price === 0 ? 'Free' : formatPrice(course.price)}
                </span>
              )}
            </div>
            
            {/* Level badge */}
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
              course.level === 'beginner' ? 'bg-green-100 text-green-800' :
              course.level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}