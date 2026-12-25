import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/notifications/data/datasources/notifications_remote_data_source.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';
import 'package:srms_student/features/notifications/domain/repositories/notifications_repository.dart';

final notificationsRepositoryProvider = Provider<NotificationsRepository>((ref) {
  return NotificationsRepositoryImpl(
    ref.watch(notificationsRemoteDataSourceProvider),
  );
});

class NotificationsRepositoryImpl implements NotificationsRepository {
  NotificationsRepositoryImpl(this._remote);

  final NotificationsRemoteDataSource _remote;

  @override
  Future<void> registerDevice({
    required String token,
    String platform = 'ANDROID',
  }) {
    return _remote.registerDevice(token: token, platform: platform);
  }

  @override
  Future<void> unregisterDevice({required String token}) {
    return _remote.unregisterDevice(token: token);
  }

  @override
  Future<PaginatedResponse<NotificationItem>> getNotifications({
    required int page,
    int limit = 20,
  }) {
    return _remote.getNotifications(page: page, limit: limit);
  }

  @override
  Future<int> getUnreadCount() => _remote.getUnreadCount();

  @override
  Future<NotificationItem> markAsRead(String id) => _remote.markAsRead(id);

  @override
  Future<void> markAllAsRead() => _remote.markAllAsRead();
}
