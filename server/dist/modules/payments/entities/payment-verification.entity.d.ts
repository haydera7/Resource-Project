import { User } from '../../users/entities/user.entity';
import { PaymentDecision } from '../enums/payment.enums';
import { Payment } from './payment.entity';
export declare class PaymentVerification {
    id: string;
    paymentId: string;
    payment: Payment;
    decision: PaymentDecision;
    reason: string | null;
    verifiedById: string;
    verifiedBy: User;
    decidedAt: Date;
}
