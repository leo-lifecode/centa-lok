import { ApiPropertyOptional } from '@nestjs/swagger';
import { ClosingPeriodStatus } from '@prisma/client';
import * as Transformers from 'class-transformer';
import * as Validators from 'class-validator';

export class GetClosingPeriodDto {
	@ApiPropertyOptional({ default: 1 })
	@Transformers.Type(() => Number)
	@Validators.IsOptional()
	@Validators.IsInt()
	page?: number = 1;

	@ApiPropertyOptional({ default: 10 })
	@Transformers.Type(() => Number)
	@Validators.IsOptional()
	@Validators.IsInt()
	limit?: number = 10;

	@ApiPropertyOptional()
	@Validators.IsOptional()
	@Validators.IsString()
	periodName?: string;

	@ApiPropertyOptional({ enum: ClosingPeriodStatus })
	@Validators.IsOptional()
	@Validators.IsEnum(ClosingPeriodStatus)
	status?: ClosingPeriodStatus;

	@ApiPropertyOptional()
	@Validators.IsOptional()
	@Validators.IsDateString()
	startDate?: string;

	@ApiPropertyOptional()
	@Validators.IsOptional()
	@Validators.IsDateString()
	endDate?: string;

	@ApiPropertyOptional({
		enum: ['periodName', 'startDate', 'endDate', 'createdAt'],
		default: 'createdAt',
	})
	@Validators.IsOptional()
	@Validators.IsIn(['periodName', 'startDate', 'endDate', 'createdAt'])
	sortBy?: string = 'createdAt';

	@ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
	@Validators.IsOptional()
	@Validators.IsIn(['asc', 'desc'])
	sortOrder?: 'asc' | 'desc' = 'desc';
}
