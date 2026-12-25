// ignore_for_file: constant_identifier_names
import 'package:freezed_annotation/freezed_annotation.dart';

part 'plan_models.freezed.dart';

enum LimitType {
  EXAMINATION,
  LECTURE_NOTES,
  VIDEO,
  PROJECT,
  ASSIGNMENT,
  PRESENTATION,
  OTHER;

  String get displayLabel => switch (this) {
        LimitType.EXAMINATION => 'Examinations',
        LimitType.LECTURE_NOTES => 'Lecture notes',
        LimitType.VIDEO => 'Videos',
        LimitType.PROJECT => 'Projects',
        LimitType.ASSIGNMENT => 'Assignments',
        LimitType.PRESENTATION => 'Presentations',
        LimitType.OTHER => 'Other',
      };

  static LimitType fromJsonValue(String? raw) {
    return LimitType.values.firstWhere(
      (e) => e.name == (raw ?? '').toUpperCase(),
      orElse: () => LimitType.OTHER,
    );
  }
}

enum SubscriptionStatus {
  PENDING,
  ACTIVE,
  EXPIRED;

  static SubscriptionStatus fromJsonValue(String? raw) {
    return SubscriptionStatus.values.firstWhere(
      (e) => e.name == (raw ?? '').toUpperCase(),
      orElse: () => SubscriptionStatus.ACTIVE,
    );
  }
}

@freezed
abstract class PlanLimit with _$PlanLimit {
  const factory PlanLimit({
    required LimitType limitType,
    required bool canAccess,
    int? maxItems,
  }) = _PlanLimit;

  factory PlanLimit.fromJson(Map<String, dynamic> json) {
    return PlanLimit(
      limitType: LimitType.fromJsonValue(json['limitType'] as String?),
      canAccess: (json['canAccess'] as bool?) ?? false,
      maxItems: (json['maxItems'] as num?)?.toInt(),
    );
  }
}

@freezed
abstract class Plan with _$Plan {
  const factory Plan({
    required String id,
    required String name,
    String? description,
    required double price,
    @Default('ETB') String currency,
    int? durationDays,
    @Default(false) bool isDefault,
    @Default(<PlanLimit>[]) List<PlanLimit> limits,
  }) = _Plan;

  factory Plan.fromJson(Map<String, dynamic> json) {
    final rawPrice = json['price'];
    final parsedPrice = switch (rawPrice) {
      num v => v.toDouble(),
      String v => double.tryParse(v) ?? 0.0,
      _ => 0.0,
    };

    final rawLimits = json['limits'] as List<dynamic>? ?? const [];

    return Plan(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      price: parsedPrice,
      currency: (json['currency'] as String?) ?? 'ETB',
      durationDays: (json['durationDays'] as num?)?.toInt(),
      isDefault: (json['isDefault'] as bool?) ?? false,
      limits: rawLimits
          .map((e) => PlanLimit.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}

@freezed
abstract class LimitUsage with _$LimitUsage {
  const factory LimitUsage({
    required LimitType limitType,
    required bool canAccess,
    int? maxItems,
    required int used,
  }) = _LimitUsage;

  factory LimitUsage.fromJson(Map<String, dynamic> json) {
    return LimitUsage(
      limitType: LimitType.fromJsonValue(json['limitType'] as String?),
      canAccess: (json['canAccess'] as bool?) ?? false,
      maxItems: (json['maxItems'] as num?)?.toInt(),
      used: (json['used'] as num?)?.toInt() ?? 0,
    );
  }
}

@freezed
abstract class Subscription with _$Subscription {
  const factory Subscription({
    required String id,
    required String planId,
    required String planName,
    required bool isFreePlan,
    required SubscriptionStatus status,
    required DateTime startsAt,
    DateTime? expiresAt,
    int? daysRemaining,
    required bool canPurchase,
    @Default(<LimitUsage>[]) List<LimitUsage> usage,
  }) = _Subscription;

  factory Subscription.fromJson(Map<String, dynamic> json) {
    final nestedPlan = json['plan'] as Map<String, dynamic>?;
    final rawUsage = json['usage'] as List<dynamic>? ?? const [];

    return Subscription(
      id: json['id'] as String,
      planId:
          (json['planId'] as String?) ?? (nestedPlan?['id'] as String? ?? ''),
      planName: (json['planName'] as String?) ??
          (nestedPlan?['name'] as String? ?? 'Free Plan'),
      isFreePlan: (json['isFreePlan'] as bool?) ??
          (nestedPlan?['isDefault'] as bool? ?? true),
      status: SubscriptionStatus.fromJsonValue(json['status'] as String?),
      startsAt: DateTime.parse(json['startsAt'] as String),
      expiresAt: json['expiresAt'] != null
          ? DateTime.tryParse(json['expiresAt'] as String)
          : null,
      daysRemaining: (json['daysRemaining'] as num?)?.toInt(),
      canPurchase: (json['canPurchase'] as bool?) ?? true,
      usage: rawUsage
          .map((e) => LimitUsage.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}
