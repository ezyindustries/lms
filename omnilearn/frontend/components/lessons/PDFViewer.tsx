'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import { useQuery, useMutation } from '@tanstack/react-query';
import { lessonsService, UpdateProgressDto } from '../../services/lessons.service';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Bookmark,
  Loader2,
  AlertCircle,
} from 'lucide-react';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

interface PDFViewerProps {
  lessonId: string;
  pdfUrl: string;
  initialPage?: number;
  onProgressUpdate?: (progress: number) => void;
  onComplete?: () => void;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({
  lessonId,
  pdfUrl,
  initialPage = 1,
  onProgressUpdate,
  onComplete,
}) => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastSavedPage = useRef<number>(0);
  const pagesViewed = useRef<Set<number>>(new Set());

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
  const saveProgress = useCallback((currentPage: number, totalPages: number) => {
    if (!totalPages || totalPages === 0) return;

    // Track viewed pages
    pagesViewed.current.add(currentPage);
    const uniquePagesViewed = pagesViewed.current.size;
    
    const progressPercentage = Math.round((uniquePagesViewed / totalPages) * 100);
    
    // Only save if page changed
    if (currentPage === lastSavedPage.current) return;
    
    lastSavedPage.current = currentPage;
    
    updateProgressMutation.mutate({
      currentPosition: currentPage,
      totalDuration: totalPages,
      progressPercentage,
    });

    onProgressUpdate?.(progressPercentage);

    // Auto-complete if all pages viewed
    if (uniquePagesViewed >= totalPages * 0.9 && progress?.status !== 'completed') {
      completeLessonMutation.mutate();
    }
  }, [updateProgressMutation, completeLessonMutation, onProgressUpdate, progress?.status]);

  // Handle document load success
  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setLoading(false);
    
    // Resume from last position
    const lastPage = progress?.lastWatchedPosition || initialPage;
    if (lastPage > 0 && lastPage <= numPages) {
      setPageNumber(lastPage);
    }
    
    // Initialize viewed pages
    if (progress?.lastWatchedPosition) {
      for (let i = 1; i <= progress.lastWatchedPosition; i++) {
        pagesViewed.current.add(i);
      }
    }
  };

  // Handle document load error
  const onDocumentLoadError = (error: Error) => {
    setLoading(false);
    setError('Failed to load PDF document');
    console.error('PDF load error:', error);
  };

  // Page navigation
  const goToPrevPage = () => {
    if (pageNumber > 1) {
      const newPage = pageNumber - 1;
      setPageNumber(newPage);
      saveProgress(newPage, numPages || 0);
    }
  };

  const goToNextPage = () => {
    if (numPages && pageNumber < numPages) {
      const newPage = pageNumber + 1;
      setPageNumber(newPage);
      saveProgress(newPage, numPages);
    }
  };

  // Zoom controls
  const zoomIn = () => setScale(Math.min(scale + 0.2, 3));
  const zoomOut = () => setScale(Math.max(scale - 0.2, 0.5));

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  // Add bookmark
  const addBookmark = () => {
    const bookmarks = progress?.bookmarks || [];
    const newBookmark = {
      timestamp: pageNumber,
      title: `Page ${pageNumber}`,
    };

    updateProgressMutation.mutate({
      bookmarks: [...bookmarks, newBookmark],
    });
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyboard = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          goToPrevPage();
          break;
        case 'ArrowRight':
          e.preventDefault();
          goToNextPage();
          break;
        case '+':
        case '=':
          e.preventDefault();
          zoomIn();
          break;
        case '-':
        case '_':
          e.preventDefault();
          zoomOut();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'b':
          e.preventDefault();
          addBookmark();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [pageNumber, numPages]);

  // Save progress on unmount
  useEffect(() => {
    return () => {
      if (numPages) {
        saveProgress(pageNumber, numPages);
      }
    };
  }, [pageNumber, numPages, saveProgress]);

  // Prevent right-click on PDF
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.react-pdf__Page')) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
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
    <div
      ref={containerRef}
      className="flex flex-col h-full bg-gray-50 rounded-lg overflow-hidden"
    >
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-2 sm:p-4 bg-white border-b gap-2 sm:gap-0">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={goToPrevPage}
            disabled={pageNumber <= 1}
            className="p-1.5 sm:p-2 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          
          <span className="px-2 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm">
            Page {pageNumber} of {numPages || '-'}
          </span>
          
          <button
            onClick={goToNextPage}
            disabled={!numPages || pageNumber >= numPages}
            className="p-1.5 sm:p-2 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={zoomOut}
            className="p-1.5 sm:p-2 rounded-md hover:bg-gray-100"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          
          <span className="px-1 sm:px-2 text-xs sm:text-sm min-w-[3rem] text-center">
            {Math.round(scale * 100)}%
          </span>
          
          <button
            onClick={zoomIn}
            className="p-1.5 sm:p-2 rounded-md hover:bg-gray-100"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="hidden sm:block w-px h-6 bg-gray-300 mx-2" />

          <button
            onClick={addBookmark}
            className="hidden sm:block p-2 rounded-md hover:bg-gray-100"
            aria-label="Add bookmark"
          >
            <Bookmark className="w-5 h-5" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 sm:p-2 rounded-md hover:bg-gray-100"
            aria-label="Toggle fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
        </div>
      </div>

      {/* PDF Document */}
      <div className="flex-1 overflow-auto p-4 flex justify-center">
        <Document
          file={pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={
            <div className="flex items-center justify-center h-96">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          }
          className="max-w-full"
        >
          <Page
            pageNumber={pageNumber}
            scale={scale}
            renderTextLayer={true}
            renderAnnotationLayer={true}
            className="shadow-lg"
          />
        </Document>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-gray-200">
        <div
          className="h-full bg-blue-500 transition-all duration-300"
          style={{
            width: `${
              numPages ? (pagesViewed.current.size / numPages) * 100 : 0
            }%`,
          }}
        />
      </div>
    </div>
  );
};