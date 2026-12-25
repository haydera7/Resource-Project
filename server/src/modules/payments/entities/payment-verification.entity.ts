import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { PaymentDecision } from '../enums/payment.enums';
import { Payment } from './payment.entity';

@Entity('payment_verifications')
export class PaymentVerification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'payment_id', type: 'uuid', unique: true })
  paymentId!: string;

  @OneToOne(() => Payment, (p) => p.verification, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'payment_id' })
  payment!: Payment;

  @Column({
    type: 'enum',
    enum: PaymentDecision,
    enumName: 'payment_decision_enum',
  })
  decision!: PaymentDecision;

  @Column({ type: 'text', nullable: true })
  reason!: string | null;

  @Column({ name: 'verified_by_id', type: 'uuid' })
  verifiedById!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'verified_by_id' })
  verifiedBy!: User;

  @Column({ name: 'decided_at', type: 'timestamptz' })
  decidedAt!: Date;
}
