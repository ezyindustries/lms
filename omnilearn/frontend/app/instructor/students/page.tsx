'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { 
  MagnifyingGlassIcon,
  FunnelIcon,
  EnvelopeIcon,
  ChartBarIcon,
  UserIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';

interface Student {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  enrolledAt: Date;
  lastActiveAt: Date;
  totalCourses: number;
  completedCourses: number;
  averageProgress: number;
  totalTimeSpent: number;
  averageGrade: number;
  courses: Array<{
    id: string;
    title: string;
    progress: number;
    enrolledAt: Date;
    lastAccessed: Date;
    grade?: number;
  }>;
}

export default function InstructorStudents() {
  const { user, isLoading: authLoading } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'progress' | 'lastActive' | 'enrolled'>('lastActive');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && user) {
      fetchStudents();
    }
  }, [authLoading, user]);

  useEffect(() => {
    filterAndSortStudents();
  }, [students, searchTerm, filterCourse, filterStatus, sortBy]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      const response = await fetch('/api/instructor/students', {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch students');
      }
      
      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      // Mock data for demonstration
      setStudents([
        {
          id: '1',
          name: 'Alice Johnson',
          email: 'alice@example.com',
          enrolledAt: new Date('2024-01-15'),
          lastActiveAt: new Date('2024-01-20'),
          totalCourses: 3,
          completedCourses: 1,
          averageProgress: 75,
          totalTimeSpent: 240,
          averageGrade: 88,
          courses: [
            {
              id: 'c1',
              title: 'React Fundamentals',
              progress: 100,
              enrolledAt: new Date('2024-01-15'),
              lastAccessed: new Date('2024-01-20'),
              grade: 92,
            },
            {
              id: 'c2',
              title: 'Advanced JavaScript',
              progress: 65,
              enrolledAt: new Date('2024-01-16'),
              lastAccessed: new Date('2024-01-19'),
            },
            {
              id: 'c3',
              title: 'Node.js Basics',
              progress: 30,
              enrolledAt: new Date('2024-01-18'),
              lastAccessed: new Date('2024-01-18'),
            },
          ],
        },
        {
          id: '2',
          name: 'Bob Smith',
          email: 'bob@example.com',
          enrolledAt: new Date('2024-01-10'),
          lastActiveAt: new Date('2024-01-18'),
          totalCourses: 2,
          completedCourses: 0,
          averageProgress: 45,
          totalTimeSpent: 180,
          averageGrade: 0,
          courses: [
            {
              id: 'c1',
              title: 'React Fundamentals',
              progress: 50,
              enrolledAt: new Date('2024-01-10'),
              lastAccessed: new Date('2024-01-18'),
            },
            {
              id: 'c4',
              title: 'TypeScript Deep Dive',
              progress: 40,
              enrolledAt: new Date('2024-01-12'),
              lastAccessed: new Date('2024-01-17'),
            },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortStudents = () => {
    let filtered = [...students];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

      filtered = filtered.filter(student => {
        switch (filterStatus) {
          case 'active':
            return student.lastActiveAt > threeDaysAgo;
          case 'inactive':
            return student.lastActiveAt <= threeDaysAgo;
          case 'completed':
            return student.averageProgress === 100;
          default:
            return true;
        }
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'progress':
          return b.averageProgress - a.averageProgress;
        case 'lastActive':
          return new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime();
        case 'enrolled':
          return new Date(b.enrolledAt).getTime() - new Date(a.enrolledAt).getTime();
        default:
          return 0;
      }
    });

    setFilteredStudents(filtered);
  };

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    setSelectedStudents(
      selectedStudents.length === filteredStudents.length
        ? []
        : filteredStudents.map(s => s.id)
    );
  };

  const getStatusIcon = (student: Student) => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    if (student.averageProgress === 100) {
      return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    } else if (student.lastActiveAt <= threeDaysAgo) {
      return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
    } else {
      return <ClockIcon className="w-5 h-5 text-blue-500" />;
    }
  };

  const getStatusText = (student: Student) => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    if (student.averageProgress === 100) {
      return 'Completed';
    } else if (student.lastActiveAt <= threeDaysAgo) {
      return 'Inactive';
    } else {
      return 'Active';
    }
  };

  if (authLoading || loading) {
    return <StudentsSkeleton />;
  }

  if (error && students.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <h3 className="text-red-800 font-medium">Error loading students</h3>
            <p className="text-red-600 mt-1">{error}</p>
            <button 
              onClick={fetchStudents}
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
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-600 mt-2">Manage and track your students' progress</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 min-w-64">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search students by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FunnelIcon className="h-5 w-5 text-gray-400" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="all">All Students</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="lastActive">Last Active</option>
                  <option value="name">Name</option>
                  <option value="progress">Progress</option>
                  <option value="enrolled">Enrolled Date</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedStudents.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-blue-800 font-medium">
                {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''} selected
              </span>
              <div className="flex space-x-2">
                <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700">
                  <EnvelopeIcon className="w-4 h-4 inline mr-2" />
                  Send Message
                </button>
                <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm hover:bg-gray-50">
                  Export Data
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Students Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Courses
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time Spent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Active
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student.id)}
                        onChange={() => handleSelectStudent(student.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                          {student.avatar ? (
                            <img
                              src={student.avatar}
                              alt={student.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <UserIcon className="w-5 h-5 text-gray-500" />
                          )}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                          <div className="text-sm text-gray-500">{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {getStatusIcon(student)}
                        <span className="ml-2 text-sm text-gray-600">{getStatusText(student)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${student.averageProgress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">{student.averageProgress}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {student.completedCourses}/{student.totalCourses} completed
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {Math.round(student.totalTimeSpent / 60)}h {student.totalTimeSpent % 60}m
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {student.lastActiveAt.toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-800 text-sm">
                          <ChartBarIcon className="w-4 h-4" />
                        </button>
                        <button className="text-green-600 hover:text-green-800 text-sm">
                          <EnvelopeIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredStudents.length === 0 && (
            <div className="text-center py-12">
              <UserIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
              <p className="text-gray-600">
                {searchTerm || filterStatus !== 'all'
                  ? 'Try adjusting your search or filters.'
                  : 'Students will appear here when they enroll in your courses.'}
              </p>
            </div>
          )}
        </Card>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
          <Card className="p-6">
            <div className="flex items-center">
              <UserIcon className="w-8 h-8 text-blue-500" />
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-500">Total Students</div>
                <div className="text-2xl font-bold text-gray-900">{students.length}</div>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center">
              <CheckCircleIcon className="w-8 h-8 text-green-500" />
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-500">Active Students</div>
                <div className="text-2xl font-bold text-gray-900">
                  {students.filter(s => {
                    const threeDaysAgo = new Date();
                    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
                    return s.lastActiveAt > threeDaysAgo;
                  }).length}
                </div>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center">
              <AcademicCapIcon className="w-8 h-8 text-purple-500" />
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-500">Avg. Progress</div>
                <div className="text-2xl font-bold text-gray-900">
                  {students.length > 0
                    ? Math.round(students.reduce((sum, s) => sum + s.averageProgress, 0) / students.length)
                    : 0}%
                </div>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center">
              <ClockIcon className="w-8 h-8 text-orange-500" />
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-500">Total Time</div>
                <div className="text-2xl font-bold text-gray-900">
                  {Math.round(students.reduce((sum, s) => sum + s.totalTimeSpent, 0) / 60)}h
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StudentsSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-64" />
            <div className="flex space-x-4">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </div>
        
        <Card className="overflow-hidden">
          <div className="p-6">
            <Skeleton className="h-64 w-full" />
          </div>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-6">
              <Skeleton className="h-16 w-full" />
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}