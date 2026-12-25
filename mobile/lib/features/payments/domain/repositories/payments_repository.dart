import 'package:dio/dio.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';

abstract interface class PaymentsRepository {
  Future<List<BankAccount>> getBankAccounts();

  Future<PaymentSubmission> submitPayment({
    required String planId,
    required String bankAccountId,
    String? transactionReference,
    String? receiptFilePath,
    required String idempotencyKey,
    ProgressCallback? onSendProgress,
  });

  Future<PaginatedResponse<Payment>> getPaymentHistory({
    required int page,
    int limit = 15,
  });

  Future<Payment> getPaymentById(String id);
}
