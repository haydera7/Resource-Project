import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Payment } from '../entities/payment.entity';
export declare class PaymentDeletionChecker implements OnModuleInit {
    private readonly deletionGuard;
    private readonly paymentsRepository;
    constructor(deletionGuard: DeletionGuardService, paymentsRepository: Repository<Payment>);
    onModuleInit(): void;
}
