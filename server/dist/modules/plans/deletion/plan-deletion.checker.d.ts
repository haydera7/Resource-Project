import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
export declare class PlanDeletionChecker implements OnModuleInit {
    private readonly deletionGuard;
    private readonly subscriptionsRepository;
    constructor(deletionGuard: DeletionGuardService, subscriptionsRepository: Repository<Subscription>);
    onModuleInit(): void;
}
