import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';

abstract interface class NotificationsRepository {
  Future<void> registerDevice({
    required String token,
    String platform = 'ANDROID',
  });

  Future<void> unregisterDevice({required String token});

  Future<PaginatedResponse<NotificationItem>> getNotifications({
    required int page,
    int limit = 20,
  });

  Future<int> getUnreadCount();

  Future<NotificationItem> markAsRead(String id);

  Future<void> markAllAsRead();
}
