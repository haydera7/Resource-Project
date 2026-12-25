import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';
import 'package:srms_student/features/notifications/domain/utils/notification_deep_link.dart';
import 'package:srms_student/features/notifications/presentation/controllers/notifications_controller.dart';
import 'package:srms_student/shared/widgets/paginated_list_view.dart';

class NotificationsInboxScreen extends ConsumerStatefulWidget {
  const NotificationsInboxScreen({super.key});

  @override
  ConsumerState<NotificationsInboxScreen> createState() =>
      _NotificationsInboxScreenState();
}

class _NotificationsInboxScreenState
    extends ConsumerState<NotificationsInboxScreen> {
  @override
  void initState() {
    super.initState();
    Future.microtask(
      () => ref
          .read(notificationsInboxControllerProvider.notifier)
          .loadFirstPage(),
    );
  }

  String _formatExactTimestamp(DateTime dt) {
    final local = dt.toLocal();
    final y = local.year.toString().padLeft(4, '0');
    final m = local.month.toString().padLeft(2, '0');
    final d = local.day.toString().padLeft(2, '0');
    final hh = local.hour.toString().padLeft(2, '0');
    final mm = local.minute.toString().padLeft(2, '0');
    return '$y-$m-$d $hh:$mm';
  }

  Future<void> _onTapItem(NotificationItem item) async {
    final ok = await ref
        .read(notificationsInboxControllerProvider.notifier)
        .markAsRead(item.id);
    if (!ok && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Could not mark notification as read.'),
        ),
      );
    }

    if (!mounted) return;
    final route = parseNotificationRoute({
      'type': item.data.type,
      'paymentId': item.data.paymentId,
    });
    if (route != '/notifications') {
      context.push(route);
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(notificationsInboxControllerProvider);
    final unreadCount = ref.watch(unreadCountProvider);
    final controller = ref.read(notificationsInboxControllerProvider.notifier);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          TextButton(
            onPressed: (unreadCount > 0 ||
                        state.items.any((item) => item.readAt == null)) &&
                    !state.isMarkingAll
                ? () async {
                    final ok = await controller.markAllAsRead();
                    if (!ok && context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Could not mark all as read.'),
                        ),
                      );
                    }
                  }
                : null,
            child: const Text('Mark all as read'),
          ),
        ],
      ),
      body: PaginatedListView<NotificationItem>(
        items: state.items,
        hasNextPage: state.hasNextPage,
        isLoading: state.isLoading,
        isLoadingMore: state.isLoadingMore,
        errorMessage: state.errorMessage,
        onRefresh: controller.loadFirstPage,
        onRetry: controller.loadFirstPage,
        onLoadMore: controller.loadNextPage,
        emptyTitle: 'No notifications yet',
        emptyMessage:
            'Updates about your payments and plan activations will appear here.',
        itemBuilder: (context, item, _) {
          final isUnread = item.readAt == null;
          final theme = Theme.of(context);
          final colorScheme = theme.colorScheme;

          final (icon, iconColor) = switch (item.type) {
            NotificationType.PAYMENT_APPROVED => (
                Icons.check_circle_outline,
                colorScheme.primary,
              ),
            NotificationType.PAYMENT_REJECTED => (
                Icons.error_outline,
                colorScheme.error,
              ),
            NotificationType.UNKNOWN => (
                Icons.notifications_none,
                colorScheme.onSurfaceVariant,
              ),
          };

          return Card(
            margin: const EdgeInsets.only(bottom: 10),
            color: isUnread
                ? colorScheme.primaryContainer.withValues(alpha: 0.28)
                : null,
            child: InkWell(
              borderRadius: BorderRadius.circular(12),
              onTap: () => _onTapItem(item),
              onLongPress: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(
                      'Received ${_formatExactTimestamp(item.createdAt)}',
                    ),
                    duration: const Duration(seconds: 2),
                  ),
                );
              },
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(icon, color: iconColor),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Expanded(
                                child: Text(
                                  item.title,
                                  style: theme.textTheme.titleSmall?.copyWith(
                                    fontWeight: isUnread
                                        ? FontWeight.w700
                                        : FontWeight.w500,
                                  ),
                                ),
                              ),
                              if (isUnread)
                                Container(
                                  width: 8,
                                  height: 8,
                                  margin: const EdgeInsets.only(left: 6),
                                  decoration: BoxDecoration(
                                    color: colorScheme.primary,
                                    shape: BoxShape.circle,
                                  ),
                                ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            item.body,
                            style: theme.textTheme.bodyMedium?.copyWith(
                              color: colorScheme.onSurfaceVariant,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            formatRelativeNotificationTime(item.createdAt),
                            style: theme.textTheme.labelSmall?.copyWith(
                              color: colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
