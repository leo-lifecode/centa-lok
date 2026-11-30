import { PartialType } from '@nestjs/swagger';
import { CreateClosingPeriodDto } from './create-closing-period.dto';

export class UpdateClosingPeriodDto extends PartialType(
  CreateClosingPeriodDto,
) {}