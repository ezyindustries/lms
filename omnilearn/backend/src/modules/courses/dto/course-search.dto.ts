import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';
import { CourseFilterDto } from './course-filter.dto';

export class CourseSearchDto extends CourseFilterDto {
  @ApiProperty({
    description: 'Search query string',
    minLength: 2,
    example: 'javascript'
  })
  @IsString()
  @MinLength(2)
  query: string;

  @ApiPropertyOptional({
    description: 'Include instructor name in search',
    default: true
  })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  includeInstructor?: boolean = true;

  @ApiPropertyOptional({
    description: 'Include course description in search',
    default: true
  })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  includeDescription?: boolean = true;

  @ApiPropertyOptional({
    description: 'Include tags in search',
    default: true
  })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  includeTags?: boolean = true;

  @ApiPropertyOptional({
    description: 'Enable fuzzy search for typos',
    default: false
  })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  fuzzySearch?: boolean = false;
}