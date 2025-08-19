'use client';

import React from 'react';
import { AiAnalyticsDashboard } from '../../components/ai';
import { useAuth } from '../../hooks/useAuth';
import { Bot } from 'lucide-react';

export default function AiPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-center">
          <Bot className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>Loading AI Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Bot className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">AI Dashboard</h1>
          <p className="text-gray-600">Please log in to access the AI dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Bot className="w-8 h-8 mr-3 text-blue-600" />
            AI Learning Assistant
          </h1>
          <p className="text-gray-600 mt-2">
            Monitor your AI usage, view analytics, and optimize your learning experience.
          </p>
        </div>
        
        <AiAnalyticsDashboard />
      </div>
    </div>
  );
}