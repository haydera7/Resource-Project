import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';

Future<void> showPlanDenialDialog(
  BuildContext context,
  ServerFailure failure,
) {
  final details = failure.details;
  final rawLimitType = details?['limitType'] as String?;
  final limitType =
      rawLimitType != null ? LimitType.fromJsonValue(rawLimitType) : null;
  final used = (details?['used'] as num?)?.toInt();
  final maxItems = (details?['maxItems'] as num?)?.toInt();
  final isNotAllowed = failure.errorCode == 'PLAN_NOT_ALLOWED';

  return showDialog<void>(
    context: context,
    builder: (ctx) {
      final theme = Theme.of(ctx);
      return AlertDialog(
        title: Text(isNotAllowed ? 'Plan Upgrade Required' : 'Plan Limit Reached'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(failure.message),
            if (limitType != null) ...[
              const SizedBox(height: 12),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: theme.colorScheme.surfaceContainerHighest,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      limitType.displayLabel,
                      style: theme.textTheme.labelLarge?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 4),
                    if (isNotAllowed)
                      Text(
                        'Not included in your current plan.',
                        style: theme.textTheme.bodySmall,
                      )
                    else if (used != null && maxItems != null)
                      Text(
                        'Used: $used of $maxItems',
                        style: theme.textTheme.bodySmall,
                      ),
                  ],
                ),
              ),
            ],
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Close'),
          ),
          FilledButton(
            onPressed: () {
              Navigator.pop(ctx);
              context.go(AppRoutes.plans);
            },
            child: const Text('View Plans'),
          ),
        ],
      );
    },
  );
}
