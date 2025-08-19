'use client';

import React, { useState, useEffect } from 'react';
import { Target, Clock, BookOpen, TrendingUp, Calendar, Star } from 'lucide-react';
import { aiService } from '../../services/ai.service';
import { StudySuggestionsResponse, StudySuggestion } from '../../types/ai';

interface StudySuggestionsPanelProps {
  courseId: string;
  className?: string;
}

export const StudySuggestionsPanel: React.FC<StudySuggestionsPanelProps> = ({
  courseId,
  className = '',
}) => {
  const [suggestions, setSuggestions] = useState<StudySuggestionsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>('all');

  useEffect(() => {
    loadSuggestions();
  }, [courseId, selectedType]);

  const loadSuggestions = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await aiService.getStudySuggestions(
        courseId,
        selectedType === 'all' ? undefined : selectedType
      );
      setSuggestions(response);
    } catch (err) {
      setError('Failed to load study suggestions');
      console.error('Error loading suggestions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestionTypes = [
    { value: 'all', label: 'All Suggestions' },
    { value: 'next_topics', label: 'Next Topics' },
    { value: 'review_weak_areas', label: 'Review Weak Areas' },
    { value: 'practice_exercises', label: 'Practice Exercises' },
    { value: 'study_schedule', label: 'Study Schedule' },
  ];

  const getDifficultyColor = (difficulty: 'beginner' | 'intermediate' | 'advanced') => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 8) return 'text-red-600';
    if (priority >= 6) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="text-center text-red-600">
          <Target className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>{error}</p>
          <button
            onClick={loadSuggestions}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!suggestions) return null;

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center">
            <Target className="w-6 h-6 mr-2 text-blue-600" />
            AI Study Suggestions
          </h2>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {suggestionTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Course Progress */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-blue-900">{suggestions.course.title}</h3>
            <span className="text-blue-700 font-semibold">
              {Math.round(suggestions.course.progress)}% Complete
            </span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${suggestions.course.progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Analysis */}
      <div className="p-6 border-b">
        <h3 className="font-medium text-gray-900 mb-3">Performance Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-green-700 mb-2">Strengths</h4>
            <ul className="space-y-1">
              {suggestions.analysis.strengths.map((strength, index) => (
                <li key={index} className="text-sm text-green-600 flex items-start">
                  <Star className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                  {strength}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-medium text-red-700 mb-2">Areas to Improve</h4>
            <ul className="space-y-1">
              {suggestions.analysis.weaknesses.map((weakness, index) => (
                <li key={index} className="text-sm text-red-600 flex items-start">
                  <TrendingUp className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                  {weakness}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">
            <strong>Recommended Focus:</strong> {suggestions.analysis.recommendedFocus}
          </p>
        </div>
      </div>

      {/* Suggestions */}
      <div className="p-6">
        <h3 className="font-medium text-gray-900 mb-4">Personalized Suggestions</h3>
        <div className="space-y-4">
          {suggestions.suggestions
            .sort((a, b) => b.priority - a.priority)
            .map((suggestion, index) => (
              <SuggestionCard key={index} suggestion={suggestion} />
            ))}
        </div>
      </div>

      {/* Study Schedule */}
      <div className="p-6 border-t bg-gray-50">
        <h3 className="font-medium text-gray-900 mb-4 flex items-center">
          <Calendar className="w-5 h-5 mr-2" />
          Recommended Study Schedule
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {suggestions.schedule.dailyMinutes}
            </div>
            <div className="text-sm text-gray-600">Minutes/Day</div>
          </div>
          <div className="md:col-span-2">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Weekly Goals</h4>
            <ul className="space-y-1">
              {suggestions.schedule.weeklyGoals.map((goal, index) => (
                <li key={index} className="text-sm text-gray-600 flex items-start">
                  <Target className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                  {goal}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

const SuggestionCard: React.FC<{ suggestion: StudySuggestion }> = ({ suggestion }) => {
  const getDifficultyColor = (difficulty: 'beginner' | 'intermediate' | 'advanced') => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 8) return 'text-red-600';
    if (priority >= 6) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <div className="border rounded-lg p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-gray-900">{suggestion.title}</h4>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(suggestion.difficulty)}`}>
            {suggestion.difficulty}
          </span>
          <span className={`text-sm font-semibold ${getPriorityColor(suggestion.priority)}`}>
            P{suggestion.priority}
          </span>
        </div>
      </div>
      
      <p className="text-gray-700 text-sm mb-3">{suggestion.description}</p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center text-sm text-gray-500">
          <Clock className="w-4 h-4 mr-1" />
          {suggestion.estimatedTime} minutes
        </div>
        
        {suggestion.resources && suggestion.resources.length > 0 && (
          <div className="flex items-center space-x-2">
            {suggestion.resources.slice(0, 3).map((resource, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                title={resource.description}
              >
                {resource.type}
              </span>
            ))}
            {suggestion.resources.length > 3 && (
              <span className="text-xs text-gray-500">
                +{suggestion.resources.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};