import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeletionGuardService } from '../../academic/deletion/deletion-guard.service';
import { Payment } from '../entities/payment.entity';
import { PaymentStatus } from '../enums/payment.enums';

@Injectable()
export class PaymentDeletionChecker implements OnModuleInit {
  constructor(
    private readonly deletionGuard: DeletionGuardService,
    @InjectRepository(Payment)
    private readonly paymentsRepository: Repository<Payment>,
  ) {}

  onModuleInit(): void {
    this.deletionGuard.registerChecker({
      entityType: 'plan',
      check: async (planId: string) => {
        const count = await this.paymentsRepository.count({
          where: { planId },
        });
        return count > 0 ? { label: 'payment(s)', count } : null;
      },
    });

    this.deletionGuard.registerChecker({
      entityType: 'bank_account',
      check: async (bankAccountId: string) => {
        const count = await this.paymentsRepository.count({
          where: { bankAccountId, status: PaymentStatus.PENDING },
        });
        return count > 0 ? { label: 'pending payment(s)', count } : null;
      },
    });
  }
}
