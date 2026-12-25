// ignore_for_file: constant_identifier_names
import 'package:freezed_annotation/freezed_annotation.dart';

part 'notification_models.freezed.dart';

enum NotificationType {
  PAYMENT_APPROVED,
  PAYMENT_REJECTED,
  UNKNOWN;

  static NotificationType fromJsonValue(String? raw) {
    final upper = (raw ?? '').toUpperCase();
    for (final value in NotificationType.values) {
      if (value.name == upper) return value;
    }
    return NotificationType.UNKNOWN;
  }
}

enum NotificationPermissionState {
  on,
  off,
  blocked;

  String get displayLabel => switch (this) {
        NotificationPermissionState.on => 'On',
        NotificationPermissionState.off => 'Off',
        NotificationPermissionState.blocked => 'Blocked',
      };
}

@freezed
abstract class NotificationData with _$NotificationData {
  const factory NotificationData({
    required String type,
    String? paymentId,
  }) = _NotificationData;

  factory NotificationData.fromJson(Map<String, dynamic>? json) {
    if (json == null) {
      return const NotificationData(type: 'UNKNOWN');
    }
    return NotificationData(
      type: (json['type'] as String?) ?? 'UNKNOWN',
      paymentId: json['paymentId'] as String?,
    );
  }
}

@freezed
abstract class NotificationItem with _$NotificationItem {
  const factory NotificationItem({
    required String id,
    required NotificationType type,
    required String title,
    required String body,
    required NotificationData data,
    DateTime? readAt,
    required DateTime createdAt,
  }) = _NotificationItem;

  factory NotificationItem.fromJson(Map<String, dynamic> json) {
    return NotificationItem(
      id: json['id'] as String,
      type: NotificationType.fromJsonValue(json['type'] as String?),
      title: (json['title'] as String?) ?? '',
      body: (json['body'] as String?) ?? '',
      data: NotificationData.fromJson(
        json['data'] as Map<String, dynamic>?,
      ),
      readAt: json['readAt'] != null
          ? DateTime.tryParse(json['readAt'] as String)
          : null,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }
}
