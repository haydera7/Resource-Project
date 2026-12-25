// ignore_for_file: constant_identifier_names
import 'package:freezed_annotation/freezed_annotation.dart';

part 'payment_models.freezed.dart';

enum PaymentStatus {
  PENDING,
  APPROVED,
  REJECTED;

  String get displayLabel => switch (this) {
        PaymentStatus.PENDING => 'Pending',
        PaymentStatus.APPROVED => 'Approved',
        PaymentStatus.REJECTED => 'Rejected',
      };

  static PaymentStatus fromJsonValue(String? raw) {
    return PaymentStatus.values.firstWhere(
      (e) => e.name == (raw ?? '').toUpperCase(),
      orElse: () => PaymentStatus.PENDING,
    );
  }
}

enum BankAccountType {
  BANK,
  MOBILE_MONEY,
  OTHER;

  String get displayLabel => switch (this) {
        BankAccountType.BANK => 'Bank',
        BankAccountType.MOBILE_MONEY => 'Mobile Money',
        BankAccountType.OTHER => 'Other',
      };

  static BankAccountType fromJsonValue(String? raw) {
    return BankAccountType.values.firstWhere(
      (e) => e.name == (raw ?? '').toUpperCase(),
      orElse: () => BankAccountType.OTHER,
    );
  }
}

@freezed
abstract class BankAccount with _$BankAccount {
  const factory BankAccount({
    required String id,
    required String bankName,
    required String holderName,
    required String accountNumber,
    required BankAccountType type,
    String? instructions,
  }) = _BankAccount;

  factory BankAccount.fromJson(Map<String, dynamic> json) {
    return BankAccount(
      id: json['id'] as String,
      bankName: json['bankName'] as String,
      holderName: json['holderName'] as String,
      accountNumber: json['accountNumber'] as String,
      type: BankAccountType.fromJsonValue(json['type'] as String?),
      instructions: json['instructions'] as String?,
    );
  }
}

@freezed
abstract class Payment with _$Payment {
  const factory Payment({
    required String id,
    required String planName,
    required double expectedAmount,
    @Default('ETB') String currency,
    required String bankName,
    required String accountNumber,
    String? transactionReference,
    @Default(false) bool hasReceipt,
    required PaymentStatus status,
    String? rejectionReason,
    required DateTime submittedAt,
    DateTime? decidedAt,
  }) = _Payment;

  factory Payment.fromJson(Map<String, dynamic> json) {
    final rawAmount = json['expectedAmount'];
    final parsedAmount = switch (rawAmount) {
      num v => v.toDouble(),
      String v => double.tryParse(v) ?? 0.0,
      _ => 0.0,
    };

    return Payment(
      id: json['id'] as String,
      planName: json['planName'] as String,
      expectedAmount: parsedAmount,
      currency: (json['currency'] as String?) ?? 'ETB',
      bankName: json['bankName'] as String,
      accountNumber: (json['accountNumber'] as String?) ?? '',
      transactionReference: json['transactionReference'] as String?,
      hasReceipt: (json['hasReceipt'] as bool?) ?? false,
      status: PaymentStatus.fromJsonValue(json['status'] as String?),
      rejectionReason: json['rejectionReason'] as String?,
      submittedAt: DateTime.parse(json['submittedAt'] as String),
      decidedAt: json['decidedAt'] != null
          ? DateTime.tryParse(json['decidedAt'] as String)
          : null,
    );
  }
}

@freezed
abstract class PaymentSubmission with _$PaymentSubmission {
  const factory PaymentSubmission({
    required String id,
    required PaymentStatus status,
    required double expectedAmount,
    @Default('ETB') String currency,
    required String planName,
    required String bankName,
    required DateTime submittedAt,
  }) = _PaymentSubmission;

  factory PaymentSubmission.fromJson(Map<String, dynamic> json) {
    final rawAmount = json['expectedAmount'];
    final parsedAmount = switch (rawAmount) {
      num v => v.toDouble(),
      String v => double.tryParse(v) ?? 0.0,
      _ => 0.0,
    };

    return PaymentSubmission(
      id: json['id'] as String,
      status: PaymentStatus.fromJsonValue(json['status'] as String?),
      expectedAmount: parsedAmount,
      currency: (json['currency'] as String?) ?? 'ETB',
      planName: json['planName'] as String,
      bankName: json['bankName'] as String,
      submittedAt: DateTime.parse(json['submittedAt'] as String),
    );
  }
}
