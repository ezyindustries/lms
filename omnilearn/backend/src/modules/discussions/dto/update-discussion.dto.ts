import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateDiscussionDto } from './create-discussion.dto';

export class UpdateDiscussionDto extends PartialType(
  OmitType(CreateDiscussionDto, ['type'] as const)
) {}