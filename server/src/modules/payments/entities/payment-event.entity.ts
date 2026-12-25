import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { PaymentStatus } from '../enums/payment.enums';
import { Payment } from './payment.entity';

@Entity('payment_events')
@Index('idx_payment_events_payment_created', ['paymentId', 'createdAt'])
export class PaymentEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'payment_id', type: 'uuid' })
  paymentId!: string;

  @ManyToOne(() => Payment, (p) => p.events, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'payment_id' })
  payment!: Payment;

  @Column({
    name: 'from_status',
    type: 'enum',
    enum: PaymentStatus,
    enumName: 'payment_status_enum',
    nullable: true,
  })
  fromStatus!: PaymentStatus | null;

  @Column({
    name: 'to_status',
    type: 'enum',
    enum: PaymentStatus,
    enumName: 'payment_status_enum',
  })
  toStatus!: PaymentStatus;

  @Column({ name: 'actor_id', type: 'uuid', nullable: true })
  actorId!: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'actor_id' })
  actor!: User | null;

  @Column({ type: 'text', nullable: true })
  note!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
