'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { 
  CurrencyDollarIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  BanknotesIcon,
  ClockIcon,
  CheckCircleIcon,
  ArrowDownTrayIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface EarningsData {
  totalEarnings: number;
  pendingEarnings: number;
  paidEarnings: number;
  currentMonthEarnings: number;
  lastMonthEarnings: number;
  earningsGrowth: number;
  monthlyBreakdown: Array<{
    month: string;
    gross: number;
    commission: number;
    net: number;
  }>;
  courseEarnings: Array<{
    courseId: string;
    courseTitle: string;
    grossEarnings: number;
    netEarnings: number;
    enrollments: number;
  }>;
  payoutHistory: Array<{
    id: string;
    amount: number;
    status: string;
    requestedAt: Date;
    paidAt?: Date;
  }>;
}

const PAYOUT_STATUS_COLORS = {
  pending: '#F59E0B',
  processing: '#3B82F6',
  completed: '#10B981',
  failed: '#EF4444',
};

export default function InstructorEarnings() {
  const { user, isLoading: authLoading } = useAuth();
  const [earningsData, setEarningsData] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'30d' | '90d' | '1y'>('30d');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<number>(0);

  useEffect(() => {
    if (!authLoading && user) {
      fetchEarningsData();
    }
  }, [authLoading, user, selectedTimeframe]);

  const fetchEarningsData = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      const response = await fetch(`/api/instructor/earnings?timeframe=${selectedTimeframe}`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch earnings data');
      }
      
      const data = await response.json();
      setEarningsData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      // Mock data for demonstration
      setEarningsData({
        totalEarnings: 15420.50,
        pendingEarnings: 1250.00,
        paidEarnings: 14170.50,
        currentMonthEarnings: 2850.00,
        lastMonthEarnings: 2100.00,
        earningsGrowth: 35.7,
        monthlyBreakdown: [
          { month: 'Jan', gross: 3000, commission: 450, net: 2550 },
          { month: 'Feb', gross: 2800, commission: 420, net: 2380 },
          { month: 'Mar', gross: 3500, commission: 525, net: 2975 },
          { month: 'Apr', gross: 4200, commission: 630, net: 3570 },
          { month: 'May', gross: 3800, commission: 570, net: 3230 },
          { month: 'Jun', gross: 4500, commission: 675, net: 3825 },
        ],
        courseEarnings: [
          {
            courseId: '1',
            courseTitle: 'React Fundamentals',
            grossEarnings: 6500,
            netEarnings: 5525,
            enrollments: 130,
          },
          {
            courseId: '2',
            courseTitle: 'Advanced JavaScript',
            grossEarnings: 4800,
            netEarnings: 4080,
            enrollments: 96,
          },
          {
            courseId: '3',
            courseTitle: 'Node.js Basics',
            grossEarnings: 3200,
            netEarnings: 2720,
            enrollments: 64,
          },
          {
            courseId: '4',
            courseTitle: 'TypeScript Deep Dive',
            grossEarnings: 2100,
            netEarnings: 1785,
            enrollments: 42,
          },
        ],
        payoutHistory: [
          {
            id: '1',
            amount: 2500.00,
            status: 'completed',
            requestedAt: new Date('2024-01-15'),
            paidAt: new Date('2024-01-18'),
          },
          {
            id: '2',
            amount: 1800.00,
            status: 'completed',
            requestedAt: new Date('2024-01-01'),
            paidAt: new Date('2024-01-03'),
          },
          {
            id: '3',
            amount: 3200.00,
            status: 'processing',
            requestedAt: new Date('2024-01-20'),
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayout = async () => {
    try {
      // TODO: Replace with actual API call
      console.log('Requesting payout:', payoutAmount);
      setShowPayoutModal(false);
      setPayoutAmount(0);
      // Refresh data
      fetchEarningsData();
    } catch (error) {
      console.error('Failed to request payout:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'processing':
        return <ClockIcon className="w-5 h-5 text-blue-500" />;
      case 'pending':
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  if (authLoading || loading) {
    return <EarningsSkeleton />;
  }

  if (error && !earningsData) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <h3 className="text-red-800 font-medium">Error loading earnings</h3>
            <p className="text-red-600 mt-1">{error}</p>
            <button 
              onClick={fetchEarningsData}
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
            <h1 className="text-3xl font-bold text-gray-900">Earnings</h1>
            <p className="text-gray-600 mt-2">Track your revenue and manage payouts</p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value as any)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <button
              onClick={() => setShowPayoutModal(true)}
              disabled={!earningsData?.pendingEarnings || earningsData.pendingEarnings < 50}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Request Payout
            </button>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <EarningsCard
            title="Total Earnings"
            value={`$${earningsData?.totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<CurrencyDollarIcon className="w-6 h-6" />}
            color="green"
          />
          <EarningsCard
            title="Pending Earnings"
            value={`$${earningsData?.pendingEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<ClockIcon className="w-6 h-6" />}
            color="yellow"
          />
          <EarningsCard
            title="This Month"
            value={`$${earningsData?.currentMonthEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            growth={earningsData?.earningsGrowth}
            icon={<BanknotesIcon className="w-6 h-6" />}
            color="blue"
          />
          <EarningsCard
            title="Paid Out"
            value={`$${earningsData?.paidEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<CheckCircleIcon className="w-6 h-6" />}
            color="purple"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Earnings Chart */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Monthly Earnings Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={earningsData?.monthlyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, '']} />
                <Area
                  type="monotone"
                  dataKey="gross"
                  stackId="1"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.6}
                  name="Gross Earnings"
                />
                <Area
                  type="monotone"
                  dataKey="commission"
                  stackId="2"
                  stroke="#EF4444"
                  fill="#EF4444"
                  fillOpacity={0.6}
                  name="Platform Commission"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Course Earnings Distribution */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Earnings by Course</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={earningsData?.courseEarnings}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="netEarnings"
                  label={({ courseTitle, netEarnings }) => `${courseTitle}: $${netEarnings}`}
                >
                  {earningsData?.courseEarnings.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(${index * 45}, 70%, 50%)`} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`$${value}`, 'Net Earnings']} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Course Performance Table */}
        <Card className="p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Course Performance</h3>
            <button className="text-blue-600 hover:text-blue-800 text-sm flex items-center">
              <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
              Export
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Course</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Enrollments</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Gross Earnings</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Commission</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Net Earnings</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {earningsData?.courseEarnings.map((course) => (
                  <tr key={course.courseId} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">{course.courseTitle}</div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{course.enrollments}</td>
                    <td className="py-3 px-4 text-gray-600">
                      ${course.grossEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      ${(course.grossEarnings - course.netEarnings).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 font-medium text-green-600">
                      ${course.netEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        <ChartBarIcon className="w-4 h-4 inline mr-1" />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Payout History */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Payout History</h3>
          <div className="space-y-4">
            {earningsData?.payoutHistory.length ? (
              earningsData.payoutHistory.map((payout) => (
                <div key={payout.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(payout.status)}
                    <div>
                      <div className="font-medium text-gray-900">
                        ${payout.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-sm text-gray-500">
                        Requested on {payout.requestedAt.toLocaleDateString()}
                        {payout.paidAt && ` • Paid on ${payout.paidAt.toLocaleDateString()}`}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      payout.status === 'completed' ? 'bg-green-100 text-green-800' :
                      payout.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <BanknotesIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No payout history</h3>
                <p className="text-gray-600">Your payout requests will appear here.</p>
              </div>
            )}
          </div>
        </Card>

        {/* Payout Modal */}
        {showPayoutModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Request Payout</h3>
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Available balance: ${earningsData?.pendingEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payout Amount
                </label>
                <input
                  type="number"
                  min="50"
                  max={earningsData?.pendingEarnings}
                  step="0.01"
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter amount"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Minimum payout: $50
                </p>
              </div>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowPayoutModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestPayout}
                  disabled={payoutAmount < 50 || payoutAmount > (earningsData?.pendingEarnings || 0)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  Request Payout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface EarningsCardProps {
  title: string;
  value: string;
  growth?: number;
  icon: React.ReactNode;
  color: 'green' | 'blue' | 'yellow' | 'purple';
}

function EarningsCard({ title, value, growth, icon, color }: EarningsCardProps) {
  const colorClasses = {
    green: 'bg-green-500 text-white',
    blue: 'bg-blue-500 text-white',
    yellow: 'bg-yellow-500 text-white',
    purple: 'bg-purple-500 text-white',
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
                {Math.abs(growth).toFixed(1)}% from last month
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function EarningsSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="flex space-x-4">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
          <Skeleton className="h-48 w-full" />
        </Card>
      </div>
    </div>
  );
}