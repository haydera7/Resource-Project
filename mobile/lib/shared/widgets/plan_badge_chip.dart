import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';
import 'package:srms_student/shared/widgets/status_chip.dart';

class PlanBadgeChip extends ConsumerWidget {
  const PlanBadgeChip({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final sub = ref.watch(subscriptionControllerProvider).subscription;
    final label = sub == null
        ? 'Free Plan'
        : (!sub.isFreePlan && sub.daysRemaining != null)
            ? '${sub.planName} · ${sub.daysRemaining}d left'
            : sub.planName;

    final tone = (sub != null &&
            !sub.isFreePlan &&
            sub.daysRemaining != null &&
            sub.daysRemaining! <= 7)
        ? StatusTone.warning
        : StatusTone.info;

    return InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: () => context.go(AppRoutes.plans),
      child: StatusChip(label: label, tone: tone),
    );
  }
}
