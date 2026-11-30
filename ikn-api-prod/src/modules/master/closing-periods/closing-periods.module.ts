import { Module } from '@nestjs/common';

import { ClosingPeriodsService } from './closing-periods.service';
import { ClosingPeriodsController } from './closing-periods.controller';

@Module({
	controllers: [ClosingPeriodsController],
	providers: [ClosingPeriodsService],
	exports: [ClosingPeriodsService],
})
export class ClosingPeriodsModule {}