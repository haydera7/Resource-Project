import { PaymentsQueueClient } from '@/components/payments/payments-queue-client';

export const instant = false;

export default function PaymentsPage() {
  return <PaymentsQueueClient />;
}
