import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';
import 'package:srms_student/features/payments/presentation/controllers/payments_controller.dart';
import 'package:srms_student/features/plans/domain/utils/plan_formatters.dart';
import 'package:srms_student/shared/widgets/paginated_list_view.dart';
import 'package:srms_student/shared/widgets/status_chip.dart';

class PaymentHistoryScreen extends ConsumerStatefulWidget {
  const PaymentHistoryScreen({super.key});

  @override
  ConsumerState<PaymentHistoryScreen> createState() =>
      _PaymentHistoryScreenState();
}

class _PaymentHistoryScreenState extends ConsumerState<PaymentHistoryScreen>
    with WidgetsBindingObserver {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    Future.microtask(
      () => ref.read(paymentHistoryControllerProvider.notifier).loadFirstPage(),
    );
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      ref.read(paymentHistoryControllerProvider.notifier).loadFirstPage();
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(paymentHistoryControllerProvider);
    final controller = ref.read(paymentHistoryControllerProvider.notifier);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Payment History'),
      ),
      body: PaginatedListView<Payment>(
        items: state.items,
        hasNextPage: state.hasNextPage,
        isLoading: state.isLoading,
        isLoadingMore: state.isLoadingMore,
        errorMessage: state.errorMessage,
        onRefresh: controller.loadFirstPage,
        onRetry: controller.loadFirstPage,
        onLoadMore: controller.loadNextPage,
        emptyTitle: 'No payments yet',
        emptyMessage:
            'Your plan payment submissions and their verification status will appear here.',
        itemBuilder: (context, payment, _) {
          return _PaymentHistoryCard(
            payment: payment,
            onTap: () => context.push('/payments/${payment.id}'),
          );
        },
      ),
    );
  }
}

class _PaymentHistoryCard extends StatelessWidget {
  const _PaymentHistoryCard({
    required this.payment,
    required this.onTap,
  });

  final Payment payment;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final tone = switch (payment.status) {
      PaymentStatus.PENDING => StatusTone.warning,
      PaymentStatus.APPROVED => StatusTone.success,
      PaymentStatus.REJECTED => StatusTone.danger,
    };

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      payment.planName,
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  StatusChip(label: payment.status.displayLabel, tone: tone),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                '${formatMoney(payment.expectedAmount, currency: payment.currency)} · ${payment.bankName}',
                style: theme.textTheme.bodyMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                'Submitted ${formatShortDate(payment.submittedAt)}',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
              if (payment.status == PaymentStatus.REJECTED &&
                  payment.rejectionReason != null &&
                  payment.rejectionReason!.trim().isNotEmpty) ...[
                const SizedBox(height: 10),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.errorContainer,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    'Reason: ${payment.rejectionReason!}',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.onErrorContainer,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
