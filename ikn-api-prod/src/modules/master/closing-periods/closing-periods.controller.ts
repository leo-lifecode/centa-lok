
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Query,
	Req,
	UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { ApiTags } from '@nestjs/swagger';

import { ClosingPeriodsService } from './closing-periods.service';

import { CreateClosingPeriodDto } from './dto/create-closing-period.dto';
import { GetClosingPeriodDto } from './dto/get-closing-period.dto';
import { UpdateClosingPeriodDto } from './dto/update-closing-period.dto';


import { SetModuleName } from '@src/shared/guards/module-name.guard';

@ApiTags('Closing Periods')
@Controller({
	path: 'master/closing-periods',
	version: '1',
})
@UseGuards(AuthGuard('jwt'))
@SetModuleName('closing-periods')
export class ClosingPeriodsController {
	constructor(
		private readonly closingPeriodsService: ClosingPeriodsService,
	) {}

	// ==========================================
	// CREATE CLOSING PERIOD
	// ==========================================
	@Post()
	create(
		@Body() createClosingPeriodDto: CreateClosingPeriodDto,
		@Req() req: any,
	) {
		return this.closingPeriodsService.create(
			createClosingPeriodDto,
			req.user.id,
		);
	}

	// ==========================================
	// GET ALL CLOSING PERIODS
	// ==========================================
	@Get()
	findAll(@Query() query: GetClosingPeriodDto) {
		return this.closingPeriodsService.findAll(query);
	}

	// ==========================================
	// GET CLOSING PERIOD BY ID
	// ==========================================
	@Get(':id')
	findOne(@Param('id') id: string) {
		return this.closingPeriodsService.findOne(id);
	}

	// ==========================================
	// UPDATE CLOSING PERIOD
	// ==========================================
	@Patch(':id')
	update(
		@Param('id') id: string,
		@Body() updateClosingPeriodDto: UpdateClosingPeriodDto,
		@Req() req: any,
	) {
		return this.closingPeriodsService.update(
			id,
			updateClosingPeriodDto,
			req.user.id,
		);
	}

	// ==========================================
	// CHANGE CLOSING PERIOD STATUS
	// ==========================================
	@Patch(':id/status')
	updateStatus(
		@Param('id') id: string,
		@Body('status') status: string,
		@Req() req: any,
	) {
		return this.closingPeriodsService.updateStatus(
			id,
			status,
			req.user.id,
		);
	}

	// ==========================================
	// DELETE CLOSING PERIOD
	// ==========================================
	@Delete(':id')
	remove(@Param('id') id: string) {
		return this.closingPeriodsService.remove(id);
	}
}

