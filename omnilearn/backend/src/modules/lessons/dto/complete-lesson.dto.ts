import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CompleteLessonDto {
  @ApiProperty({ 
    description: 'Optional feedback or comment upon completion',
    required: false 
  })
  @IsOptional()
  @IsString()
  feedback?: string;
}