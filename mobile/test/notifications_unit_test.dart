import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/core/storage/token_storage_service.dart';
import 'package:srms_student/features/notifications/data/repositories/notifications_repository_impl.dart';
import 'package:srms_student/features/notifications/data/services/device_token_service.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';
import 'package:srms_student/features/notifications/domain/repositories/notifications_repository.dart';
import 'package:srms_student/features/notifications/domain/utils/notification_deep_link.dart';
import 'package:srms_student/features/notifications/presentation/controllers/notifications_controller.dart';

class _InMemorySecureStorage extends FlutterSecureStorage {
  final Map<String, String> _map = {};

  @override
  Future<void> write({
    required String key,
    required String? value,
    AppleOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    AppleOptions? mOptions,
    WindowsOptions? wOptions,
  }) async {
    if (value == null) {
      _map.remove(key);
    } else {
      _map[key] = value;
    }
  }

  @override
  Future<String?> read({
    required String key,
    AppleOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    AppleOptions? mOptions,
    WindowsOptions? wOptions,
  }) async =>
      _map[key];

  @override
  Future<void> delete({
    required String key,
    AppleOptions? iOptions,
    AndroidOptions? aOptions,
    LinuxOptions? lOptions,
    WebOptions? webOptions,
    AppleOptions? mOptions,
    WindowsOptions? wOptions,
  }) async {
    _map.remove(key);
  }
}

class _FakeFcmClient implements FcmTokenClient {
  String? token = 'fcm-token-1';
  int deleteCalls = 0;

  @override
  Future<String?> getToken() async => token;

  @override
  Future<void> deleteToken() async {
    deleteCalls++;
    token = null;
  }

  @override
  Stream<String> get onTokenRefresh => const Stream.empty();
}

class _FakeNotificationsRepo implements NotificationsRepository {
  int registerCalls = 0;
  int unregisterCalls = 0;
  bool failUnregister = false;
  bool failMarkAsRead = false;
  int unreadCount = 2;
  List<NotificationItem> items = [];

  @override
  Future<void> registerDevice({
    required String token,
    String platform = 'ANDROID',
  }) async {
    registerCalls++;
  }

  @override
  Future<void> unregisterDevice({required String token}) async {
    unregisterCalls++;
    if (failUnregister) throw Exception('Network offline');
  }

  @override
  Future<PaginatedResponse<NotificationItem>> getNotifications({
    required int page,
    int limit = 20,
  }) async {
    return PaginatedResponse(
      data: items,
      meta: const PaginationMeta(
        page: 1,
        limit: 20,
        totalItems: 2,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      ),
    );
  }

  @override
  Future<int> getUnreadCount() async => unreadCount;

  @override
  Future<NotificationItem> markAsRead(String id) async {
    if (failMarkAsRead) throw Exception('Server error');
    final item = items.firstWhere((e) => e.id == id);
    return item.copyWith(readAt: DateTime(2026, 4, 1));
  }

  @override
  Future<void> markAllAsRead() async {}
}

void main() {
  group('parseNotificationRoute', () {
    test('routes PAYMENT_APPROVED and PAYMENT_REJECTED with paymentId', () {
      expect(
        parseNotificationRoute({
          'type': 'PAYMENT_APPROVED',
          'paymentId': 'pay-123',
        }),
        '/payments/pay-123',
      );
      expect(
        parseNotificationRoute({
          'type': 'PAYMENT_REJECTED',
          'paymentId': 'pay-456',
        }),
        '/payments/pay-456',
      );
    });

    test('routes missing data or unknown type to /notifications', () {
      expect(parseNotificationRoute(null), '/notifications');
      expect(parseNotificationRoute({'type': 'PAYMENT_APPROVED'}), '/notifications');
      expect(
        parseNotificationRoute({'type': 'FUTURE_TYPE', 'paymentId': 'p1'}),
        '/notifications',
      );
    });
  });

  group('DeviceTokenService lifecycle', () {
    test('registers on login, skips fresh resume (<24h), re-registers >24h',
        () async {
      var now = DateTime(2026, 4, 1, 10, 0);
      final repo = _FakeNotificationsRepo();
      final storage = TokenStorageService(storage: _InMemorySecureStorage());
      final fcm = _FakeFcmClient();
      final service = DeviceTokenService(
        repository: repo,
        tokenStorage: storage,
        fcmClient: fcm,
        now: () => now,
      );

      await service.registerCurrentToken(force: true);
      expect(repo.registerCalls, 1);

      // 2 hours later -> skipped on resume
      now = now.add(const Duration(hours: 2));
      await service.refreshIfStale();
      expect(repo.registerCalls, 1);

      // 25 hours later -> re-registered
      now = now.add(const Duration(hours: 25));
      await service.refreshIfStale();
      expect(repo.registerCalls, 2);
    });

    test('unregisterBeforeLogout does not throw on failure and deletes token',
        () async {
      final repo = _FakeNotificationsRepo()..failUnregister = true;
      final storage = TokenStorageService(storage: _InMemorySecureStorage());
      final fcm = _FakeFcmClient();
      final service = DeviceTokenService(
        repository: repo,
        tokenStorage: storage,
        fcmClient: fcm,
      );

      await expectLater(service.unregisterBeforeLogout(), completes);
      expect(repo.unregisterCalls, 1);
      expect(fcm.deleteCalls, 1);
    });
  });

  group('NotificationsInboxController optimistic read + rollback', () {
    test('optimistically decrements unreadCount and rolls back on failure',
        () async {
      final repo = _FakeNotificationsRepo()
        ..unreadCount = 1
        ..failMarkAsRead = true
        ..items = [
          NotificationItem(
            id: 'n1',
            type: NotificationType.PAYMENT_APPROVED,
            title: 'Payment Approved',
            body: 'Your payment was approved.',
            data: const NotificationData(
              type: 'PAYMENT_APPROVED',
              paymentId: 'pay-1',
            ),
            createdAt: DateTime(2026, 4, 1),
          ),
        ];

      final container = ProviderContainer(
        overrides: [
          notificationsRepositoryProvider.overrideWithValue(repo),
        ],
      );
      addTearDown(container.dispose);

      container.read(notificationsInboxControllerProvider);
      await Future<void>.delayed(Duration.zero);
      await Future<void>.delayed(Duration.zero);

      expect(container.read(unreadCountProvider), 1);

      final ok = await container
          .read(notificationsInboxControllerProvider.notifier)
          .markAsRead('n1');

      expect(ok, isFalse);
      // Rolled back!
      expect(container.read(unreadCountProvider), 1);
      expect(
        container.read(notificationsInboxControllerProvider).items.first.readAt,
        isNull,
      );
    });
  });
}
