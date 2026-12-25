import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';

final paymentsRemoteDataSourceProvider = Provider<PaymentsRemoteDataSource>(
  (ref) => PaymentsRemoteDataSource(ref.watch(dioClientProvider)),
);

class PaymentsRemoteDataSource {
  PaymentsRemoteDataSource(this._client);

  final DioClient _client;

  Future<List<BankAccount>> getBankAccounts() async {
    final response =
        await _client.get<List<dynamic>>('/student/bank-accounts');
    final list = response.data ?? const [];
    return list
        .map((e) => BankAccount.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<PaymentSubmission> submitPayment({
    required String planId,
    required String bankAccountId,
    String? transactionReference,
    String? receiptFilePath,
    required String idempotencyKey,
    ProgressCallback? onSendProgress,
  }) async {
    final map = <String, dynamic>{
      'planId': planId,
      'bankAccountId': bankAccountId,
    };

    final trimmedRef = transactionReference?.trim();
    if (trimmedRef != null && trimmedRef.isNotEmpty) {
      map['transactionReference'] = trimmedRef;
    }

    if (receiptFilePath != null && receiptFilePath.isNotEmpty) {
      map['receipt'] = await MultipartFile.fromFile(receiptFilePath);
    }

    final formData = FormData.fromMap(map);

    final response = await _client.postMultipart<Map<String, dynamic>>(
      '/student/payments',
      formData: formData,
      onSendProgress: onSendProgress,
      options: Options(
        headers: {'Idempotency-Key': idempotencyKey},
      ),
    );

    return PaymentSubmission.fromJson(response.data!);
  }

  Future<PaginatedResponse<Payment>> getPaymentHistory({
    required int page,
    int limit = 15,
  }) async {
    final response = await _client.get<Map<String, dynamic>>(
      '/student/payments',
      queryParameters: {'page': page, 'limit': limit},
    );

    return PaginatedResponse.fromJson(
      response.data!,
      (obj) => Payment.fromJson(obj! as Map<String, dynamic>),
    );
  }

  Future<Payment> getPaymentById(String id) async {
    final response = await _client.get<Map<String, dynamic>>(
      '/student/payments/$id',
    );
    return Payment.fromJson(response.data!);
  }
}
