'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import '@videojs/themes/dist/sea/index.css';
import { useQuery, useMutation } from '@tanstack/react-query';
import { lessonsService, UpdateProgressDto } from '../../services/lessons.service';
import { Loader2, AlertCircle } from 'lucide-react';

interface VideoPlayerProps {
  lessonId: string;
  videoUrl: string;
  initialProgress?: number;
  onProgressUpdate?: (progress: number) => void;
  onComplete?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  lessonId,
  videoUrl,
  initialProgress = 0,
  onProgressUpdate,
  onComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<videojs.Player | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedProgress = useRef<number>(0);

  // Get initial progress
  const { data: progress } = useQuery({
    queryKey: ['lesson-progress', lessonId],
    queryFn: () => lessonsService.getProgress(lessonId),
    enabled: !!lessonId,
  });

  // Update progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: (data: UpdateProgressDto) => 
      lessonsService.updateProgress(lessonId, data),
    onError: (error) => {
      console.error('Failed to save progress:', error);
    },
  });

  // Complete lesson mutation
  const completeLessonMutation = useMutation({
    mutationFn: () => lessonsService.completeLesson(lessonId),
    onSuccess: () => {
      onComplete?.();
    },
  });

  // Save progress to backend
  const saveProgress = useCallback((currentTime: number, duration: number) => {
    if (!duration || duration === 0) return;
    
    const progressPercentage = Math.round((currentTime / duration) * 100);
    
    // Only save if progress changed significantly (at least 1%)
    if (Math.abs(progressPercentage - lastSavedProgress.current) < 1) return;
    
    lastSavedProgress.current = progressPercentage;
    
    updateProgressMutation.mutate({
      currentPosition: currentTime,
      totalDuration: duration,
      progressPercentage,
      watchTime: currentTime,
    });

    onProgressUpdate?.(progressPercentage);

    // Auto-complete at 90%
    if (progressPercentage >= 90 && progress?.status !== 'completed') {
      completeLessonMutation.mutate();
    }
  }, [updateProgressMutation, completeLessonMutation, onProgressUpdate, progress?.status]);

  useEffect(() => {
    if (!videoRef.current) return;

    // Initialize Video.js player
    const player = videojs(videoRef.current, {
      controls: true,
      responsive: true,
      fluid: true,
      playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
      controlBar: {
        playToggle: { order: 0 },
        volumePanel: { inline: false, order: 1 },
        currentTimeDisplay: { order: 2 },
        timeDivider: { order: 3 },
        durationDisplay: { order: 4 },
        progressControl: { order: 5 },
        playbackRateMenuButton: {
          order: 6,
          playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
        },
        remainingTimeDisplay: { order: 7 },
        pictureInPictureToggle: { order: 8 },
        fullscreenToggle: { order: 9 },
      },
      sources: [{
        src: videoUrl,
        type: 'video/mp4',
      }],
    });

    playerRef.current = player;

    // Set theme
    player.addClass('vjs-theme-sea');

    // Player ready event
    player.ready(() => {
      setIsReady(true);
      
      // Resume from last position
      const lastPosition = progress?.lastWatchedPosition || initialProgress;
      if (lastPosition > 0) {
        player.currentTime(lastPosition);
      }
    });

    // Error handling
    player.on('error', () => {
      const error = player.error();
      setError(error?.message || 'Failed to load video');
    });

    // Progress tracking
    player.on('play', () => {
      // Start progress tracking interval
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      
      progressIntervalRef.current = setInterval(() => {
        const currentTime = player.currentTime();
        const duration = player.duration();
        
        if (!isNaN(currentTime) && !isNaN(duration)) {
          saveProgress(currentTime, duration);
        }
      }, 10000); // Save every 10 seconds
    });

    // Pause progress tracking
    player.on('pause', () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        
        // Save current progress immediately
        const currentTime = player.currentTime();
        const duration = player.duration();
        
        if (!isNaN(currentTime) && !isNaN(duration)) {
          saveProgress(currentTime, duration);
        }
      }
    });

    // Save progress on video end
    player.on('ended', () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      
      const duration = player.duration();
      if (!isNaN(duration)) {
        saveProgress(duration, duration);
      }
    });

    // Keyboard shortcuts
    const handleKeyboard = (e: KeyboardEvent) => {
      if (!player) return;
      
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          player.paused() ? player.play() : player.pause();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          player.currentTime(Math.max(0, player.currentTime() - 10));
          break;
        case 'ArrowRight':
          e.preventDefault();
          player.currentTime(Math.min(player.duration(), player.currentTime() + 10));
          break;
        case 'ArrowUp':
          e.preventDefault();
          player.volume(Math.min(1, player.volume() + 0.1));
          break;
        case 'ArrowDown':
          e.preventDefault();
          player.volume(Math.max(0, player.volume() - 0.1));
          break;
        case 'f':
          e.preventDefault();
          player.isFullscreen() ? player.exitFullscreen() : player.requestFullscreen();
          break;
        case 'm':
          e.preventDefault();
          player.muted(!player.muted());
          break;
      }
    };

    window.addEventListener('keydown', handleKeyboard);

    // Cleanup
    return () => {
      window.removeEventListener('keydown', handleKeyboard);
      
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      
      if (player) {
        // Save final progress
        const currentTime = player.currentTime();
        const duration = player.duration();
        
        if (!isNaN(currentTime) && !isNaN(duration)) {
          saveProgress(currentTime, duration);
        }
        
        player.dispose();
      }
    };
  }, [videoUrl, progress?.lastWatchedPosition, initialProgress, saveProgress]);

  // Basic video download prevention
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'VIDEO') {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-gray-100 rounded-lg">
        <AlertCircle className="w-12 h-12 text-red-500 mb-2" />
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative w-full bg-black rounded-lg overflow-hidden">
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-75 z-10">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
      )}
      <div data-vjs-player>
        <video
          ref={videoRef}
          className="video-js vjs-big-play-centered vjs-16-9"
          playsInline
          preload="auto"
        />
      </div>
    </div>
  );
};