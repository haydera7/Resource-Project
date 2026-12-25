import { Module } from '@nestjs/common';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { ReportsController } from './controllers/reports.controller';
import { ReportsCacheService } from './services/reports-cache.service';
import { ReportsService } from './services/reports.service';

@Module({
  imports: [SubscriptionsModule],
  controllers: [ReportsController],
  providers: [ReportsService, ReportsCacheService],
  exports: [ReportsService],
})
export class ReportsModule {}
