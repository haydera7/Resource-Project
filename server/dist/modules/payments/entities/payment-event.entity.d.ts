import { User } from '../../users/entities/user.entity';
import { PaymentStatus } from '../enums/payment.enums';
import { Payment } from './payment.entity';
export declare class PaymentEvent {
    id: string;
    paymentId: string;
    payment: Payment;
    fromStatus: PaymentStatus | null;
    toStatus: PaymentStatus;
    actorId: string | null;
    actor: User | null;
    note: string | null;
    createdAt: Date;
}
