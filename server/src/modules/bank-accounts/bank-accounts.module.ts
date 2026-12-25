import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AcademicModule } from '../academic/academic.module';
import { BankAccountsController } from './controllers/bank-accounts.controller';
import { StudentBankAccountsController } from './controllers/student-bank-accounts.controller';
import { BankAccountAuditLog } from './entities/bank-account-audit-log.entity';
import { BankAccount } from './entities/bank-account.entity';
import { BankAccountsService } from './services/bank-accounts.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([BankAccount, BankAccountAuditLog]),
    AcademicModule,
  ],
  controllers: [BankAccountsController, StudentBankAccountsController],
  providers: [BankAccountsService],
  exports: [BankAccountsService],
})
export class BankAccountsModule {}
