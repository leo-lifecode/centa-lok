import { ApiPropertyOptional } from '@nestjs/swagger';
import { ClosingPeriodStatus } from '@prisma/client';
import * as Validators from 'class-validator';

export class UpdateClosingPeriodDto {
	@Validators.IsOptional()
	@Validators.IsString({ message: 'periodName harus string' })
	@Validators.IsNotEmpty({ message: 'periodName tidak boleh kosong' })
	@Validators.MaxLength(255, { message: 'periodName maksimal 255 karakter' })
	@ApiPropertyOptional({ description: 'Nama periode', type: String })
	periodName?: string;

	@Validators.IsOptional()
	@Validators.IsDateString({}, { message: 'startDate harus berupa tanggal (YYYY-MM-DD)' })
	@ApiPropertyOptional({ description: 'Tanggal mulai periode', type: String, example: '2026-11-01' })
	startDate?: string;

	@Validators.IsOptional()
	@Validators.IsDateString({}, { message: 'endDate harus berupa tanggal (YYYY-MM-DD)' })
	@ApiPropertyOptional({ description: 'Tanggal akhir periode', type: String, example: '2026-11-30' })
	endDate?: string;

	@Validators.IsOptional()
	@Validators.IsEnum(ClosingPeriodStatus, { message: 'status harus open atau closed' })
	@ApiPropertyOptional({ enum: ClosingPeriodStatus, description: 'open = terbuka, closed = ditutup' })
	status?: ClosingPeriodStatus;
}
