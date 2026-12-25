import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';
import 'package:srms_student/features/payments/presentation/controllers/payments_controller.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';
import 'package:srms_student/features/plans/domain/utils/plan_formatters.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';
import 'package:srms_student/features/plans/presentation/widgets/my_plan_card.dart';
import 'package:srms_student/shared/widgets/empty_state_view.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';
import 'package:srms_student/shared/widgets/loading_skeleton.dart';

class PlansScreen extends ConsumerStatefulWidget {
  const PlansScreen({super.key});

  @override
  ConsumerState<PlansScreen> createState() => _PlansScreenState();
}

class _PlansScreenState extends ConsumerState<PlansScreen>
    with WidgetsBindingObserver {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    Future.microtask(() {
      ref.read(subscriptionControllerProvider.notifier).refreshIfStale();
      ref.read(paymentHistoryControllerProvider.notifier).loadFirstPage();
    });
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      ref.read(subscriptionControllerProvider.notifier).refresh();
      ref.read(paymentHistoryControllerProvider.notifier).loadFirstPage();
    }
  }

  Future<void> _onRefresh() async {
    await Future.wait([
      ref.read(subscriptionControllerProvider.notifier).refresh(),
      ref.read(paymentHistoryControllerProvider.notifier).loadFirstPage(),
      ref.refresh(availablePlansProvider.future),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    final subState = ref.watch(subscriptionControllerProvider);
    final plansAsync = ref.watch(availablePlansProvider);
    final historyState = ref.watch(paymentHistoryControllerProvider);
    final pendingPayment = historyState.currentPendingPayment;

    // Also refresh if marked stale while tab is rebuilt
    if (subState.isStale && !subState.isLoading) {
      Future.microtask(
        () => ref.read(subscriptionControllerProvider.notifier).refreshIfStale(),
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Plans & Subscription')),
      body: RefreshIndicator(
        onRefresh: _onRefresh,
        child: ListView(
          padding: const EdgeInsets.all(16),
          physics: const AlwaysScrollableScrollPhysics(),
          children: [
            if (historyState.recentlyApproved)
              _BannerCard(
                icon: Icons.check_circle_outline,
                message: 'Your plan is now active.',
                actionLabel: 'Dismiss',
                onAction: () => ref
                    .read(paymentHistoryControllerProvider.notifier)
                    .clearAnnouncements(),
              ),
            if (pendingPayment != null)
              _BannerCard(
                icon: Icons.hourglass_top_rounded,
                message:
                    'Payment awaiting verification for ${pendingPayment.planName}.',
                actionLabel: 'View',
                onAction: () =>
                    context.push('${AppRoutes.payments}/${pendingPayment.id}'),
              ),
            if (subState.isOutOfDate)
              _BannerCard(
                icon: Icons.cloud_off_outlined,
                message:
                    'Showing last known subscription (out of date). ${subState.errorMessage ?? ''}',
                actionLabel: 'Retry',
                onAction: () =>
                    ref.read(subscriptionControllerProvider.notifier).refresh(),
              ),
            if (subState.subscription != null &&
                (subState.subscription!.status == SubscriptionStatus.EXPIRED ||
                    subState.previousPaidPlanName != null))
              _ExpiryBanner(subState: subState),
            _buildSubscriptionSection(subState),
            const SizedBox(height: 24),
            Text(
              'Available Plans',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
            ),
            const SizedBox(height: 12),
            _buildPlansSection(
              plansAsync,
              subState.subscription,
              pendingPayment,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSubscriptionSection(SubscriptionState subState) {
    if (subState.isLoading && subState.subscription == null) {
      return const LoadingSkeleton();
    }

    if (subState.errorMessage != null && subState.subscription == null) {
      return ErrorStateView(
        message: subState.errorMessage!,
        onRetry: () =>
            ref.read(subscriptionControllerProvider.notifier).refresh(),
      );
    }

    if (subState.subscription == null) {
      return const SizedBox.shrink();
    }

    return MyPlanCard(subscription: subState.subscription!);
  }

  Widget _buildPlansSection(
    AsyncValue<List<Plan>> plansAsync,
    Subscription? currentSub,
    Payment? pendingPayment,
  ) {
    return plansAsync.when(
      loading: () => const LoadingSkeleton(),
      error: (err, _) {
        final msg = err is ApiException
            ? err.failure.displayMessage
            : 'Unable to load available plans.';
        return ErrorStateView(
          message: msg,
          onRetry: () => ref.invalidate(availablePlansProvider),
        );
      },
      data: (plans) {
        if (plans.isEmpty) {
          return const EmptyStateView(
            title: 'No paid plans available',
            message: 'Check back later for upgrade options.',
            icon: Icons.workspace_premium_outlined,
          );
        }

        final canPurchase =
            (currentSub?.canPurchase ?? true) && pendingPayment == null;

        return Column(
          children: plans
              .map(
                (plan) => Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: AvailablePlanCard(
                    plan: plan,
                    canPurchase: canPurchase,
                    hasPendingPayment: pendingPayment != null,
                    activeExpiryDate: currentSub?.expiresAt,
                    onUpgrade: () {
                      final uri = Uri(
                        path: AppRoutes.payments,
                        queryParameters: {
                          'planId': plan.id,
                          'planName': plan.name,
                        },
                      );
                      context.push(uri.toString());
                    },
                  ),
                ),
              )
              .toList(),
        );
      },
    );
  }
}

class AvailablePlanCard extends StatelessWidget {
  const AvailablePlanCard({
    super.key,
    required this.plan,
    required this.canPurchase,
    this.hasPendingPayment = false,
    this.activeExpiryDate,
    required this.onUpgrade,
  });

  final Plan plan;
  final bool canPurchase;
  final bool hasPendingPayment;
  final DateTime? activeExpiryDate;
  final VoidCallback onUpgrade;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Text(
                    plan.name,
                    style: theme.textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text(
                      formatMoney(plan.price, currency: plan.currency),
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: theme.colorScheme.primary,
                      ),
                    ),
                    Text(
                      formatPlanDuration(plan.durationDays),
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ],
            ),
            if (plan.description != null && plan.description!.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(
                plan.description!,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
            ],
            if (plan.limits.isNotEmpty) ...[
              const SizedBox(height: 12),
              ...plan.limits.map(
                (limit) => Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: Row(
                    children: [
                      Icon(
                        limit.canAccess ? Icons.check_circle_outline : Icons.block,
                        size: 16,
                        color: limit.canAccess
                            ? theme.colorScheme.primary
                            : theme.colorScheme.onSurfaceVariant,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          formatPlanLimitWording(
                            limitType: limit.limitType,
                            canAccess: limit.canAccess,
                            maxItems: limit.maxItems,
                          ),
                          style: theme.textTheme.bodySmall,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
            const SizedBox(height: 14),
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                onPressed: canPurchase ? onUpgrade : null,
                child: const Text('Upgrade'),
              ),
            ),
            if (!canPurchase) ...[
              const SizedBox(height: 8),
              Text(
                hasPendingPayment
                    ? 'You have a payment awaiting verification.'
                    : 'You already have an active plan. You can upgrade after it expires'
                        '${activeExpiryDate != null ? ' (${formatShortDate(activeExpiryDate!)})' : ''}.',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _ExpiryBanner extends StatelessWidget {
  const _ExpiryBanner({required this.subState});

  final SubscriptionState subState;

  @override
  Widget build(BuildContext context) {
    final planName =
        subState.previousPaidPlanName ?? subState.subscription?.planName ?? 'Premium';
    final expiredDate =
        subState.previousPaidExpiredAt ?? subState.subscription?.expiresAt;
    final datePart =
        expiredDate != null ? ' on ${formatShortDate(expiredDate)}' : '';

    return _BannerCard(
      icon: Icons.info_outline,
      message:
          'Your $planName plan expired$datePart. You are now on the Free plan.',
    );
  }
}

class _BannerCard extends StatelessWidget {
  const _BannerCard({
    required this.icon,
    required this.message,
    this.actionLabel,
    this.onAction,
  });

  final IconData icon;
  final String message;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      color: theme.colorScheme.secondaryContainer,
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: [
            Icon(icon, color: theme.colorScheme.onSecondaryContainer),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                message,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSecondaryContainer,
                ),
              ),
            ),
            if (actionLabel != null && onAction != null)
              TextButton(onPressed: onAction, child: Text(actionLabel!)),
          ],
        ),
      ),
    );
  }
}
