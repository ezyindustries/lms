import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MessageType } from '../entities/message.entity';

export class AiResponseDto {
  @ApiProperty({
    description: 'AI response message',
  })
  message: string;

  @ApiProperty({
    description: 'Conversation ID',
  })
  conversationId: string;

  @ApiProperty({
    description: 'Message ID',
  })
  messageId: string;

  @ApiProperty({
    description: 'Type of response',
    enum: MessageType,
  })
  type: MessageType;

  @ApiPropertyOptional({
    description: 'Sources used for the response',
  })
  sources?: string[];

  @ApiPropertyOptional({
    description: 'Confidence score (0-1)',
  })
  confidence?: number;

  @ApiPropertyOptional({
    description: 'Token usage information',
  })
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cost: number;
  };

  @ApiPropertyOptional({
    description: 'Response metadata',
  })
  metadata?: Record<string, any>;

  @ApiProperty({
    description: 'Response timestamp',
  })
  timestamp: Date;
}