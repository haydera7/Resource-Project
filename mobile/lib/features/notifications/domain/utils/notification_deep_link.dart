import 'package:srms_student/features/notifications/domain/models/notification_models.dart';

/// Parses notification payload data `{ type, paymentId }` into an in-app route.
/// Always returns `/notifications` when the type is unknown or `paymentId` is missing.
String parseNotificationRoute(Map<String, dynamic>? data) {
  if (data == null) return '/notifications';

  final rawType = data['type']?.toString().trim().toUpperCase();
  final type = NotificationType.fromJsonValue(rawType);
  final paymentId = data['paymentId']?.toString().trim();

  switch (type) {
    case NotificationType.PAYMENT_APPROVED:
    case NotificationType.PAYMENT_REJECTED:
      if (paymentId != null && paymentId.isNotEmpty) {
        return '/payments/$paymentId';
      }
      return '/notifications';
    case NotificationType.UNKNOWN:
      return '/notifications';
  }
}

String formatRelativeNotificationTime(
  DateTime createdAt, {
  DateTime? now,
}) {
  final reference = now ?? DateTime.now();
  final diff = reference.difference(createdAt);

  if (diff.inSeconds < 60) {
    return 'Just now';
  }
  if (diff.inMinutes < 60) {
    final m = diff.inMinutes;
    return '$m ${m == 1 ? 'min' : 'mins'} ago';
  }
  if (diff.inHours < 24) {
    final h = diff.inHours;
    return '$h ${h == 1 ? 'hr' : 'hrs'} ago';
  }
  if (diff.inDays < 7) {
    final d = diff.inDays;
    return '$d ${d == 1 ? 'day' : 'days'} ago';
  }
  final weeks = (diff.inDays / 7).floor();
  if (weeks < 4) {
    return '$weeks ${weeks == 1 ? 'wk' : 'wks'} ago';
  }
  final months = (diff.inDays / 30).floor();
  return '$months ${months == 1 ? 'mo' : 'mos'} ago';
}
