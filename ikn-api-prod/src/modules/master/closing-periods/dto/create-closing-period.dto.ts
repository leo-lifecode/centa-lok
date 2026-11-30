import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ClosingPeriodStatus } from '@prisma/client';
import * as Validators from 'class-validator';

export class CreateClosingPeriodDto {
	@Validators.IsString({ message: 'periodName harus string' })
	@Validators.IsNotEmpty({ message: 'periodName tidak boleh kosong' })
	@Validators.MaxLength(255, { message: 'periodName maksimal 255 karakter' })
	@ApiProperty({ description: 'Nama periode', type: String, example: 'Periode November 2026' })
	periodName: string;

	@Validators.IsDateString({}, { message: 'startDate harus berupa tanggal (YYYY-MM-DD)' })
	@Validators.IsNotEmpty({ message: 'startDate tidak boleh kosong' })
	@ApiProperty({ description: 'Tanggal mulai periode', type: String, example: '2026-11-01' })
	startDate: string;

	@Validators.IsDateString({}, { message: 'endDate harus berupa tanggal (YYYY-MM-DD)' })
	@Validators.IsNotEmpty({ message: 'endDate tidak boleh kosong' })
	@ApiProperty({ description: 'Tanggal akhir periode', type: String, example: '2026-11-30' })
	endDate: string;

	@Validators.IsOptional()
	@Validators.IsEnum(ClosingPeriodStatus, { message: 'status harus open atau closed' })
	@ApiPropertyOptional({ enum: ClosingPeriodStatus, example: 'open', description: 'Default: open' })
	status?: ClosingPeriodStatus;
}
