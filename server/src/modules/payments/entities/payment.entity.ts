import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { type BankAccountSnapshot } from '../../bank-accounts/dto/bank-accounts.dto';
import { BankAccount } from '../../bank-accounts/entities/bank-account.entity';
import { Plan } from '../../plans/entities/plan.entity';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { User } from '../../users/entities/user.entity';
import {
  type PaymentFlag,
  type PaymentPlanSnapshot,
  PaymentStatus,
} from '../enums/payment.enums';
import { PaymentEvent } from './payment-event.entity';
import { PaymentVerification } from './payment-verification.entity';

@Entity('payments')
@Index('idx_payments_student_submitted', ['studentId', 'submittedAt'])
@Index('idx_payments_status_submitted', ['status', 'submittedAt'])
@Index('idx_payments_receipt_sha256', ['receiptSha256'], {
  where: '"receipt_sha256" IS NOT NULL',
})
@Index(
  'uq_payments_institution_ref_active',
  ['institutionKey', 'normalizedReference'],
  {
    unique: true,
    where:
      '"status" IN (\'PENDING\', \'APPROVED\') AND "normalized_reference" IS NOT NULL',
  },
)
@Index('uq_payments_one_pending_per_student', ['studentId'], {
  unique: true,
  where: '"status" = \'PENDING\'',
})
@Index('uq_payments_student_idempotency', ['studentId', 'idempotencyKey'], {
  unique: true,
  where: '"idempotency_key" IS NOT NULL',
})
export class Payment extends BaseEntity {
  @Column({ name: 'student_id', type: 'uuid' })
  studentId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'student_id' })
  student!: User;

  @Column({ name: 'plan_id', type: 'uuid' })
  planId!: string;

  @ManyToOne(() => Plan, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'plan_id' })
  plan!: Plan;

  @Column({ name: 'bank_account_id', type: 'uuid' })
  bankAccountId!: string;

  @ManyToOne(() => BankAccount, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'bank_account_id' })
  bankAccount!: BankAccount;

  @Column({ name: 'account_snapshot', type: 'jsonb' })
  accountSnapshot!: BankAccountSnapshot;

  @Column({ name: 'plan_snapshot', type: 'jsonb' })
  planSnapshot!: PaymentPlanSnapshot;

  @Column({
    name: 'expected_amount',
    type: 'numeric',
    precision: 12,
    scale: 2,
  })
  expectedAmount!: string;

  @Column({ type: 'varchar', length: 10, default: 'ETB' })
  currency!: string;

  @Column({ name: 'institution_key', type: 'varchar', length: 120 })
  institutionKey!: string;

  @Column({
    name: 'transaction_reference',
    type: 'varchar',
    length: 64,
    nullable: true,
  })
  transactionReference!: string | null;

  @Column({
    name: 'normalized_reference',
    type: 'varchar',
    length: 64,
    nullable: true,
  })
  normalizedReference!: string | null;

  @Column({
    name: 'receipt_storage_key',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  receiptStorageKey!: string | null;

  @Column({
    name: 'receipt_mime_type',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  receiptMimeType!: string | null;

  @Column({ name: 'receipt_size_bytes', type: 'bigint', nullable: true })
  receiptSizeBytes!: number | null;

  @Column({
    name: 'receipt_sha256',
    type: 'varchar',
    length: 64,
    nullable: true,
  })
  receiptSha256!: string | null;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    enumName: 'payment_status_enum',
    default: PaymentStatus.PENDING,
  })
  status!: PaymentStatus;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  flags!: PaymentFlag[];

  @Column({
    name: 'idempotency_key',
    type: 'varchar',
    length: 128,
    nullable: true,
  })
  idempotencyKey!: string | null;

  @Column({ name: 'subscription_id', type: 'uuid', nullable: true })
  subscriptionId!: string | null;

  @ManyToOne(() => Subscription, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'subscription_id' })
  subscription!: Subscription | null;

  @Column({ name: 'submitted_at', type: 'timestamptz' })
  submittedAt!: Date;

  @Column({ name: 'decided_at', type: 'timestamptz', nullable: true })
  decidedAt!: Date | null;

  @OneToOne(() => PaymentVerification, (v) => v.payment)
  verification?: PaymentVerification | null;

  @OneToMany(() => PaymentEvent, (e) => e.payment)
  events?: PaymentEvent[];
}
