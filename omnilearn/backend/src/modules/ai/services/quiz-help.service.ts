import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OpenAIService } from './openai.service';
import { VectorService } from './vector.service';
import { Quiz } from '../../quizzes/entities/quiz.entity';
import { QuizQuestion } from '../../quizzes/entities/quiz-question.entity';
import { Course } from '../../courses/entities/course.entity';
import { QuizHelpDto, QuizHelpType, QuizHelpResponseDto } from '../dto/quiz-help.dto';
import { UsageType } from '../entities/ai-usage.entity';

@Injectable()
export class QuizHelpService {
  private readonly logger = new Logger(QuizHelpService.name);

  constructor(
    @InjectRepository(Quiz)
    private quizRepository: Repository<Quiz>,
    @InjectRepository(QuizQuestion)
    private questionRepository: Repository<QuizQuestion>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    private openaiService: OpenAIService,
    private vectorService: VectorService,
  ) {}

  async getQuizHelp(
    userId: string,
    quizHelpDto: QuizHelpDto,
  ): Promise<QuizHelpResponseDto> {
    try {
      this.logger.log(`Processing quiz help request for quiz ${quizHelpDto.quizId}`);

      // Get quiz and course information
      const quiz = await this.quizRepository.findOne({
        where: { id: quizHelpDto.quizId },
        relations: ['course'],
      });

      if (!quiz) {
        throw new NotFoundException('Quiz not found');
      }

      // Get relevant context from course materials
      const contextChunks = await this.vectorService.similaritySearch(
        quizHelpDto.question,
        {
          limit: 3,
          threshold: 0.6,
          courseId: quiz.courseId,
        },
      );

      // Build context for AI
      const context = {
        quizTitle: quiz.title,
        quizDescription: quiz.description,
        courseTitle: quiz.course?.title,
        courseDescription: quiz.course?.description,
        question: quizHelpDto.question,
        studentAnswer: quizHelpDto.studentAnswer,
        helpType: quizHelpDto.helpType,
        relevantMaterials: contextChunks.map(chunk => ({
          content: chunk.content,
          source: chunk.metadata.filename,
        })),
      };

      // Generate appropriate response based on help type
      const response = await this.generateHelpResponse(
        quizHelpDto.helpType,
        context,
        userId,
      );

      // Extract related concepts and study materials
      const relatedConcepts = this.extractConcepts(context.relevantMaterials);
      const studyMaterials = this.buildStudyMaterials(contextChunks, quiz.courseId);

      return {
        response: response.content,
        helpType: quizHelpDto.helpType,
        relatedConcepts,
        studyMaterials,
        confidence: this.calculateConfidence(contextChunks.length, response.usage.totalTokens),
      };
    } catch (error) {
      this.logger.error('Error processing quiz help request:', error);
      throw error;
    }
  }

