import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsObject } from 'class-validator';

export class ProcessPaymentDto {
  @ApiProperty({ example: 'pi_1234567890' })
  @IsString()
  transactionId: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  gatewayResponse?: string;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  additionalData?: Record<string, any>;
}