import 'package:srms_student/features/plans/domain/models/plan_models.dart';

String formatMoney(double amount, {String currency = 'ETB'}) {
  final safe = amount.isFinite ? amount : 0.0;
  return '${safe.toStringAsFixed(2)} $currency';
}

String formatPlanDuration(int? durationDays) {
  if (durationDays == null) return 'Lifetime';
  if (durationDays == 30) return '30 days';
  if (durationDays > 30 && durationDays % 30 == 0) {
    final months = durationDays ~/ 30;
    return months == 1 ? '1 month' : '$months months';
  }
  return durationDays == 1 ? '1 day' : '$durationDays days';
}

const Map<LimitType, ({String singular, String plural})> _limitNouns = {
  LimitType.EXAMINATION: (
    singular: 'examination paper',
    plural: 'examination papers',
  ),
  LimitType.LECTURE_NOTES: (
    singular: 'lecture note',
    plural: 'lecture notes',
  ),
  LimitType.VIDEO: (singular: 'video', plural: 'videos'),
  LimitType.PROJECT: (singular: 'project', plural: 'projects'),
  LimitType.ASSIGNMENT: (singular: 'assignment', plural: 'assignments'),
  LimitType.PRESENTATION: (singular: 'presentation', plural: 'presentations'),
  LimitType.OTHER: (singular: 'other resource', plural: 'other resources'),
};

/// Shared plain-language wording helper mirroring the web admin app.
String formatPlanLimitWording({
  required LimitType limitType,
  required bool canAccess,
  required int? maxItems,
}) {
  final label = limitType.displayLabel;
  if (!canAccess) {
    return '$label not included';
  }
  if (maxItems == null) {
    return 'Unlimited ${label.toLowerCase()}';
  }
  final nouns = _limitNouns[limitType]!;
  final noun = maxItems == 1 ? nouns.singular : nouns.plural;
  return 'Up to $maxItems $noun';
}

String formatShortDate(DateTime date) {
  final local = date.toLocal();
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return '${months[local.month - 1]} ${local.day}, ${local.year}';
}