  private async generateHelpResponse(
    helpType: QuizHelpType,
    context: any,
    userId: string,
  ) {
    const systemPrompt = await this.openaiService.generateSystemPrompt('quiz_help');
    
    let userPrompt = '';

    switch (helpType) {
      case QuizHelpType.HINT:
        userPrompt = `Please provide a helpful hint for this quiz question without giving away the answer directly.

Quiz: ${context.quizTitle}
Question: ${context.question}
${context.studentAnswer ? `Student's current answer: ${context.studentAnswer}` : ''}

Course context:
${context.relevantMaterials.map(m => `- ${m.content.substring(0, 200)}...`).join('\n')}

Provide a gentle hint that guides the student toward the correct thinking without revealing the answer.`;
        break;

      case QuizHelpType.EXPLANATION:
        userPrompt = `Please explain the concepts behind this quiz question to help the student understand the topic better.

Quiz: ${context.quizTitle}
Question: ${context.question}
${context.studentAnswer ? `Student's current answer: ${context.studentAnswer}` : ''}

Course context:
${context.relevantMaterials.map(m => `- ${m.content.substring(0, 300)}...`).join('\n')}

Provide a clear explanation of the underlying concepts without directly solving the question.`;
        break;

      case QuizHelpType.CONCEPT_REVIEW:
        userPrompt = `Please provide a brief review of the key concepts related to this quiz question.

Quiz: ${context.quizTitle}
Question: ${context.question}

Course context:
${context.relevantMaterials.map(m => `- ${m.content.substring(0, 300)}...`).join('\n')}

Review the fundamental concepts that are essential for understanding this question.`;
        break;

      case QuizHelpType.SIMILAR_EXAMPLES:
        userPrompt = `Please provide similar examples that demonstrate the concepts in this quiz question.

Quiz: ${context.quizTitle}
Question: ${context.question}

Course context:
${context.relevantMaterials.map(m => `- ${m.content.substring(0, 300)}...`).join('\n')}

Provide 2-3 similar examples that illustrate the same concepts without directly answering the original question.`;
        break;

      default:
        userPrompt = `Please help the student with this quiz question in an educational manner.

Quiz: ${context.quizTitle}
Question: ${context.question}
${context.studentAnswer ? `Student's current answer: ${context.studentAnswer}` : ''}

Course context:
${context.relevantMaterials.map(m => `- ${m.content.substring(0, 200)}...`).join('\n')}`;
    }

    return this.openaiService.chat(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      {
        userId,
        usageType: UsageType.QUIZ_HELP,
        temperature: 0.7,
        maxTokens: 1500,
      },
    );
  }

  private extractConcepts(materials: any[]): string[] {
    const concepts = new Set<string>();
    
    materials.forEach(material => {
      // Simple concept extraction - in a real implementation, this could use NLP
      const words = material.content.toLowerCase().split(/\s+/);
      
      // Look for educational keywords
      const keywords = [
        'algorithm', 'function', 'variable', 'class', 'method', 'object',
        'inheritance', 'polymorphism', 'encapsulation', 'abstraction',
        'database', 'query', 'table', 'relationship', 'normalization',
        'network', 'protocol', 'server', 'client', 'security',
        'mathematics', 'calculus', 'algebra', 'geometry', 'statistics',
        'physics', 'chemistry', 'biology', 'psychology', 'economics'
      ];
      
      words.forEach(word => {
        if (keywords.includes(word)) {
          concepts.add(word);
        }
      });
    });
    
    return Array.from(concepts).slice(0, 5); // Return top 5 concepts
  }

  private buildStudyMaterials(chunks: any[], courseId: string) {
    return chunks.slice(0, 3).map((chunk, index) => ({
      title: chunk.metadata.filename || `Study Material ${index + 1}`,
      type: this.getResourceType(chunk.metadata.documentType),
      description: chunk.content.substring(0, 100) + '...',
      url: `/courses/${courseId}/materials/${chunk.documentId}`,
    }));
  }

  private getResourceType(documentType: string): 'lesson' | 'document' | 'video' {
    switch (documentType) {
      case 'video_transcript':
        return 'video';
      case 'lesson_content':
        return 'lesson';
      default:
        return 'document';
    }
  }

  private calculateConfidence(contextCount: number, tokenCount: number): number {
    // Higher confidence with more context and reasonable response length
    let confidence = 0.5; // Base confidence
    
    if (contextCount > 0) {
      confidence += Math.min(contextCount * 0.1, 0.3); // +0.1 per context chunk, max +0.3
    }
    
    if (tokenCount > 100 && tokenCount < 1000) {
      confidence += 0.2; // Good response length
    }
    
    return Math.min(confidence, 1.0);
  }

  async getQuizStatistics(quizId: string): Promise<{
    totalQuestions: number;
    helpRequests: number;
    commonTopics: string[];
    averageHelpType: Record<QuizHelpType, number>;
  }> {
    // This would require tracking help requests in the database
    // For now, return mock data
    return {
      totalQuestions: 10,
      helpRequests: 25,
      commonTopics: ['functions', 'loops', 'arrays'],
      averageHelpType: {
        [QuizHelpType.HINT]: 40,
        [QuizHelpType.EXPLANATION]: 35,
        [QuizHelpType.CONCEPT_REVIEW]: 15,
        [QuizHelpType.SIMILAR_EXAMPLES]: 10,
      },
    };
  }
}