import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcademicModule } from '../academic/academic.module';
import { Subscription } from '../subscriptions/entities/subscription.entity';
import { PlansController } from './controllers/plans.controller';
import { PlanDeletionChecker } from './deletion/plan-deletion.checker';
import { PlanLimit } from './entities/plan-limit.entity';
import { Plan } from './entities/plan.entity';
import { PlansService } from './services/plans.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Plan, PlanLimit, Subscription]),
    AcademicModule,
  ],
  controllers: [PlansController],
  providers: [PlansService, PlanDeletionChecker],
  exports: [PlansService],
})
export class PlansModule {}
