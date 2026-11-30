import { ApiProperty } from '@nestjs/swagger';
import { ClosingPeriodStatus } from '@prisma/client';
import * as Validators from 'class-validator';

export class CreateClosingPeriodDto {
	@ApiProperty()
	@Validators.IsString()
	@Validators.IsNotEmpty()
	periodName: string;

	@ApiProperty()
	@Validators.IsDateString()
	startDate: string;

	@ApiProperty()
	@Validators.IsDateString()
	endDate: string;

	@ApiProperty({ enum: ClosingPeriodStatus })
	@Validators.IsEnum(ClosingPeriodStatus)
	status: ClosingPeriodStatus;
}
