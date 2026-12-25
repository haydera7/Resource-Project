import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';

final notificationsRemoteDataSourceProvider =
    Provider<NotificationsRemoteDataSource>((ref) {
  return NotificationsRemoteDataSource(ref.watch(dioClientProvider));
});

class NotificationsRemoteDataSource {
  NotificationsRemoteDataSource(this._dio);

  final DioClient _dio;

  Future<void> registerDevice({
    required String token,
    String platform = 'ANDROID',
  }) async {
    await _dio.post<Map<String, dynamic>>(
      '/student/devices',
      data: {'token': token, 'platform': platform},
    );
  }

  Future<void> unregisterDevice({required String token}) async {
    await _dio.delete<void>(
      '/student/devices',
      data: {'token': token},
    );
  }

  Future<PaginatedResponse<NotificationItem>> getNotifications({
    required int page,
    int limit = 20,
  }) async {
    final res = await _dio.get<Map<String, dynamic>>(
      '/student/notifications',
      queryParameters: {'page': page, 'limit': limit},
    );
    final payload = res.data ?? const <String, dynamic>{};
    return PaginatedResponse.fromJson(
      payload,
      (json) => NotificationItem.fromJson(json as Map<String, dynamic>),
    );
  }

  Future<int> getUnreadCount() async {
    final res = await _dio.get<Map<String, dynamic>>(
      '/student/notifications/unread-count',
    );
    final data = res.data ?? const <String, dynamic>{};
    // Backend returns { unreadCount }; also support { count } if adapted.
    final raw = data['unreadCount'] ?? data['count'] ?? 0;
    return (raw as num).toInt();
  }

  Future<NotificationItem> markAsRead(String id) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/student/notifications/$id/read',
    );
    return NotificationItem.fromJson(res.data ?? const <String, dynamic>{});
  }

  Future<void> markAllAsRead() async {
    await _dio.post<Map<String, dynamic>>('/student/notifications/read-all');
  }
}
