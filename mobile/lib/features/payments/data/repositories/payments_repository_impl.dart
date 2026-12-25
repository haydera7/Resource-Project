import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/payments/data/datasources/payments_remote_data_source.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';
import 'package:srms_student/features/payments/domain/repositories/payments_repository.dart';

final paymentsRepositoryProvider = Provider<PaymentsRepository>(
  (ref) => PaymentsRepositoryImpl(ref.watch(paymentsRemoteDataSourceProvider)),
);

class PaymentsRepositoryImpl implements PaymentsRepository {
  PaymentsRepositoryImpl(this._remote);

  final PaymentsRemoteDataSource _remote;

  @override
  Future<List<BankAccount>> getBankAccounts() => _remote.getBankAccounts();

  @override
  Future<PaymentSubmission> submitPayment({
    required String planId,
    required String bankAccountId,
    String? transactionReference,
    String? receiptFilePath,
    required String idempotencyKey,
    ProgressCallback? onSendProgress,
  }) {
    return _remote.submitPayment(
      planId: planId,
      bankAccountId: bankAccountId,
      transactionReference: transactionReference,
      receiptFilePath: receiptFilePath,
      idempotencyKey: idempotencyKey,
      onSendProgress: onSendProgress,
    );
  }

  @override
  Future<PaginatedResponse<Payment>> getPaymentHistory({
    required int page,
    int limit = 15,
  }) {
    return _remote.getPaymentHistory(page: page, limit: limit);
  }

  @override
  Future<Payment> getPaymentById(String id) => _remote.getPaymentById(id);
}
