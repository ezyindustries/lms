import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiUsage, UsageType } from '../entities/ai-usage.entity';
import {
  ChatPromptTemplate,
  HumanMessagePromptTemplate,
  SystemMessagePromptTemplate,
} from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';

export interface ChatResponse {
  content: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cost: number;
  };
  model: string;
  finishReason: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

@Injectable()
export class OpenAIService {
  private readonly logger = new Logger(OpenAIService.name);
  private chatModel: ChatOpenAI;

  // Pricing per 1K tokens (as of 2024)
  private readonly pricing = {
    'gpt-4o': { input: 0.005, output: 0.015 },
    'gpt-4o-mini': { input: 0.00015, output: 0.0006 },
    'gpt-3.5-turbo': { input: 0.0005, output: 0.0015 },
  };

  constructor(
    private configService: ConfigService,
    @InjectRepository(AiUsage)
    private usageRepository: Repository<AiUsage>,
  ) {
    this.chatModel = new ChatOpenAI({
      model: 'gpt-4o-mini',
      temperature: 0.7,
      maxTokens: 2000,
      openAIApiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async chat(
    messages: ChatMessage[],
    options: {
      model?: string;
      temperature?: number;
      maxTokens?: number;
      userId?: string;
      usageType?: UsageType;
    } = {},
  ): Promise<ChatResponse> {
    try {
      const {
        model = 'gpt-4o-mini',
        temperature = 0.7,
        maxTokens = 2000,
        userId,
        usageType = UsageType.CHAT,
      } = options;

      // Create chat instance with specified parameters
      const chat = new ChatOpenAI({
        model,
        temperature,
        maxTokens,
        openAIApiKey: this.configService.get<string>('OPENAI_API_KEY'),
      });

      // Convert messages to LangChain format
      const langchainMessages = messages.map((msg) => {
        switch (msg.role) {
          case 'system':
            return SystemMessagePromptTemplate.fromTemplate(msg.content);
          case 'user':
            return HumanMessagePromptTemplate.fromTemplate(msg.content);
          case 'assistant':
            // For assistant messages, we'll include them in the conversation history
            return HumanMessagePromptTemplate.fromTemplate(`Assistant: ${msg.content}`);
          default:
            throw new Error(`Unknown message role: ${msg.role}`);
        }
      });

      // Create prompt template
      const prompt = ChatPromptTemplate.fromMessages(langchainMessages);

      // Create chain
      const chain = RunnableSequence.from([
        prompt,
        chat,
        new StringOutputParser(),
      ]);

      // Execute the chain
      const response = await chain.invoke({});

      // Calculate usage (approximation - actual usage tracking would require OpenAI's usage API)
      const inputTokens = this.estimateTokens(
        messages.map((m) => m.content).join(' '),
      );
      const outputTokens = this.estimateTokens(response);
      const totalTokens = inputTokens + outputTokens;
      const cost = this.calculateCost(model, inputTokens, outputTokens);

      // Record usage if userId provided
      if (userId) {
        await this.recordUsage({
          userId,
          type: usageType,
          inputTokens,
          outputTokens,
          cost,
          model,
          metadata: {
            temperature,
            maxTokens,
            messageCount: messages.length,
          },
        });
      }

      return {
        content: response,
        usage: {
          inputTokens,
          outputTokens,
          totalTokens,
          cost,
        },
        model,
        finishReason: 'stop', // Simplified - would need actual response metadata
      };
    } catch (error) {
      this.logger.error('Error in OpenAI chat:', error);
      throw error;
    }
  }

  async generateSystemPrompt(
    type: 'general' | 'quiz_help' | 'code_review' | 'study_suggestions',
    context: Record<string, any> = {},
  ): Promise<string> {
    const basePrompt = `You are an AI tutor for OmniLearn, an educational platform. You are helpful, accurate, and educational in your responses.

Guidelines:
- Provide clear, concise, and educational responses
- Encourage learning and critical thinking
- If you're unsure about something, admit it and suggest alternatives
- Use appropriate educational language for the user's level
- Provide examples when helpful
- Cite sources when referencing course materials`;

    switch (type) {
      case 'quiz_help':
        return `${basePrompt}

You are specifically helping with quiz questions. Your role is to:
- Provide hints and guidance without giving direct answers
- Help students understand concepts rather than just solve problems
- Encourage thinking through the problem step-by-step
- Suggest relevant study materials when appropriate
- Build confidence while maintaining educational integrity`;

      case 'code_review':
        return `${basePrompt}

You are conducting a code review. Focus on:
- Code quality, readability, and maintainability
- Security best practices and potential vulnerabilities
- Performance considerations
- Adherence to coding standards and best practices
- Constructive feedback with specific improvement suggestions
- Educational explanations for your recommendations`;

      case 'study_suggestions':
        return `${basePrompt}

You are providing personalized study recommendations. Consider:
- The student's current progress and performance
- Learning patterns and preferences
- Time constraints and goals
- Prerequisite knowledge and skill gaps
- Optimal learning sequences and pacing
- Various learning modalities (visual, auditory, kinesthetic)`;

      default:
        return basePrompt;
    }
  }

  async moderateContent(content: string): Promise<{
    isAppropriate: boolean;
    categories: string[];
    confidence: number;
  }> {
    try {
      const moderationPrompt = `Analyze the following content for educational appropriateness. Consider:
- Inappropriate language or content
- Off-topic discussions
- Potential harmful information
- Academic integrity concerns

Content to analyze: "${content}"

Respond with a JSON object containing:
- isAppropriate: boolean
- categories: array of concern categories (if any)
- confidence: number between 0-1`;

      const response = await this.chat(
        [
          {
            role: 'system',
            content: moderationPrompt,
          },
          {
            role: 'user',
            content: content,
          },
        ],
        {
          temperature: 0.1,
          maxTokens: 200,
          usageType: UsageType.CHAT,
        },
      );

      try {
        const result = JSON.parse(response.content);
        return {
          isAppropriate: result.isAppropriate ?? true,
          categories: result.categories ?? [],
          confidence: result.confidence ?? 0.5,
        };
      } catch (parseError) {
        this.logger.warn('Failed to parse moderation response', parseError);
        return {
          isAppropriate: true,
          categories: [],
          confidence: 0.5,
        };
      }
    } catch (error) {
      this.logger.error('Error in content moderation:', error);
      // Fail safe - assume content is appropriate
      return {
        isAppropriate: true,
        categories: [],
        confidence: 0,
      };
    }
  }

  private estimateTokens(text: string): number {
    // Rough estimation: 1 token ≈ 4 characters for English text
    return Math.ceil(text.length / 4);
  }

  private calculateCost(
    model: string,
    inputTokens: number,
    outputTokens: number,
  ): number {
    const modelPricing = this.pricing[model] || this.pricing['gpt-4o-mini'];
    const inputCost = (inputTokens / 1000) * modelPricing.input;
    const outputCost = (outputTokens / 1000) * modelPricing.output;
    return Number((inputCost + outputCost).toFixed(6));
  }

  private async recordUsage(usage: {
    userId: string;
    type: UsageType;
    inputTokens: number;
    outputTokens: number;
    cost: number;
    model: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    try {
      await this.usageRepository.save({
        userId: usage.userId,
        type: usage.type,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        cost: usage.cost,
        model: usage.model,
        metadata: usage.metadata,
      });
    } catch (error) {
      this.logger.error('Error recording usage:', error);
      // Don't throw - usage tracking shouldn't break the main flow
    }
  }

  async getUserUsage(
    userId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<{
    totalCost: number;
    totalTokens: number;
    usageByType: Record<UsageType, { cost: number; tokens: number }>;
  }> {
    const queryBuilder = this.usageRepository
      .createQueryBuilder('usage')
      .where('usage.userId = :userId', { userId });

    if (startDate) {
      queryBuilder.andWhere('usage.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('usage.createdAt <= :endDate', { endDate });
    }

    const usageRecords = await queryBuilder.getMany();

    const totalCost = usageRecords.reduce((sum, record) => sum + Number(record.cost), 0);
    const totalTokens = usageRecords.reduce(
      (sum, record) => sum + record.inputTokens + record.outputTokens,
      0,
    );

    const usageByType = {} as Record<UsageType, { cost: number; tokens: number }>;
    Object.values(UsageType).forEach((type) => {
      usageByType[type] = { cost: 0, tokens: 0 };
    });

    usageRecords.forEach((record) => {
      usageByType[record.type].cost += Number(record.cost);
      usageByType[record.type].tokens += record.inputTokens + record.outputTokens;
    });

    return {
      totalCost,
      totalTokens,
      usageByType,
    };
  }
}