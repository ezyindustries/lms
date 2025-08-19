import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from '../entities/conversation.entity';
import { Message, MessageRole, MessageType } from '../entities/message.entity';
import { MessageFeedback, FeedbackType } from '../entities/message-feedback.entity';
import { OpenAIService, ChatMessage } from './openai.service';
import { VectorService } from './vector.service';
import { UsageType } from '../entities/ai-usage.entity';
import { AskAiDto } from '../dto/ask-ai.dto';
import { AiResponseDto } from '../dto/ai-response.dto';
import { ConversationDto, ConversationListDto, ConversationFilterDto } from '../dto/conversation.dto';
import { CreateFeedbackDto, FeedbackResponseDto } from '../dto/feedback.dto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    @InjectRepository(Conversation)
    private conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    @InjectRepository(MessageFeedback)
    private feedbackRepository: Repository<MessageFeedback>,
    private openaiService: OpenAIService,
    private vectorService: VectorService,
  ) {}

  async askAi(userId: string, askDto: AskAiDto): Promise<AiResponseDto> {
    try {
      this.logger.log(`Processing AI request from user ${userId}`);

      // Content moderation
      const moderation = await this.openaiService.moderateContent(askDto.message);
      if (!moderation.isAppropriate) {
        throw new Error(
          `Content violates policy: ${moderation.categories.join(', ')}`,
        );
      }

      let conversation: Conversation;

      // Get or create conversation
      if (askDto.conversationId) {
        conversation = await this.conversationRepository.findOne({
          where: { id: askDto.conversationId, userId },
          relations: ['messages'],
        });

        if (!conversation) {
          throw new NotFoundException('Conversation not found');
        }
      } else {
        // Create new conversation
        conversation = await this.conversationRepository.save({
          title: this.generateConversationTitle(askDto.message),
          context: askDto.context ? JSON.stringify(askDto.context) : '',
          userId,
          courseId: askDto.courseId,
          metadata: {
            type: askDto.type,
            includeCourseContext: askDto.includeCourseContext,
          },
        });
      }

      // Save user message
      const userMessage = await this.messageRepository.save({
        content: askDto.message,
        role: MessageRole.USER,
        type: askDto.type || MessageType.TEXT,
        conversationId: conversation.id,
        metadata: askDto.context,
      });

      // Get relevant context from vector database
      let contextMessages: string[] = [];
      if (askDto.includeCourseContext && askDto.courseId) {
        const similarChunks = await this.vectorService.similaritySearch(
          askDto.message,
          {
            limit: 5,
            threshold: 0.7,
            courseId: askDto.courseId,
          },
        );

        contextMessages = similarChunks.map(
          (chunk) => `Source: ${chunk.metadata.filename}\n${chunk.content}`,
        );
      }

      // Build conversation history
      const conversationHistory: ChatMessage[] = [];

      // Add system prompt
      const systemPrompt = await this.openaiService.generateSystemPrompt(
        'general',
        {
          courseId: askDto.courseId,
          conversationType: askDto.type,
          hasContext: contextMessages.length > 0,
        },
      );

      conversationHistory.push({
        role: 'system',
        content: systemPrompt,
      });

      // Add context if available
      if (contextMessages.length > 0) {
        conversationHistory.push({
          role: 'system',
          content: `Relevant course materials:\n\n${contextMessages.join('\n\n---\n\n')}`,
        });
      }

      // Add recent conversation history (last 5 messages)
      const recentMessages = conversation.messages
        ?.slice(-5)
        ?.map((msg) => ({
          role: msg.role === MessageRole.USER ? 'user' : 'assistant',
          content: msg.content,
        })) || [];

      conversationHistory.push(...recentMessages);

      // Add current user message
      conversationHistory.push({
        role: 'user',
        content: askDto.message,
      });

      // Get AI response
      const aiResponse = await this.openaiService.chat(conversationHistory, {
        userId,
        usageType: this.mapMessageTypeToUsageType(askDto.type),
        temperature: 0.7,
        maxTokens: 2000,
      });

      // Save AI message
      const aiMessage = await this.messageRepository.save({
        content: aiResponse.content,
        role: MessageRole.ASSISTANT,
        type: askDto.type || MessageType.TEXT,
        conversationId: conversation.id,
        tokenCount: aiResponse.usage.totalTokens,
        cost: aiResponse.usage.cost,
        citationSources: contextMessages.length > 0 
          ? contextMessages.map((_, index) => `Source ${index + 1}`).join(', ')
          : null,
        metadata: {
          model: aiResponse.model,
          finishReason: aiResponse.finishReason,
          contextChunks: contextMessages.length,
        },
      });

      return {
        message: aiResponse.content,
        conversationId: conversation.id,
        messageId: aiMessage.id,
        type: askDto.type || MessageType.TEXT,
        sources: contextMessages.length > 0 
          ? contextMessages.map((chunk, index) => `Source ${index + 1}`)
          : undefined,
        confidence: contextMessages.length > 0 ? 0.8 : 0.6, // Higher confidence with context
        usage: aiResponse.usage,
        timestamp: aiMessage.createdAt,
      };
    } catch (error) {
      this.logger.error('Error processing AI request:', error);
      throw error;
    }
  }

  async getConversations(
    userId: string,
    filters: ConversationFilterDto,
  ): Promise<ConversationListDto> {
    const { page = 1, limit = 10, courseId, search } = filters;
    const skip = (page - 1) * limit;

    let queryBuilder = this.conversationRepository
      .createQueryBuilder('conversation')
      .leftJoinAndSelect('conversation.messages', 'message')
      .where('conversation.userId = :userId', { userId })
      .orderBy('conversation.updatedAt', 'DESC');

    if (courseId) {
      queryBuilder = queryBuilder.andWhere('conversation.courseId = :courseId', {
        courseId,
      });
    }

    if (search) {
      queryBuilder = queryBuilder.andWhere(
        '(conversation.title ILIKE :search OR message.content ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [conversations, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    const conversationDtos: ConversationDto[] = conversations.map((conv) => ({
      id: conv.id,
      title: conv.title,
      context: conv.context,
      courseId: conv.courseId,
      messages: conv.messages?.map((msg) => ({
        id: msg.id,
        content: msg.content,
        role: msg.role,
        type: msg.type,
        citationSources: msg.citationSources,
        createdAt: msg.createdAt,
        metadata: msg.metadata,
      })) || [],
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
    }));

    return {
      conversations: conversationDtos,
      total,
      page,
      limit,
    };
  }

  async addFeedback(
    userId: string,
    messageId: string,
    feedbackDto: CreateFeedbackDto,
  ): Promise<FeedbackResponseDto> {
    // Check if message exists and user has access
    const message = await this.messageRepository.findOne({
      where: { id: messageId },
      relations: ['conversation'],
    });

    if (!message || message.conversation.userId !== userId) {
      throw new NotFoundException('Message not found');
    }

    // Check if feedback already exists
    const existingFeedback = await this.feedbackRepository.findOne({
      where: { messageId, userId },
    });

    if (existingFeedback) {
      // Update existing feedback
      await this.feedbackRepository.update(existingFeedback.id, {
        type: feedbackDto.type,
        comment: feedbackDto.comment,
        rating: feedbackDto.rating,
      });

      return {
        id: existingFeedback.id,
        type: feedbackDto.type,
        comment: feedbackDto.comment,
        rating: feedbackDto.rating,
        messageId,
        userId,
        createdAt: existingFeedback.createdAt,
      };
    } else {
      // Create new feedback
      const feedback = await this.feedbackRepository.save({
        type: feedbackDto.type,
        comment: feedbackDto.comment,
        rating: feedbackDto.rating,
        messageId,
        userId,
      });

      return {
        id: feedback.id,
        type: feedback.type,
        comment: feedback.comment,
        rating: feedback.rating,
        messageId,
        userId,
        createdAt: feedback.createdAt,
      };
    }
  }

  async deleteConversation(userId: string, conversationId: string): Promise<void> {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId, userId },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    await this.conversationRepository.delete(conversationId);
  }

  async updateConversationTitle(
    userId: string,
    conversationId: string,
    title: string,
  ): Promise<ConversationDto> {
    const conversation = await this.conversationRepository.findOne({
      where: { id: conversationId, userId },
      relations: ['messages'],
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    await this.conversationRepository.update(conversationId, { title });
    conversation.title = title;

    return {
      id: conversation.id,
      title: conversation.title,
      context: conversation.context,
      courseId: conversation.courseId,
      messages: conversation.messages?.map((msg) => ({
        id: msg.id,
        content: msg.content,
        role: msg.role,
        type: msg.type,
        citationSources: msg.citationSources,
        createdAt: msg.createdAt,
        metadata: msg.metadata,
      })) || [],
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
    };
  }

  private generateConversationTitle(firstMessage: string): string {
    // Generate a title based on the first message
    const words = firstMessage.split(' ').slice(0, 6);
    return words.join(' ') + (firstMessage.split(' ').length > 6 ? '...' : '');
  }

  private mapMessageTypeToUsageType(messageType?: MessageType): UsageType {
    switch (messageType) {
      case MessageType.CODE:
        return UsageType.CODE_REVIEW;
      case MessageType.QUIZ_HELP:
        return UsageType.QUIZ_HELP;
      case MessageType.PDF_ANALYSIS:
        return UsageType.DOCUMENT_PROCESSING;
      case MessageType.STUDY_SUGGESTION:
        return UsageType.STUDY_SUGGESTIONS;
      default:
        return UsageType.CHAT;
    }
  }
}