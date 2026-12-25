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
import { BankAccountAuditAction } from '../enums/bank-account.enums';
import { BankAccount } from './bank-account.entity';

export type BankAccountAuditChanges = Record<
  string,
  { before: unknown; after: unknown }
>;

@Entity('bank_account_audit_logs')
@Index('idx_bank_account_audit_account_created', ['bankAccountId', 'createdAt'])
export class BankAccountAuditLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'bank_account_id', type: 'uuid' })
  bankAccountId!: string;

  @ManyToOne(() => BankAccount, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'bank_account_id' })
  bankAccount!: BankAccount;

  @Column({ name: 'actor_id', type: 'uuid' })
  actorId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'actor_id' })
  actor!: User;

  @Column({
    type: 'enum',
    enum: BankAccountAuditAction,
    enumName: 'bank_account_audit_action_enum',
  })
  action!: BankAccountAuditAction;

  @Column({ type: 'jsonb' })
  changes!: BankAccountAuditChanges;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
