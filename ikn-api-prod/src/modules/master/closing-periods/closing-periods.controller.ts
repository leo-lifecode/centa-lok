import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { SetModuleName } from '@shared/guards/module-name.guard';
import { HelperGlobal } from '@src/common/utils/helper/helper';
import { ClosingPeriodsService } from './closing-periods.service';
import { CreateClosingPeriodDto } from './dto/create-closing-period.dto';
import { UpdateClosingPeriodDto } from './dto/update-closing-period.dto';
import { GetClosingPeriodDto } from './dto/get-closing-period.dto';

@Controller({ version: '1' })
@UseGuards(AuthGuard('jwt'))
@SetModuleName('closing-periods')
@ApiTags('Closing Periods')
export class ClosingPeriodsController {
	constructor(
		private readonly closingPeriodsService: ClosingPeriodsService,
		private readonly helperGlobal: HelperGlobal
	) {}

	@Post()
	@ApiBearerAuth()
	@ApiOperation({ summary: 'Tambah periode tutup buku' })
	@ApiBody({ type: CreateClosingPeriodDto })
	create(@Req() req: Request, @Body() dto: CreateClosingPeriodDto) {
		const decoded = this.helperGlobal.decodeJwt(req);
		return this.closingPeriodsService.create(dto, decoded);
	}

	@Get()
	@ApiBearerAuth()
	@ApiOperation({ summary: 'Daftar periode tutup buku' })
	@ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
	@ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
	@ApiQuery({ name: 'year', required: false, type: Number, example: 2026 })
	@ApiQuery({ name: 'status', required: false, enum: ['open', 'closed'] })
	@ApiQuery({ name: 'periodName', required: false, type: String })
	findAll(@Query() query: GetClosingPeriodDto) {
		return this.closingPeriodsService.findAll(query);
	}

	@Get(':id')
	@ApiBearerAuth()
	@ApiOperation({ summary: 'Detail periode tutup buku' })
	findOne(@Param('id') id: string) {
		return this.closingPeriodsService.findOne(id);
	}

	@Patch(':id')
	@ApiBearerAuth()
	@ApiOperation({ summary: 'Ubah periode / buka-tutup periode' })
	update(@Req() req: Request, @Param('id') id: string, @Body() dto: UpdateClosingPeriodDto) {
		const decoded = this.helperGlobal.decodeJwt(req);
		return this.closingPeriodsService.update(id, dto, decoded);
	}
}
