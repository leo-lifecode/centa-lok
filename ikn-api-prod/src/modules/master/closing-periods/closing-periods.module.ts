import { Module } from '@nestjs/common';
import { HelperGlobal } from '@src/common/utils/helper/helper';
import { ClosingPeriodsController } from './closing-periods.controller';
import { ClosingPeriodsService } from './closing-periods.service';

@Module({
	controllers: [ClosingPeriodsController],
	providers: [HelperGlobal, ClosingPeriodsService],
})
export class ClosingPeriodsModule {}
