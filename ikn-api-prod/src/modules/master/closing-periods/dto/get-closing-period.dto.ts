import { ApiPropertyOptional } from '@nestjs/swagger';
import { ClosingPeriodStatus } from '@prisma/client';
import * as Transformers from 'class-transformer';
import * as Validators from 'class-validator';

export class GetClosingPeriodDto {
	@Validators.IsOptional()
	@Transformers.Type(() => Number)
	@Validators.IsNumber()
	page?: number = 1;

	@Validators.IsOptional()
	@Transformers.Type(() => Number)
	@Validators.IsNumber()
	limit?: number = 10;

	@ApiPropertyOptional({ description: 'Cari nama periode' })
	@Validators.IsOptional()
	@Validators.IsString()
	periodName?: string;

	@ApiPropertyOptional({ enum: ClosingPeriodStatus })
	@Validators.IsOptional()
	@Validators.IsEnum(ClosingPeriodStatus, { message: 'status harus open atau closed' })
	status?: ClosingPeriodStatus;

	@ApiPropertyOptional({ description: 'Tahun (periode yang beririsan dengan tahun ini)', example: 2026 })
	@Validators.IsOptional()
	@Transformers.Type(() => Number)
	@Validators.IsNumber()
	year?: number;
}
