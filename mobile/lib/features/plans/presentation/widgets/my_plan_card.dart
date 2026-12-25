import 'package:material_ui/material_ui.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';
import 'package:srms_student/features/plans/domain/utils/plan_formatters.dart';
import 'package:srms_student/shared/widgets/status_chip.dart';

class MyPlanCard extends StatelessWidget {
  const MyPlanCard({
    super.key,
    required this.subscription,
  });

  final Subscription subscription;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isExpired = subscription.status == SubscriptionStatus.EXPIRED;
    final daysRemaining = subscription.daysRemaining;
    final isWarningPeriod = !subscription.isFreePlan &&
        !isExpired &&
        daysRemaining != null &&
        daysRemaining <= 7;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'My Plan',
                        style: theme.textTheme.labelMedium?.copyWith(
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        subscription.planName,
                        style: theme.textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                ),
                StatusChip(
                  label: isExpired ? 'Expired' : 'Active',
                  tone: isExpired ? StatusTone.danger : StatusTone.success,
                ),
              ],
            ),
            const SizedBox(height: 10),
            if (subscription.isFreePlan)
              Text(
                'Free plan, never expires',
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              )
            else ...[
              Text(
                'Started ${formatShortDate(subscription.startsAt)}'
                '${subscription.expiresAt != null ? ' · Expires ${formatShortDate(subscription.expiresAt!)}' : ''}',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
              if (daysRemaining != null) ...[
                const SizedBox(height: 6),
                Text(
                  isExpired
                      ? 'Expired'
                      : '$daysRemaining ${daysRemaining == 1 ? 'day' : 'days'} remaining',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                    color: isExpired || isWarningPeriod
                        ? theme.colorScheme.error
                        : theme.colorScheme.primary,
                  ),
                ),
              ],
            ],
            if (subscription.usage.isNotEmpty) ...[
              const Divider(height: 24),
              Text(
                'Usage',
                style: theme.textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 10),
              ...subscription.usage.map((item) => _UsageRow(item: item)),
            ],
          ],
        ),
      ),
    );
  }
}

class _UsageRow extends StatelessWidget {
  const _UsageRow({required this.item});

  final LimitUsage item;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final label = item.limitType.displayLabel;

    if (!item.canAccess) {
      return Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: theme.textTheme.bodyMedium),
            Text(
              'Not included',
              style: theme.textTheme.bodySmall?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
          ],
        ),
      );
    }

    if (item.maxItems == null) {
      return Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: theme.textTheme.bodyMedium),
            Text(
              'Unlimited · ${item.used} opened',
              style: theme.textTheme.bodySmall?.copyWith(
                color: theme.colorScheme.primary,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      );
    }

    final max = item.maxItems!;
    final progress = max > 0 ? (item.used / max).clamp(0.0, 1.0) : 0.0;
    final atLimit = item.used >= max;

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(label, style: theme.textTheme.bodyMedium),
              Text(
                '${item.used} of $max',
                style: theme.textTheme.bodySmall?.copyWith(
                  fontWeight: FontWeight.w600,
                  color: atLimit
                      ? theme.colorScheme.error
                      : theme.colorScheme.onSurfaceVariant,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          LinearProgressIndicator(
            value: progress,
            minHeight: 6,
            borderRadius: BorderRadius.circular(4),
            color: atLimit ? theme.colorScheme.error : null,
          ),
        ],
      ),
    );
  }
}
