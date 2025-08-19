import { ApiProperty } from '@nestjs/swagger';

export class DashboardOverviewDto {
  @ApiProperty({ description: 'Total number of courses' })
  totalCourses: number;

  @ApiProperty({ description: 'Total number of students enrolled' })
  totalStudents: number;

  @ApiProperty({ description: 'Total revenue earned' })
  totalRevenue: number;

  @ApiProperty({ description: 'Average rating across all courses' })
  averageRating: number;

  @ApiProperty({ description: 'Total number of reviews' })
  totalReviews: number;

  @ApiProperty({ description: 'Published courses count' })
  publishedCourses: number;

  @ApiProperty({ description: 'Draft courses count' })
  draftCourses: number;

  @ApiProperty({ description: 'Monthly revenue data for charts' })
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    enrollments: number;
  }>;

  @ApiProperty({ description: 'Recent activity' })
  recentActivity: Array<{
    type: string;
    message: string;
    timestamp: Date;
    metadata?: any;
  }>;

  @ApiProperty({ description: 'Top performing courses' })
  topCourses: Array<{
    id: string;
    title: string;
    enrollments: number;
    revenue: number;
    rating: number;
  }>;
}

export class CourseAnalyticsDto {
  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiProperty({ description: 'Course title' })
  courseTitle: string;

  @ApiProperty({ description: 'Total enrollments' })
  totalEnrollments: number;

  @ApiProperty({ description: 'Active students (last 30 days)' })
  activeStudents: number;

  @ApiProperty({ description: 'Completion rate percentage' })
  completionRate: number;

  @ApiProperty({ description: 'Average watch time per lesson' })
  averageWatchTime: number;

  @ApiProperty({ description: 'Total revenue from this course' })
  totalRevenue: number;

  @ApiProperty({ description: 'Average rating' })
  averageRating: number;

  @ApiProperty({ description: 'Total reviews' })
  totalReviews: number;

  @ApiProperty({ description: 'Enrollment trends by month' })
  enrollmentTrends: Array<{
    month: string;
    enrollments: number;
  }>;

  @ApiProperty({ description: 'Lesson completion rates' })
  lessonCompletionRates: Array<{
    lessonId: string;
    lessonTitle: string;
    completionRate: number;
  }>;

  @ApiProperty({ description: 'Quiz performance data' })
  quizPerformance: Array<{
    quizId: string;
    quizTitle: string;
    averageScore: number;
    attemptCount: number;
  }>;
}

export class StudentProgressDto {
  @ApiProperty({ description: 'Student ID' })
  studentId: string;

  @ApiProperty({ description: 'Student name' })
  studentName: string;

  @ApiProperty({ description: 'Student email' })
  studentEmail: string;

  @ApiProperty({ description: 'Enrollment date' })
  enrolledAt: Date;

  @ApiProperty({ description: 'Progress percentage' })
  progressPercentage: number;

  @ApiProperty({ description: 'Completed lessons count' })
  completedLessons: number;

  @ApiProperty({ description: 'Total lessons count' })
  totalLessons: number;

  @ApiProperty({ description: 'Quiz scores' })
  quizScores: Array<{
    quizId: string;
    quizTitle: string;
    score: number;
    attempts: number;
  }>;

  @ApiProperty({ description: 'Last activity date' })
  lastActivityAt: Date;

  @ApiProperty({ description: 'Time spent in course (minutes)' })
  timeSpent: number;
}

export class EarningsDto {
  @ApiProperty({ description: 'Total earnings' })
  totalEarnings: number;

  @ApiProperty({ description: 'Pending earnings' })
  pendingEarnings: number;

  @ApiProperty({ description: 'Paid earnings' })
  paidEarnings: number;

  @ApiProperty({ description: 'Current month earnings' })
  currentMonthEarnings: number;

  @ApiProperty({ description: 'Last month earnings' })
  lastMonthEarnings: number;

  @ApiProperty({ description: 'Earnings growth percentage' })
  earningsGrowth: number;

  @ApiProperty({ description: 'Monthly earnings breakdown' })
  monthlyBreakdown: Array<{
    month: string;
    gross: number;
    commission: number;
    net: number;
  }>;

  @ApiProperty({ description: 'Earnings by course' })
  courseEarnings: Array<{
    courseId: string;
    courseTitle: string;
    grossEarnings: number;
    netEarnings: number;
    enrollments: number;
  }>;

  @ApiProperty({ description: 'Payout history' })
  payoutHistory: Array<{
    id: string;
    amount: number;
    status: string;
    requestedAt: Date;
    paidAt?: Date;
  }>;
}

export class QuizAnalyticsDto {
  @ApiProperty({ description: 'Quiz ID' })
  quizId: string;

  @ApiProperty({ description: 'Quiz title' })
  title: string;

  @ApiProperty({ description: 'Total attempts' })
  totalAttempts: number;

  @ApiProperty({ description: 'Average score' })
  averageScore: number;

  @ApiProperty({ description: 'Pass rate percentage' })
  passRate: number;

  @ApiProperty({ description: 'Question performance' })
  questionPerformance: Array<{
    questionId: string;
    questionText: string;
    correctAnswers: number;
    totalAnswers: number;
    successRate: number;
  }>;

  @ApiProperty({ description: 'Score distribution' })
  scoreDistribution: Array<{
    range: string;
    count: number;
  }>;

  @ApiProperty({ description: 'Completion time statistics' })
  completionTimeStats: {
    average: number;
    median: number;
    fastest: number;
    slowest: number;
  };
}

export class EngagementMetricsDto {
  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiProperty({ description: 'Daily active users' })
  dailyActiveUsers: Array<{
    date: string;
    activeUsers: number;
  }>;

  @ApiProperty({ description: 'Video engagement metrics' })
  videoEngagement: Array<{
    lessonId: string;
    lessonTitle: string;
    averageWatchTime: number;
    completionRate: number;
    dropOffPoints: Array<{
      timestamp: number;
      percentage: number;
    }>;
  }>;

  @ApiProperty({ description: 'Discussion participation' })
  discussionParticipation: {
    totalDiscussions: number;
    totalReplies: number;
    activeParticipants: number;
    avgRepliesPerDiscussion: number;
  };

  @ApiProperty({ description: 'Assignment submission rates' })
  assignmentSubmissions: Array<{
    assignmentId: string;
    assignmentTitle: string;
    submissionRate: number;
    averageGrade: number;
  }>;
}