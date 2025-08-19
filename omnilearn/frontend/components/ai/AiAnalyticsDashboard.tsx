'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  MessageSquare,
  Users,
  Clock,
  Target,
  Award,
  AlertCircle,
} from 'lucide-react';
import { aiService } from '../../services/ai.service';
import { useAuth } from '../../hooks/useAuth';

interface AiAnalyticsDashboardProps {
  className?: string;
}

export const AiAnalyticsDashboard: React.FC<AiAnalyticsDashboardProps> = ({
  className = '',
}) => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [userUsage, setUserUsage] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const [analyticsData, usageData] = await Promise.all([
        aiService.getAnalyticsDashboard(),
        user ? aiService.getUsageStats(user.sub) : null,
      ]);
      
      setAnalytics(analyticsData);
      setUserUsage(usageData);
    } catch (err) {
      setError('Failed to load analytics data');
      console.error('Error loading analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  const usageTypeData = userUsage ? Object.entries(userUsage.usageByType).map(([type, data]: [string, any]) => ({
    name: type.replace('_', ' ').toUpperCase(),
    value: data.tokens,
    cost: data.cost,
  })) : [];

  const mockTrendData = [
    { name: 'Week 1', questions: 45, satisfaction: 4.2 },
    { name: 'Week 2', questions: 67, satisfaction: 4.4 },
    { name: 'Week 3', questions: 89, satisfaction: 4.6 },
    { name: 'Week 4', questions: 123, satisfaction: 4.5 },
  ];

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="text-center text-red-600">
          <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>{error}</p>
          <button
            onClick={loadAnalytics}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">AI Analytics Dashboard</h2>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value as any)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Questions"
          value={analytics?.totalQuestions || 0}
          icon={MessageSquare}
          color="blue"
          change="+12%"
        />
        <MetricCard
          title="Avg Response Time"
          value={`${analytics?.averageResponseTime || 0}s`}
          icon={Clock}
          color="green"
          change="-5%"
        />
        <MetricCard
          title="User Satisfaction"
          value={`${analytics?.userSatisfaction || 0}/5`}
          icon={Award}
          color="yellow"
          change="+8%"
        />
        <MetricCard
          title="Monthly Cost"
          value={`$${analytics?.costOptimization?.monthlyCost || 0}`}
          icon={DollarSign}
          color="red"
          change="+3%"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Usage by Type */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage by Type</h3>
          {usageTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={usageTypeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {usageTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [`${value} tokens`, 'Usage']} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No usage data available
            </div>
          )}
        </div>

        {/* Trends */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="questions" fill="#3B82F6" />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="satisfaction"
                stroke="#10B981"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Popular Topics and Cost Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Topics */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Popular Topics</h3>
          <div className="space-y-3">
            {analytics?.mostPopularTopics?.map((topic: string, index: number) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-700">{topic}</span>
                <span className="text-sm text-gray-500">
                  {Math.floor(Math.random() * 100) + 50} questions
                </span>
              </div>
            )) || (
              <div className="text-gray-500">No topic data available</div>
            )}
          </div>
        </div>

        {/* Cost Optimization */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Optimization</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Cost per Question</span>
              <span className="font-semibold text-green-600">
                ${analytics?.costOptimization?.costPerQuestion || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Tokens per Question</span>
              <span className="font-semibold">
                {analytics?.costOptimization?.tokensPerQuestion || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Response Accuracy</span>
              <span className="font-semibold text-blue-600">
                {analytics?.responseAccuracy || 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* User Personal Usage */}
      {userUsage && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Personal Usage</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{userUsage.totalTokens}</div>
              <div className="text-sm text-gray-600">Total Tokens Used</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">${userUsage.totalCost.toFixed(2)}</div>
              <div className="text-sm text-gray-600">Total Cost</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {Object.keys(userUsage.usageByType).length}
              </div>
              <div className="text-sm text-gray-600">Feature Types Used</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<any>;
  color: 'blue' | 'green' | 'yellow' | 'red';
  change?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon: Icon, color, change }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    red: 'bg-red-100 text-red-600',
  };

  const changeColor = change?.startsWith('+') ? 'text-green-600' : 'text-red-600';

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change && (
            <p className={`text-sm ${changeColor} flex items-center mt-1`}>
              <TrendingUp className="w-4 h-4 mr-1" />
              {change}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};