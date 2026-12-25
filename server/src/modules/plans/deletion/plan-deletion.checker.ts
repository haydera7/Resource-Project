import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Subscription } from '../../subscriptions/entities/subscription.entity';

@Injectable()
export class PlanDeletionChecker implements OnModuleInit {
  constructor(
    private readonly deletionGuard: DeletionGuardService,
    @InjectRepository(Subscription)
    private readonly subscriptionsRepository: Repository<Subscription>,
  ) {}

  onModuleInit(): void {
    this.deletionGuard.registerChecker({
      entityType: 'plan',
      check: async (planId: string) => {
        const count = await this.subscriptionsRepository.count({
          where: { planId },
        });
        return count > 0 ? { label: 'subscription(s)', count } : null;
      },
    });
  }
}
