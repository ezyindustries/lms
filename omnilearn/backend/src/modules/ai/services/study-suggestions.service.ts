import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OpenAIService } from './openai.service';
import { VectorService } from './vector.service';
import { Course } from '../../courses/entities/course.entity';
import { Enrollment } from '../../enrollments/entities/enrollment.entity';
import { LessonProgress } from '../../lessons/entities/lesson-progress.entity';
import { QuizAttempt } from '../../quizzes/entities/quiz-attempt.entity';
import { 
  StudySuggestionsDto, 
  StudySuggestionsResponseDto, 
  SuggestionType, 
  DifficultyLevel,
  StudySuggestionItem 
} from '../dto/study-suggestions.dto';
import { UsageType } from '../entities/ai-usage.entity';

@Injectable()
export class StudySuggestionsService {
  private readonly logger = new Logger(StudySuggestionsService.name);

  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(LessonProgress)
    private lessonProgressRepository: Repository<LessonProgress>,
    @InjectRepository(QuizAttempt)
    private quizAttemptRepository: Repository<QuizAttempt>,
    private openaiService: OpenAIService,
    private vectorService: VectorService,
  ) {}

  async generateStudySuggestions(
    userId: string,
    suggestionsDto: StudySuggestionsDto,
  ): Promise<StudySuggestionsResponseDto> {
    try {
      this.logger.log(`Generating study suggestions for course ${suggestionsDto.courseId}`);

      // Get course information
      const course = await this.courseRepository.findOne({
        where: { id: suggestionsDto.courseId },
        relations: ['lessons', 'quizzes'],
      });

      if (!course) {
        throw new NotFoundException('Course not found');
      }

      // Get user's enrollment and progress
      const enrollment = await this.enrollmentRepository.findOne({
        where: { userId, courseId: suggestionsDto.courseId },
      });

      if (!enrollment) {
        throw new NotFoundException('Enrollment not found');
      }

      // Analyze student performance
      const performanceAnalysis = await this.analyzeStudentPerformance(
        userId,
        suggestionsDto.courseId,
      );

      // Generate AI-powered suggestions
      const suggestions = await this.generateAISuggestions(
        userId,
        course,
        performanceAnalysis,
        suggestionsDto.suggestionType,
      );

      // Create study schedule
      const schedule = this.generateStudySchedule(performanceAnalysis, suggestions);

      return {
        course: {
          id: course.id,
          title: course.title,
          progress: performanceAnalysis.overallProgress,
        },
        analysis: performanceAnalysis,
        suggestions,
        schedule,
        generatedAt: new Date(),
      };
    } catch (error) {
      this.logger.error('Error generating study suggestions:', error);
      throw error;
    }
  }

  private async analyzeStudentPerformance(userId: string, courseId: string) {
    // Get lesson progress
    const lessonProgress = await this.lessonProgressRepository.find({
      where: { userId },
      relations: ['lesson'],
    });

    const courseLessons = lessonProgress.filter(
      (progress) => progress.lesson.courseId === courseId,
    );

    // Get quiz attempts
    const quizAttempts = await this.quizAttemptRepository.find({
      where: { userId },
      relations: ['quiz'],
    });

    const courseQuizAttempts = quizAttempts.filter(
      (attempt) => attempt.quiz.courseId === courseId,
    );

    // Calculate overall progress
    const completedLessons = courseLessons.filter(
      (progress) => progress.completionPercentage === 100,
    ).length;
    const totalLessons = courseLessons.length;
    const overallProgress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

    // Analyze quiz performance
    const quizScores = courseQuizAttempts.map((attempt) => attempt.score);
    const averageQuizScore = quizScores.length > 0 
      ? quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length
      : 0;

    // Identify strengths and weaknesses
    const strengths = [];
    const weaknesses = [];

    if (averageQuizScore > 80) {
      strengths.push('Strong quiz performance');
    } else if (averageQuizScore < 60) {
      weaknesses.push('Quiz performance needs improvement');
    }

    if (overallProgress > 75) {
      strengths.push('Consistent lesson completion');
    } else if (overallProgress < 50) {
      weaknesses.push('Low lesson completion rate');
    }

    // Analyze lesson completion patterns
    const recentProgress = courseLessons
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, 5);

    const recentCompletionRate = recentProgress.filter(
      (progress) => progress.completionPercentage === 100,
    ).length / Math.max(recentProgress.length, 1);

    if (recentCompletionRate > 0.8) {
      strengths.push('Strong recent engagement');
    } else {
      weaknesses.push('Declining engagement pattern');
    }

    // Determine recommended focus
    let recommendedFocus = 'Continue current learning path';
    if (averageQuizScore < 70) {
      recommendedFocus = 'Focus on understanding fundamental concepts';
    } else if (overallProgress < 60) {
      recommendedFocus = 'Increase lesson completion rate';
    } else if (overallProgress > 80 && averageQuizScore > 85) {
      recommendedFocus = 'Ready for advanced topics';
    }

    return {
      strengths,
      weaknesses,
      overallProgress,
      recommendedFocus,
      averageQuizScore,
      lessonCompletionRate: recentCompletionRate * 100,
      totalLessonsCompleted: completedLessons,
      totalQuizzesTaken: courseQuizAttempts.length,
    };
  }

  private async generateAISuggestions(
    userId: string,
    course: Course,
    performance: any,
    suggestionType?: SuggestionType,
  ): Promise<StudySuggestionItem[]> {
    const systemPrompt = await this.openaiService.generateSystemPrompt('study_suggestions');
    
    const context = `
Course: ${course.title}
Description: ${course.description}
Student Progress: ${performance.overallProgress.toFixed(1)}%
Average Quiz Score: ${performance.averageQuizScore.toFixed(1)}%
Strengths: ${performance.strengths.join(', ')}
Weaknesses: ${performance.weaknesses.join(', ')}
Recommended Focus: ${performance.recommendedFocus}
Suggestion Type: ${suggestionType || 'general'}`;

    const userPrompt = `Based on the student's performance data, generate personalized study suggestions for this course.

${context}

Please provide 5-7 specific, actionable study suggestions in JSON format:
[
  {
    "title": "Suggestion title",
    "description": "Detailed description of what to do",
    "difficulty": "beginner|intermediate|advanced",
    "estimatedTime": 30,
    "resources": [
      {
        "type": "lesson|quiz|document|video|external",
        "title": "Resource title",
        "description": "Brief description"
      }
    ],
    "priority": 8
  }
]

Consider the student's current level and focus on areas that need improvement while building on their strengths.`;

    const response = await this.openaiService.chat(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      {
        userId,
        usageType: UsageType.STUDY_SUGGESTIONS,
        temperature: 0.7,
        maxTokens: 2000,
      },
    );

    try {
      // Try to parse JSON response
      const suggestionsData = JSON.parse(response.content);
      return this.validateAndProcessSuggestions(suggestionsData);
    } catch (error) {
      this.logger.warn('Failed to parse AI suggestions JSON, using fallback');
      return this.generateFallbackSuggestions(performance);
    }
  }

  private validateAndProcessSuggestions(
    suggestionsData: any[],
  ): StudySuggestionItem[] {
    return suggestionsData.slice(0, 7).map((item, index) => ({
      title: item.title || `Study Suggestion ${index + 1}`,
      description: item.description || 'Focus on improving understanding',
      difficulty: this.validateDifficulty(item.difficulty),
      estimatedTime: Math.max(10, Math.min(item.estimatedTime || 30, 180)),
      resources: (item.resources || []).slice(0, 3),
      priority: Math.max(1, Math.min(item.priority || 5, 10)),
    }));
  }

  private validateDifficulty(difficulty: string): DifficultyLevel {
    const validDifficulties = Object.values(DifficultyLevel);
    return validDifficulties.includes(difficulty as DifficultyLevel)
      ? (difficulty as DifficultyLevel)
      : DifficultyLevel.INTERMEDIATE;
  }

  private generateFallbackSuggestions(performance: any): StudySuggestionItem[] {
    const suggestions: StudySuggestionItem[] = [];

    if (performance.overallProgress < 50) {
      suggestions.push({
        title: 'Catch up on missed lessons',
        description: 'Focus on completing the remaining course lessons to build a strong foundation',
        difficulty: DifficultyLevel.BEGINNER,
        estimatedTime: 45,
        priority: 9,
        resources: [
          {
            type: 'lesson',
            title: 'Course Lessons',
            description: 'Review and complete pending lessons',
          },
        ],
      });
    }

    if (performance.averageQuizScore < 70) {
      suggestions.push({
        title: 'Practice with quizzes',
        description: 'Retake quizzes to reinforce learning and improve understanding',
        difficulty: DifficultyLevel.INTERMEDIATE,
        estimatedTime: 30,
        priority: 8,
        resources: [
          {
            type: 'quiz',
            title: 'Course Quizzes',
            description: 'Practice quizzes to test knowledge',
          },
        ],
      });
    }

    if (performance.strengths.length > 0) {
      suggestions.push({
        title: 'Build on your strengths',
        description: 'Explore advanced topics related to your strong areas',
        difficulty: DifficultyLevel.ADVANCED,
        estimatedTime: 60,
        priority: 6,
        resources: [
          {
            type: 'external',
            title: 'Advanced Resources',
            description: 'External materials for deeper learning',
          },
        ],
      });
    }

    return suggestions;
  }

  private generateStudySchedule(performance: any, suggestions: StudySuggestionItem[]) {
    // Calculate recommended daily minutes based on progress and performance
    let dailyMinutes = 30; // Base recommendation

    if (performance.overallProgress < 50) {
      dailyMinutes = 45; // More time needed to catch up
    } else if (performance.overallProgress > 80) {
      dailyMinutes = 20; // Maintenance mode
    }

    // Generate weekly goals
    const weeklyGoals = [];
    if (performance.overallProgress < 100) {
      weeklyGoals.push('Complete 2-3 lessons');
    }
    if (performance.averageQuizScore < 80) {
      weeklyGoals.push('Take practice quizzes');
    }
    weeklyGoals.push('Review weak areas');

    // Create priority order from suggestions
    const priorityOrder = suggestions
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 3)
      .map((suggestion) => suggestion.title);

    return {
      dailyMinutes,
      weeklyGoals,
      priorityOrder,
    };
  }

  async getStudyProgress(userId: string, courseId: string): Promise<{
    completedSuggestions: number;
    totalSuggestions: number;
    weeklyProgress: number;
    streakDays: number;
  }> {
    // This would require tracking suggestion completion in the database
    // For now, return mock data based on user progress
    const enrollment = await this.enrollmentRepository.findOne({
      where: { userId, courseId },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    return {
      completedSuggestions: Math.floor(enrollment.progress / 20), // Rough estimation
      totalSuggestions: 5,
      weeklyProgress: Math.min(100, enrollment.progress * 1.2),
      streakDays: Math.floor(Math.random() * 7) + 1, // Mock data
    };
  }
}