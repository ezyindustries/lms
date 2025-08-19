import { useCallback, useState } from 'react';
import { AxiosError } from 'axios';

export interface ErrorState {
  message: string;
  code?: string;
  isRetryable: boolean;
}

export const useErrorHandler = () => {
  const [error, setError] = useState<ErrorState | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  const handleError = useCallback((error: unknown): ErrorState => {
    let errorState: ErrorState = {
      message: 'An unexpected error occurred',
      isRetryable: true,
    };

    if (error instanceof AxiosError) {
      const status = error.response?.status;
      const data = error.response?.data;

      switch (status) {
        case 400:
          errorState = {
            message: data?.message || 'Invalid request',
            code: 'BAD_REQUEST',
            isRetryable: false,
          };
          break;
        case 401:
          errorState = {
            message: 'Please log in to continue',
            code: 'UNAUTHORIZED',
            isRetryable: false,
          };
          break;
        case 403:
          errorState = {
            message: 'You do not have permission to access this content',
            code: 'FORBIDDEN',
            isRetryable: false,
          };
          break;
        case 404:
          errorState = {
            message: 'Content not found',
            code: 'NOT_FOUND',
            isRetryable: false,
          };
          break;
        case 429:
          errorState = {
            message: 'Too many requests. Please try again later',
            code: 'RATE_LIMITED',
            isRetryable: true,
          };
          break;
        case 500:
        case 502:
        case 503:
        case 504:
          errorState = {
            message: 'Server error. Please try again',
            code: 'SERVER_ERROR',
            isRetryable: true,
          };
          break;
        default:
          if (!navigator.onLine) {
            errorState = {
              message: 'No internet connection',
              code: 'NETWORK_ERROR',
              isRetryable: true,
            };
          } else {
            errorState = {
              message: data?.message || error.message || 'Connection error',
              code: 'NETWORK_ERROR',
              isRetryable: true,
            };
          }
      }
    } else if (error instanceof Error) {
      errorState = {
        message: error.message,
        isRetryable: true,
      };
    }

    setError(errorState);
    return errorState;
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const retry = useCallback(async (retryFn: () => Promise<void>) => {
    setIsRetrying(true);
    clearError();
    
    try {
      await retryFn();
    } catch (error) {
      handleError(error);
    } finally {
      setIsRetrying(false);
    }
  }, [clearError, handleError]);

  return {
    error,
    isRetrying,
    handleError,
    clearError,
    retry,
  };
};