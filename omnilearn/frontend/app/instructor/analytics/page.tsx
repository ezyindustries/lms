'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { 
  ChartBarIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  UsersIcon,
  CurrencyDollarIcon,
  StarIcon,
  ClockIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';

interface AnalyticsData {
  overview: {
    totalRevenue: number;
    totalStudents: number;
    averageRating: number;
    completionRate: number;
    revenueGrowth: number;
    studentGrowth: number;
  };
  revenueData: Array<{
    month: string;
    revenue: number;
    students: number;
  }>;
  coursePerformance: Array<{
    courseId: string;
    courseName: string;
    students: number;
    revenue: number;
    rating: number;
    completionRate: number;
  }>;
  studentEngagement: Array<{
    date: string;
    activeUsers: number;
    watchTime: number;
  }>;
  quizPerformance: Array<{
    quizName: string;
    averageScore: number;
    completionRate: number;
  }>;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316'];

export default function InstructorAnalytics() {
  const { user, isLoading: authLoading } = useAuth();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  useEffect(() => {
    if (!authLoading && user) {
      fetchAnalyticsData();
    }
  }, [authLoading, user, timeframe]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      const response = await fetch(`/api/instructor/analytics?timeframe=${timeframe}`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch analytics data');
      }
      
      const data = await response.json();
      setAnalyticsData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      // Mock data for demonstration
      setAnalyticsData({
        overview: {
          totalRevenue: 12500,
          totalStudents: 243,
          averageRating: 4.6,
          completionRate: 78,
          revenueGrowth: 15.4,
          studentGrowth: 8.2,
        },
        revenueData: [
          { month: 'Jan', revenue: 2800, students: 45 },
          { month: 'Feb', revenue: 3200, students: 52 },
          { month: 'Mar', revenue: 2900, students: 48 },
          { month: 'Apr', revenue: 3800, students: 62 },
          { month: 'May', revenue: 4200, students: 71 },
          { month: 'Jun', revenue: 3900, students: 65 },
        ],
        coursePerformance: [
          { courseId: '1', courseName: 'React Fundamentals', students: 89, revenue: 4500, rating: 4.8, completionRate: 85 },
          { courseId: '2', courseName: 'Advanced JavaScript', students: 76, revenue: 3800, rating: 4.6, completionRate: 79 },
          { courseId: '3', courseName: 'Node.js Basics', students: 54, revenue: 2700, rating: 4.4, completionRate: 72 },
          { courseId: '4', courseName: 'TypeScript Deep Dive', students: 32, revenue: 1600, rating: 4.7, completionRate: 88 },
        ],
        studentEngagement: [
          { date: '2024-01-01', activeUsers: 45, watchTime: 180 },
          { date: '2024-01-02', activeUsers: 52, watchTime: 210 },
          { date: '2024-01-03', activeUsers: 48, watchTime: 195 },
          { date: '2024-01-04', activeUsers: 61, watchTime: 240 },
          { date: '2024-01-05', activeUsers: 58, watchTime: 225 },
        ],
        quizPerformance: [
          { quizName: 'React Hooks Quiz', averageScore: 82, completionRate: 94 },
          { quizName: 'JavaScript ES6+ Quiz', averageScore: 76, completionRate: 89 },
          { quizName: 'Node.js Express Quiz', averageScore: 71, completionRate: 85 },
          { quizName: 'TypeScript Basics Quiz', averageScore: 85, completionRate: 91 },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return <AnalyticsSkeleton />;
  }

  if (error && !analyticsData) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <h3 className="text-red-800 font-medium">Error loading analytics</h3>
            <p className="text-red-600 mt-1">{error}</p>
            <button 
              onClick={fetchAnalyticsData}
              className="mt-2 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600 mt-2">Track your teaching performance and student engagement</p>
          </div>
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Timeframe:</label>
            <select 
              value={timeframe} 
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Revenue"
            value={`$${analyticsData?.overview.totalRevenue.toLocaleString()}`}
            growth={analyticsData?.overview.revenueGrowth}
            icon={<CurrencyDollarIcon className="w-6 h-6" />}
            color="green"
          />
          <MetricCard
            title="Total Students"
            value={analyticsData?.overview.totalStudents.toLocaleString()}
            growth={analyticsData?.overview.studentGrowth}
            icon={<UsersIcon className="w-6 h-6" />}
            color="blue"
          />
          <MetricCard
            title="Average Rating"
            value={`${analyticsData?.overview.averageRating.toFixed(1)}/5`}
            icon={<StarIcon className="w-6 h-6" />}
            color="yellow"
          />
          <MetricCard
            title="Completion Rate"
            value={`${analyticsData?.overview.completionRate}%`}
            icon={<AcademicCapIcon className="w-6 h-6" />}
            color="purple"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Revenue & Student Growth</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analyticsData?.revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.3}
                  name="Revenue ($)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="students"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  name="New Students"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Student Engagement */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Student Engagement</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData?.studentEngagement}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={(date) => new Date(date).toLocaleDateString()} />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip labelFormatter={(date) => new Date(date).toLocaleDateString()} />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="activeUsers"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  name="Active Users"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="watchTime"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  name="Watch Time (min)"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Course Performance */}
        <Card className="p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4">Course Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Course</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Students</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Revenue</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Rating</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Completion</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData?.coursePerformance.map((course) => (
                  <tr key={course.courseId} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">{course.courseName}</div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{course.students}</td>
                    <td className="py-3 px-4 text-gray-600">${course.revenue.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <StarIcon className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                        <span className="text-gray-600">{course.rating.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ width: `${course.completionRate}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">{course.completionRate}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Quiz Performance */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Quiz Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData?.quizPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="quizName" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="averageScore" fill="#3B82F6" name="Average Score %" />
              <Bar dataKey="completionRate" fill="#10B981" name="Completion Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
  growth?: number;
  icon: React.ReactNode;
  color: 'green' | 'blue' | 'yellow' | 'purple' | 'red';
}

function MetricCard({ title, value, growth, icon, color }: MetricCardProps) {
  const colorClasses = {
    green: 'bg-green-500 text-white',
    blue: 'bg-blue-500 text-white',
    yellow: 'bg-yellow-500 text-white',
    purple: 'bg-purple-500 text-white',
    red: 'bg-red-500 text-white',
  };

  return (
    <Card className="p-6">
      <div className="flex items-center">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {growth !== undefined && (
            <div className="flex items-center mt-1">
              {growth >= 0 ? (
                <TrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <TrendingDownIcon className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(growth).toFixed(1)}% from last period
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-6">
              <Skeleton className="h-16 w-full" />
            </Card>
          ))}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {[...Array(2)].map((_, i) => (
            <Card key={i} className="p-6">
              <Skeleton className="h-72 w-full" />
            </Card>
          ))}
        </div>
        
        <Card className="p-6 mb-8">
          <Skeleton className="h-64 w-full" />
        </Card>
        
        <Card className="p-6">
          <Skeleton className="h-72 w-full" />
        </Card>
      </div>
    </div>
  );
}