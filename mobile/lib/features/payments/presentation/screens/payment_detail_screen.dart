import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';
import 'package:srms_student/features/payments/presentation/controllers/payments_controller.dart';
import 'package:srms_student/features/plans/domain/utils/plan_formatters.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';
import 'package:srms_student/shared/widgets/status_chip.dart';

class PaymentDetailScreen extends ConsumerWidget {
  const PaymentDetailScreen({
    super.key,
    required this.paymentId,
  });

  final String paymentId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final detailAsync = ref.watch(paymentDetailProvider(paymentId));
    final subState = ref.watch(subscriptionControllerProvider);
    final plansAsync = ref.watch(availablePlansProvider);
    final historyState = ref.watch(paymentHistoryControllerProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Payment Details'),
      ),
      body: detailAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) {
          final isNotFound = err is ApiException &&
              err.failure is ServerFailure &&
              (err.failure as ServerFailure).statusCode == 404;
          if (isNotFound) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      Icons.receipt_long_outlined,
                      size: 48,
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                    const SizedBox(height: 12),
                    Text(
                      'Payment not found',
                      style: theme.textTheme.titleMedium,
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'This payment record could not be loaded. Check your notification inbox for updates.',
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 16),
                    FilledButton(
                      onPressed: () => context.go(AppRoutes.notifications),
                      child: const Text('Open Notifications'),
                    ),
                  ],
                ),
              ),
            );
          }
          return ErrorStateView(
            message: err is ApiException
                ? err.failure.displayMessage
                : 'Unable to load payment details.',
            onRetry: () => ref.invalidate(paymentDetailProvider(paymentId)),
          );
        },
        data: (payment) {
          final tone = switch (payment.status) {
            PaymentStatus.PENDING => StatusTone.warning,
            PaymentStatus.APPROVED => StatusTone.success,
            PaymentStatus.REJECTED => StatusTone.danger,
          };

          final canPurchase = subState.subscription?.canPurchase ?? false;
          final hasPending = historyState.currentPendingPayment != null;
          String? matchingPlanId;
          final plans = plansAsync.value ?? const [];
          for (final p in plans) {
            if (p.name.toLowerCase() == payment.planName.toLowerCase()) {
              matchingPlanId = p.id;
              break;
            }
          }

          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              payment.planName,
                              style: theme.textTheme.titleLarge?.copyWith(
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                          StatusChip(
                            label: payment.status.displayLabel,
                            tone: tone,
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                        formatMoney(
                          payment.expectedAmount,
                          currency: payment.currency,
                        ),
                        style: theme.textTheme.headlineSmall?.copyWith(
                          fontWeight: FontWeight.w800,
                          color: theme.colorScheme.primary,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              if (payment.status == PaymentStatus.REJECTED &&
                  payment.rejectionReason != null &&
                  payment.rejectionReason!.trim().isNotEmpty) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.errorContainer,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Rejection Reason',
                        style: theme.textTheme.labelLarge?.copyWith(
                          color: theme.colorScheme.onErrorContainer,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        payment.rejectionReason!,
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: theme.colorScheme.onErrorContainer,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
              const SizedBox(height: 12),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _DetailRow(label: 'Bank', value: payment.bankName),
                      _DetailRow(
                        label: 'Account number',
                        value: payment.accountNumber.isEmpty
                            ? '-'
                            : payment.accountNumber,
                      ),
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          Expanded(
                            child: _DetailRow(
                              label: 'Transaction ID',
                              value: payment.transactionReference ?? 'Not provided',
                            ),
                          ),
                          if (payment.transactionReference != null &&
                              payment.transactionReference!.isNotEmpty)
                            IconButton(
                              tooltip: 'Copy transaction ID',
                              icon: const Icon(Icons.copy, size: 18),
                              onPressed: () {
                                Clipboard.setData(
                                  ClipboardData(
                                    text: payment.transactionReference!,
                                  ),
                                );
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text('Transaction ID copied'),
                                    duration: Duration(seconds: 2),
                                  ),
                                );
                              },
                            ),
                        ],
                      ),
                      _DetailRow(
                        label: 'Receipt attached',
                        value: payment.hasReceipt ? 'Yes' : 'No',
                      ),
                      _DetailRow(
                        label: 'Submitted',
                        value: formatShortDate(payment.submittedAt),
                      ),
                      if (payment.decidedAt != null)
                        _DetailRow(
                          label: 'Decided',
                          value: formatShortDate(payment.decidedAt!),
                        ),
                    ],
                  ),
                ),
              ),
              if (payment.status == PaymentStatus.REJECTED &&
                  canPurchase &&
                  !hasPending) ...[
                const SizedBox(height: 20),
                FilledButton.icon(
                  onPressed: () {
                    if (matchingPlanId != null) {
                      context.push('${AppRoutes.payments}?planId=$matchingPlanId');
                    } else {
                      context.go(AppRoutes.plans);
                    }
                  },
                  icon: const Icon(Icons.refresh),
                  label: const Text('Submit again'),
                ),
              ],
            ],
          );
        },
      ),
    );
  }
}

class _DetailRow extends StatelessWidget {
  const _DetailRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 130,
            child: Text(
              label,
              style: theme.textTheme.bodySmall?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: theme.textTheme.bodyMedium?.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
