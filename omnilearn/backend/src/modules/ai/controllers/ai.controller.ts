import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  Delete,
  Put,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { AiService } from '../services/ai.service';
import { DocumentProcessorService } from '../services/document-processor.service';
import { QuizHelpService } from '../services/quiz-help.service';
import { CodeReviewService } from '../services/code-review.service';
import { StudySuggestionsService } from '../services/study-suggestions.service';
import { AskAiDto } from '../dto/ask-ai.dto';
import { AiResponseDto } from '../dto/ai-response.dto';
import { ConversationListDto, ConversationFilterDto } from '../dto/conversation.dto';
import { CreateFeedbackDto, FeedbackResponseDto } from '../dto/feedback.dto';
import { UploadDocumentDto, DocumentProcessingResponseDto } from '../dto/upload-document.dto';
import { QuizHelpDto, QuizHelpResponseDto } from '../dto/quiz-help.dto';
import { CodeReviewDto, CodeReviewResponseDto } from '../dto/code-review.dto';
import { StudySuggestionsDto, StudySuggestionsResponseDto } from '../dto/study-suggestions.dto';
import { multerConfig } from '../../../config/multer.config';

@ApiTags('AI')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly documentProcessor: DocumentProcessorService,
    private readonly quizHelpService: QuizHelpService,
    private readonly codeReviewService: CodeReviewService,
    private readonly studySuggestionsService: StudySuggestionsService,
  ) {}

  @Post('ask')
  @ApiOperation({ summary: 'Ask AI a question' })
  @ApiResponse({
    status: 201,
    description: 'AI response generated successfully',
    type: AiResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiResponse({ status: 429, description: 'Rate limit exceeded' })
  async askAi(
    @CurrentUser() user: any,
    @Body() askDto: AskAiDto,
  ): Promise<AiResponseDto> {
    return this.aiService.askAi(user.sub, askDto);
  }

  @Get('conversations/:userId')
  @ApiOperation({ summary: 'Get user conversation history' })
  @ApiResponse({
    status: 200,
    description: 'Conversations retrieved successfully',
    type: ConversationListDto,
  })
  async getConversations(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Query() filters: ConversationFilterDto,
  ): Promise<ConversationListDto> {
    // Ensure users can only access their own conversations
    if (user.sub !== userId) {
      throw new BadRequestException('Access denied');
    }
    return this.aiService.getConversations(userId, filters);
  }

  @Post('conversations/:conversationId/feedback')
  @ApiOperation({ summary: 'Rate AI response' })
  @ApiResponse({
    status: 201,
    description: 'Feedback submitted successfully',
    type: FeedbackResponseDto,
  })
  async addFeedback(
    @CurrentUser() user: any,
    @Param('conversationId') conversationId: string,
    @Body() feedbackDto: CreateFeedbackDto,
  ): Promise<FeedbackResponseDto> {
    // Extract message ID from conversation - this would need the actual message ID
    // For now, we'll assume it's passed in the DTO or URL
    const messageId = conversationId; // Simplified - should be separate endpoint
    return this.aiService.addFeedback(user.sub, messageId, feedbackDto);
  }

  @Post('upload-document')
  @ApiOperation({ summary: 'Upload document for RAG processing' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Document file and metadata',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        metadata: {
          type: 'string',
          description: 'JSON string with document metadata',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Document uploaded and processing started',
    type: DocumentProcessingResponseDto,
  })
  @UseInterceptors(FileInterceptor('file', multerConfig))
  async uploadDocument(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
    @Body('metadata') metadata: string,
  ): Promise<DocumentProcessingResponseDto> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    let parsedMetadata: UploadDocumentDto;
    try {
      parsedMetadata = JSON.parse(metadata);
    } catch (error) {
      throw new BadRequestException('Invalid metadata JSON');
    }

    // Create document record and start processing
    // This is simplified - would need full implementation
    return {
      documentId: 'doc-' + Date.now(),
      status: 'processing',
      chunkCount: 0,
      message: 'Document upload started',
    };
  }

  @Get('suggestions/:courseId')
  @ApiOperation({ summary: 'Get AI-generated study suggestions' })
  @ApiResponse({
    status: 200,
    description: 'Study suggestions generated successfully',
    type: StudySuggestionsResponseDto,
  })
  async getStudySuggestions(
    @CurrentUser() user: any,
    @Param('courseId') courseId: string,
    @Query() query: { type?: string },
  ): Promise<StudySuggestionsResponseDto> {
    const suggestionsDto: StudySuggestionsDto = {
      courseId,
      suggestionType: query.type as any,
    };
    return this.studySuggestionsService.generateStudySuggestions(
      user.sub,
      suggestionsDto,
    );
  }

  @Post('quiz-help/:quizId')
  @ApiOperation({ summary: 'Get AI help for quiz questions' })
  @ApiResponse({
    status: 201,
    description: 'Quiz help provided successfully',
    type: QuizHelpResponseDto,
  })
  async getQuizHelp(
    @CurrentUser() user: any,
    @Param('quizId') quizId: string,
    @Body() helpDto: Omit<QuizHelpDto, 'quizId'>,
  ): Promise<QuizHelpResponseDto> {
    const quizHelpDto: QuizHelpDto = {
      ...helpDto,
      quizId,
    };
    return this.quizHelpService.getQuizHelp(user.sub, quizHelpDto);
  }

  @Post('code-review')
  @ApiOperation({ summary: 'AI code review for programming courses' })
  @ApiResponse({
    status: 201,
    description: 'Code review completed successfully',
    type: CodeReviewResponseDto,
  })
  async reviewCode(
    @CurrentUser() user: any,
    @Body() codeReviewDto: CodeReviewDto,
  ): Promise<CodeReviewResponseDto> {
    return this.codeReviewService.reviewCode(user.sub, codeReviewDto);
  }

  @Delete('conversations/:conversationId')
  @ApiOperation({ summary: 'Delete a conversation' })
  @ApiResponse({ status: 200, description: 'Conversation deleted successfully' })
  async deleteConversation(
    @CurrentUser() user: any,
    @Param('conversationId') conversationId: string,
  ): Promise<{ message: string }> {
    await this.aiService.deleteConversation(user.sub, conversationId);
    return { message: 'Conversation deleted successfully' };
  }

  @Put('conversations/:conversationId/title')
  @ApiOperation({ summary: 'Update conversation title' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Title updated successfully' })
  async updateConversationTitle(
    @CurrentUser() user: any,
    @Param('conversationId') conversationId: string,
    @Body('title') title: string,
  ): Promise<{ message: string }> {
    await this.aiService.updateConversationTitle(user.sub, conversationId, title);
    return { message: 'Title updated successfully' };
  }

  @Get('usage/:userId')
  @ApiOperation({ summary: 'Get AI usage statistics' })
  @ApiResponse({
    status: 200,
    description: 'Usage statistics retrieved successfully',
  })
  async getUsageStatistics(
    @CurrentUser() user: any,
    @Param('userId') userId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<any> {
    // Ensure users can only access their own usage
    if (user.sub !== userId) {
      throw new BadRequestException('Access denied');
    }

    // This would integrate with OpenAIService.getUserUsage
    return {
      totalCost: 5.67,
      totalTokens: 25000,
      usageByType: {
        chat: { cost: 2.34, tokens: 12000 },
        quiz_help: { cost: 1.23, tokens: 6000 },
        code_review: { cost: 1.45, tokens: 5000 },
        study_suggestions: { cost: 0.65, tokens: 2000 },
      },
    };
  }

  @Get('analytics/dashboard')
  @ApiOperation({ summary: 'Get AI analytics dashboard data' })
  @ApiResponse({
    status: 200,
    description: 'Analytics data retrieved successfully',
  })
  async getAnalyticsDashboard(@CurrentUser() user: any): Promise<any> {
    // This would be populated with real analytics data
    return {
      totalQuestions: 1250,
      averageResponseTime: 2.3,
      userSatisfaction: 4.6,
      mostPopularTopics: [
        'JavaScript fundamentals',
        'React components',
        'Database queries',
        'Algorithm optimization',
      ],
      responseAccuracy: 89.5,
      costOptimization: {
        monthlyCost: 234.56,
        costPerQuestion: 0.18,
        tokensPerQuestion: 890,
      },
    };
  }
}