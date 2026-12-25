import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/notifications/data/repositories/notifications_repository_impl.dart';
import 'package:srms_student/features/notifications/data/services/notification_service.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';
import 'package:srms_student/features/notifications/domain/repositories/notifications_repository.dart';
import 'package:srms_student/features/notifications/presentation/screens/notifications_inbox_screen.dart';
import 'package:srms_student/features/notifications/presentation/widgets/notification_permission_dialog.dart';

class _TestNotificationsRepo implements NotificationsRepository {
  _TestNotificationsRepo({required this.items});

  List<NotificationItem> items;
  bool markAllCalled = false;

  @override
  Future<PaginatedResponse<NotificationItem>> getNotifications({
    required int page,
    int limit = 20,
  }) async {
    return PaginatedResponse(
      data: items,
      meta: PaginationMeta(
        page: 1,
        limit: 20,
        totalItems: items.length,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      ),
    );
  }

  @override
  Future<int> getUnreadCount() async =>
      items.where((e) => e.readAt == null).length;

  @override
  Future<void> markAllAsRead() async {
    markAllCalled = true;
  }

  @override
  Future<NotificationItem> markAsRead(String id) async {
    final item = items.firstWhere((e) => e.id == id);
    return item.copyWith(readAt: DateTime(2026, 4, 1));
  }

  @override
  Future<void> registerDevice({
    required String token,
    String platform = 'ANDROID',
  }) async {}

  @override
  Future<void> unregisterDevice({required String token}) async {}
}

class _FakeDeniedNotificationService extends NotificationService {
  _FakeDeniedNotificationService(super.ref);

  @override
  Future<NotificationPermissionState> getPermissionState() async =>
      NotificationPermissionState.off;

  @override
  Future<NotificationPermissionState> requestPermission() async =>
      NotificationPermissionState.off;
}

void main() {
  testWidgets('NotificationsInboxScreen shows empty state when no items',
      (tester) async {
    final repo = _TestNotificationsRepo(items: const []);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [notificationsRepositoryProvider.overrideWithValue(repo)],
        child: const MaterialApp(home: NotificationsInboxScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('No notifications yet'), findsOneWidget);
  });

  testWidgets(
      'NotificationsInboxScreen renders unread styling and Mark all as read',
      (tester) async {
    final repo = _TestNotificationsRepo(
      items: [
        NotificationItem(
          id: 'n1',
          type: NotificationType.PAYMENT_APPROVED,
          title: 'Payment Approved',
          body: 'Your payment was approved. Your plan is now active.',
          data: const NotificationData(
            type: 'PAYMENT_APPROVED',
            paymentId: 'p1',
          ),
          createdAt: DateTime(2026, 4, 1),
        ),
      ],
    );

    await tester.pumpWidget(
      ProviderScope(
        overrides: [notificationsRepositoryProvider.overrideWithValue(repo)],
        child: const MaterialApp(home: NotificationsInboxScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Payment Approved'), findsOneWidget);
    final markAllBtn = find.widgetWithText(TextButton, 'Mark all as read');
    expect(markAllBtn, findsOneWidget);

    await tester.tap(markAllBtn);
    await tester.pumpAndSettle();
    expect(repo.markAllCalled, isTrue);
  });

  testWidgets(
      'Permission explanation dialog shows message when user declines',
      (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          notificationServiceProvider.overrideWith(
            (ref) => _FakeDeniedNotificationService(ref),
          ),
        ],
        child: MaterialApp(
          home: Scaffold(
            body: Consumer(
              builder: (context, ref, _) => FilledButton(
                onPressed: () => showNotificationPermissionFlow(
                  context,
                  ref.read(notificationServiceProvider),
                ),
                child: const Text('Ask'),
              ),
            ),
          ),
        ),
      ),
    );

    await tester.tap(find.text('Ask'));
    await tester.pumpAndSettle();

    expect(
      find.text('Get notified when your payment is verified'),
      findsOneWidget,
    );

    await tester.tap(find.text('Not now'));
    await tester.pumpAndSettle();

    expect(
      find.text(
        'Notifications are off. Your in-app inbox still receives all updates.',
      ),
      findsOneWidget,
    );
  });
}
