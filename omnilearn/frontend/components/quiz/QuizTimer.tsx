'use client';

import { useEffect, useState } from 'react';
import { ClockIcon } from '@heroicons/react/24/outline';

interface QuizTimerProps {
  timeRemaining: number; // in seconds
}

export default function QuizTimer({ timeRemaining }: QuizTimerProps) {
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    setIsUrgent(timeRemaining <= 300); // Last 5 minutes
  }, [timeRemaining]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = (): string => {
    if (timeRemaining <= 60) return 'text-red-600 bg-red-100'; // Last minute
    if (timeRemaining <= 300) return 'text-orange-600 bg-orange-100'; // Last 5 minutes
    if (timeRemaining <= 600) return 'text-yellow-600 bg-yellow-100'; // Last 10 minutes
    return 'text-blue-600 bg-blue-100';
  };

  return (
    <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${getTimerColor()} ${
      isUrgent ? 'animate-pulse' : ''
    }`}>
      <ClockIcon className="h-5 w-5" />
      <span className="font-mono font-semibold text-sm">
        {formatTime(timeRemaining)}
      </span>
      {timeRemaining <= 60 && (
        <span className="text-xs font-medium animate-bounce">
          URGENT!
        </span>
      )}
    </div>
  );
}