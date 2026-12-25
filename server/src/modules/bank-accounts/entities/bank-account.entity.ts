import { Column, DeleteDateColumn, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import {
  BankAccountStatus,
  BankAccountType,
} from '../enums/bank-account.enums';

@Entity('bank_accounts')
@Index(
  'uq_bank_accounts_institution_number',
  ['institutionKey', 'accountNumber'],
  {
    unique: true,
    where: '"deleted_at" IS NULL',
  },
)
@Index('idx_bank_accounts_status', ['status'])
export class BankAccount extends BaseEntity {
  @Column({ name: 'bank_name', type: 'varchar', length: 120 })
  bankName!: string;

  @Column({ name: 'institution_key', type: 'varchar', length: 120 })
  institutionKey!: string;

  @Column({ name: 'holder_name', type: 'varchar', length: 150 })
  holderName!: string;

  @Column({ name: 'account_number', type: 'varchar', length: 30 })
  accountNumber!: string;

  @Column({
    type: 'enum',
    enum: BankAccountType,
    enumName: 'bank_account_type_enum',
  })
  type!: BankAccountType;

  @Column({
    type: 'enum',
    enum: BankAccountStatus,
    enumName: 'bank_account_status_enum',
    default: BankAccountStatus.ACTIVE,
  })
  status!: BankAccountStatus;

  @Column({ type: 'text', nullable: true })
  instructions!: string | null;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;
}
