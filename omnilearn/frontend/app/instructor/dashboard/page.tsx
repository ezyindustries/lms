'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { 
  ChartBarIcon, 
  AcademicCapIcon, 
  UsersIcon, 
  CurrencyDollarIcon,
  StarIcon,
  TrendingUpIcon,
  EyeIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface DashboardOverview {
  totalCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  publishedCourses: number;
  draftCourses: number;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    enrollments: number;
  }>;
  recentActivity: Array<{
    type: string;
    message: string;
    timestamp: Date;
    metadata?: any;
  }>;
  topCourses: Array<{
    id: string;
    title: string;
    enrollments: number;
    revenue: number;
    rating: number;
  }>;
}

export default function InstructorDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      fetchDashboardData();
    }
  }, [authLoading, user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      const response = await fetch('/api/instructor/dashboard/overview', {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }
      
      const data = await response.json();
      setDashboardData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <h3 className="text-red-800 font-medium">Error loading dashboard</h3>
            <p className="text-red-600 mt-1">{error}</p>
            <button 
              onClick={fetchDashboardData}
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Instructor Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {user?.name}! Here's your teaching overview.</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <OverviewCard
            title="Total Courses"
            value={dashboardData?.totalCourses || 0}
            icon={<AcademicCapIcon className="w-6 h-6" />}
            bgColor="bg-blue-500"
            subtitle={`${dashboardData?.publishedCourses || 0} published, ${dashboardData?.draftCourses || 0} drafts`}
          />
          <OverviewCard
            title="Total Students"
            value={dashboardData?.totalStudents || 0}
            icon={<UsersIcon className="w-6 h-6" />}
            bgColor="bg-green-500"
            subtitle="Enrolled across all courses"
          />
          <OverviewCard
            title="Total Revenue"
            value={`$${(dashboardData?.totalRevenue || 0).toLocaleString()}`}
            icon={<CurrencyDollarIcon className="w-6 h-6" />}
            bgColor="bg-yellow-500"
            subtitle="Lifetime earnings"
          />
          <OverviewCard
            title="Average Rating"
            value={`${(dashboardData?.averageRating || 0).toFixed(1)}`}
            icon={<StarIcon className="w-6 h-6" />}
            bgColor="bg-purple-500"
            subtitle={`From ${dashboardData?.totalReviews || 0} reviews`}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Monthly Revenue</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={dashboardData?.monthlyRevenue || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Enrollment Chart */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Monthly Enrollments</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dashboardData?.monthlyRevenue || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="enrollments" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {dashboardData?.recentActivity?.length ? (
                dashboardData.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(activity.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No recent activity</p>
              )}
            </div>
          </Card>

          {/* Top Performing Courses */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Top Performing Courses</h3>
            <div className="space-y-4">
              {dashboardData?.topCourses?.length ? (
                dashboardData.topCourses.map((course, index) => (
                  <div key={course.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {course.title}
                      </h4>
                      <p className="text-xs text-gray-500">
                        {course.enrollments} students • ${course.revenue.toLocaleString()} revenue
                      </p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm text-gray-600">{course.rating.toFixed(1)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No courses found</p>
              )}
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="flex items-center justify-center p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                <AcademicCapIcon className="w-5 h-5 text-blue-600 mr-2" />
                <span className="text-blue-700 font-medium">Create New Course</span>
              </button>
              <button className="flex items-center justify-center p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors">
                <ChartBarIcon className="w-5 h-5 text-green-600 mr-2" />
                <span className="text-green-700 font-medium">View Analytics</span>
              </button>
              <button className="flex items-center justify-center p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
                <UsersIcon className="w-5 h-5 text-purple-600 mr-2" />
                <span className="text-purple-700 font-medium">Manage Students</span>
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

interface OverviewCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  bgColor: string;
  subtitle?: string;
}

function OverviewCard({ title, value, icon, bgColor, subtitle }: OverviewCardProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center">
        <div className={`p-2 rounded-lg ${bgColor} text-white`}>
          {icon}
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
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
      </div>
    </div>
  );
}