import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcademicModule } from '../academic/academic.module';
import { BankAccountsModule } from '../bank-accounts/bank-accounts.module';
import { ResourcesModule } from '../resources/resources.module';
import { StorageModule } from '../storage/storage.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { PaymentsController } from './controllers/payments.controller';
import { StudentPaymentsController } from './controllers/student-payments.controller';
import { PaymentDeletionChecker } from './deletion/payment-deletion.checker';
import { PaymentEvent } from './entities/payment-event.entity';
import { PaymentVerification } from './entities/payment-verification.entity';
import { Payment } from './entities/payment.entity';
import { PaymentsService } from './services/payments.service';
import { ReceiptProcessorService } from './services/receipt-processor.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, PaymentVerification, PaymentEvent]),
    AcademicModule,
    SubscriptionsModule,
    BankAccountsModule,
    ResourcesModule,
    StorageModule,
  ],
  controllers: [PaymentsController, StudentPaymentsController],
  providers: [PaymentsService, ReceiptProcessorService, PaymentDeletionChecker],
  exports: [PaymentsService],
})
export class PaymentsModule {}
