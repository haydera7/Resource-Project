import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExaminationAccess } from '../examinations/entities/examination-access.entity';
import { PlanLimit } from '../plans/entities/plan-limit.entity';
import { Plan } from '../plans/entities/plan.entity';
import { Category } from '../resources/entities/category.entity';
import { ResourceAccess } from '../resources/entities/resource-access.entity';
import { Resource } from '../resources/entities/resource.entity';
import { StudentPlansController } from './controllers/student-plans.controller';
import { Subscription } from './entities/subscription.entity';
import { SubscriptionExpiryJob } from './jobs/subscription-expiry.job';
import { StudentRegisteredListener } from './listeners/student-registered.listener';
import { PlanAccessService } from './services/plan-access.service';
import { SubscriptionsService } from './services/subscriptions.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Plan,
      PlanLimit,
      Subscription,
      Category,
      Resource,
      ResourceAccess,
      ExaminationAccess,
    ]),
  ],
  controllers: [StudentPlansController],
  providers: [
    SubscriptionsService,
    PlanAccessService,
    StudentRegisteredListener,
    SubscriptionExpiryJob,
  ],
  exports: [SubscriptionsService, PlanAccessService],
})
export class SubscriptionsModule {}
