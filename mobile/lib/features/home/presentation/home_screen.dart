import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/auth/domain/models/auth_state.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';
import 'package:srms_student/features/notifications/presentation/controllers/notifications_controller.dart';
import 'package:srms_student/shared/widgets/plan_badge_chip.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final authState = ref.watch(authControllerProvider).value;
    final user = authState is AuthAuthenticated ? authState.user : null;
    final unreadCount = ref.watch(unreadCountProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('JU SRMS'),
        actions: [
          IconButton(
            tooltip: 'Notifications',
            onPressed: () => context.push(AppRoutes.notifications),
            icon: Badge(
              isLabelVisible: unreadCount > 0,
              label: Text('$unreadCount'),
              child: const Icon(Icons.notifications_outlined),
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          'Hello, ${user?.fullName ?? 'Student'}',
                          style: theme.textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      const PlanBadgeChip(),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    user?.facultyName ?? 'Faculty not set',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: theme.colorScheme.primary,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  if (user?.departmentName != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      user!.departmentName!,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Quick Access (Placeholders)',
            style: theme.textTheme.titleSmall?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
            ),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 12,
            runSpacing: 12,
            children: [
              _QuickLinkChip(
                icon: Icons.menu_book_outlined,
                label: 'Resources',
                onTap: () => context.go(AppRoutes.resources),
              ),
              _QuickLinkChip(
                icon: Icons.assignment_outlined,
                label: 'Examinations',
                onTap: () => context.go(AppRoutes.exams),
              ),
              _QuickLinkChip(
                icon: Icons.workspace_premium_outlined,
                label: 'Plans',
                onTap: () => context.go(AppRoutes.plans),
              ),
              _QuickLinkChip(
                icon: Icons.payments_outlined,
                label: 'Payments',
                onTap: () => context.push(AppRoutes.paymentHistory),
              ),
              _QuickLinkChip(
                icon: Icons.person_outline,
                label: 'Profile',
                onTap: () => context.go(AppRoutes.profile),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _QuickLinkChip extends StatelessWidget {
  const _QuickLinkChip({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      avatar: Icon(icon, size: 18),
      label: Text(label),
      onPressed: onTap,
    );
  }
}
