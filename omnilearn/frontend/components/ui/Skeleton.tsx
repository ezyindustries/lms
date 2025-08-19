import React from 'react';
import { cn } from '../../utils/cn';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-gray-200',
        className
      )}
      {...props}
    />
  );
};

export const SkeletonText: React.FC<SkeletonProps> = ({ className, ...props }) => {
  return (
    <div className={cn('space-y-2', className)} {...props}>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
};

export const LessonPlayerSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header skeleton */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Skeleton className="w-8 h-8 rounded-md mr-4" />
              <Skeleton className="w-48 h-6" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="w-24 h-4" />
              <div className="flex gap-2">
                <Skeleton className="w-8 h-8 rounded-md" />
                <Skeleton className="w-8 h-8 rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Player section */}
          <div className="lg:col-span-3">
            <Skeleton className="w-full aspect-video rounded-lg" />
            
            {/* Lesson info */}
            <div className="mt-6 bg-white rounded-lg p-6 shadow-sm">
              <Skeleton className="w-48 h-6 mb-4" />
              <SkeletonText />
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <Skeleton className="w-32 h-5 mb-4" />
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Skeleton className="w-20 h-4" />
                  <Skeleton className="w-16 h-4" />
                </div>
                <div className="flex justify-between">
                  <Skeleton className="w-20 h-4" />
                  <Skeleton className="w-16 h-4" />
                </div>
                <div className="flex justify-between">
                  <Skeleton className="w-20 h-4" />
                  <Skeleton className="w-16 h-4" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};