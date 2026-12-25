import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/payments/data/repositories/payments_repository_impl.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';
import 'package:srms_student/features/payments/domain/repositories/payments_repository.dart';
import 'package:srms_student/features/payments/domain/utils/payment_validators.dart';
import 'package:srms_student/features/payments/presentation/controllers/payments_controller.dart';
import 'package:srms_student/features/plans/data/repositories/plans_repository_impl.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';
import 'package:srms_student/features/plans/domain/repositories/plans_repository.dart';

class _FakePaymentsRepo implements PaymentsRepository {
  List<PaginatedResponse<Payment>> historyResponses = [];
  int historyCallCount = 0;

  @override
  Future<List<BankAccount>> getBankAccounts() async => const [];

  @override
  Future<Payment> getPaymentById(String id) async {
    throw UnimplementedError();
  }

  @override
  Future<PaginatedResponse<Payment>> getPaymentHistory({
    int page = 1,
    int limit = 20,
  }) async {
    final idx = historyCallCount < historyResponses.length
        ? historyCallCount
        : historyResponses.length - 1;
    historyCallCount++;
    return historyResponses[idx];
  }

  @override
  Future<PaymentSubmission> submitPayment({
    required String planId,
    required String bankAccountId,
    String? transactionReference,
    String? receiptFilePath,
    String? idempotencyKey,
    void Function(int sent, int total)? onSendProgress,
  }) async {
    throw UnimplementedError();
  }
}

class _FakePlansRepo implements PlansRepository {
  int getSubscriptionCalls = 0;

  @override
  Future<List<Plan>> getPlans() async => const [];

  @override
  Future<Subscription> getMySubscription() async {
    getSubscriptionCalls++;
    return Subscription(
      id: 'sub-1',
      planId: 'plan-1',
      planName: 'Semester Pro',
      isFreePlan: false,
      status: SubscriptionStatus.ACTIVE,
      startsAt: DateTime(2026, 1, 1),
      canPurchase: false,
    );
  }
}

void main() {
  group('payment validators', () {
    test('allows empty optional transaction reference', () {
      expect(validateTransactionReference(null), isNull);
      expect(validateTransactionReference('   '), isNull);
    });

    test('rejects too short or invalid characters in transaction reference', () {
      expect(validateTransactionReference('123'), isNotNull);
      expect(validateTransactionReference('FT 12345'), isNotNull);
      expect(validateTransactionReference('FT@12345'), isNotNull);
    });

    test('accepts valid trimmed transaction reference', () {
      expect(validateTransactionReference('  FT26104-ABC_1/2  '), isNull);
    });

    test('checks allowed receipt extensions and 5 MB limit', () {
      expect(isAllowedReceiptExtension('/tmp/receipt.jpg'), isTrue);
      expect(isAllowedReceiptExtension('/tmp/receipt.PNG'), isTrue);
      expect(isAllowedReceiptExtension('/tmp/receipt.webp'), isTrue);
      expect(isAllowedReceiptExtension('/tmp/receipt.pdf'), isFalse);
      expect(kMaxReceiptBytes, 5 * 1024 * 1024);
    });
  });

  group('payment models', () {
    test('parses BankAccount, Payment, and PaymentSubmission JSON', () {
      final account = BankAccount.fromJson({
        'id': 'b1',
        'bankName': 'Commercial Bank of Ethiopia',
        'holderName': 'Jimma University SRMS',
        'accountNumber': '1000123456789',
        'type': 'BANK',
        'instructions': 'Include student ID in note',
      });
      expect(account.type, BankAccountType.BANK);
      expect(account.instructions, 'Include student ID in note');

      final payment = Payment.fromJson({
        'id': 'p1',
        'planName': 'Semester Pro',
        'expectedAmount': '150.00',
        'currency': 'ETB',
        'bankName': 'CBE',
        'accountNumber': '1000123456789',
        'transactionReference': 'FT12345',
        'hasReceipt': true,
        'status': 'REJECTED',
        'rejectionReason': 'Unclear screenshot',
        'submittedAt': '2026-04-01T10:00:00.000Z',
      });
      expect(payment.expectedAmount, 150.0);
      expect(payment.status, PaymentStatus.REJECTED);
      expect(payment.rejectionReason, 'Unclear screenshot');

      final sub = PaymentSubmission.fromJson({
        'id': 'p2',
        'status': 'PENDING',
        'expectedAmount': 150,
        'currency': 'ETB',
        'planName': 'Semester Pro',
        'bankName': 'CBE',
        'submittedAt': '2026-04-01T10:00:00.000Z',
      });
      expect(sub.status, PaymentStatus.PENDING);
    });
  });

  group('PaymentHistoryController', () {
    test('refetches subscription when a PENDING payment becomes APPROVED',
        () async {
      final fakePaymentsRepo = _FakePaymentsRepo();
      final fakePlansRepo = _FakePlansRepo();

      final pending = Payment(
        id: 'pay-1',
        planName: 'Semester Pro',
        expectedAmount: 150,
        bankName: 'CBE',
        accountNumber: '1000',
        status: PaymentStatus.PENDING,
        submittedAt: DateTime(2026, 4, 1),
      );
      final approved = pending.copyWith(status: PaymentStatus.APPROVED);

      fakePaymentsRepo.historyResponses = [
        PaginatedResponse<Payment>(
          data: [pending],
          meta: const PaginationMeta(
            page: 1,
            limit: 20,
            totalItems: 1,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          ),
        ),
        PaginatedResponse<Payment>(
          data: [approved],
          meta: const PaginationMeta(
            page: 1,
            limit: 20,
            totalItems: 1,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          ),
        ),
      ];

      final container = ProviderContainer(
        overrides: [
          paymentsRepositoryProvider.overrideWithValue(fakePaymentsRepo),
          plansRepositoryProvider.overrideWithValue(fakePlansRepo),
        ],
      );
      addTearDown(container.dispose);

      // Initial load -> PENDING
      container.read(paymentHistoryControllerProvider);
      await Future<void>.delayed(Duration.zero);
      await Future<void>.delayed(Duration.zero);
      expect(
        container.read(paymentHistoryControllerProvider).items.first.status,
        PaymentStatus.PENDING,
      );
      final initialSubCalls = fakePlansRepo.getSubscriptionCalls;

      // Refresh -> APPROVED
      await container
          .read(paymentHistoryControllerProvider.notifier)
          .loadFirstPage();
      expect(
        container.read(paymentHistoryControllerProvider).recentlyApproved,
        isTrue,
      );
      expect(
        fakePlansRepo.getSubscriptionCalls,
        greaterThan(initialSubCalls),
      );
    });
  });

  group('PaymentSubmitController idempotency', () {
    test('reuses same Idempotency-Key on retry and regenerates on new attempt',
        () async {
      final seenKeys = <String?>[];
      var shouldFail = true;
      final repo = _RecordingPaymentsRepo(
        onSubmit: (key) async {
          seenKeys.add(key);
          if (shouldFail) {
            throw const ApiException(
              Failure.network(message: 'Network error'),
            );
          }
          return PaymentSubmission(
            id: 'pay-9',
            status: PaymentStatus.PENDING,
            expectedAmount: 100,
            planName: 'Monthly',
            bankName: 'CBE',
            submittedAt: DateTime(2026, 4, 1),
          );
        },
      );

      final container = ProviderContainer(
        overrides: [
          paymentsRepositoryProvider.overrideWithValue(repo),
          plansRepositoryProvider.overrideWithValue(_FakePlansRepo()),
        ],
      );
      addTearDown(container.dispose);

      final ctrl = container.read(paymentSubmitControllerProvider.notifier);
      final firstKey =
          container.read(paymentSubmitControllerProvider).idempotencyKey;

      await ctrl.submit(
        planId: 'plan-1',
        bankAccountId: 'bank-1',
        transactionReference: 'FT12345',
      );
      shouldFail = false;
      await ctrl.submit(
        planId: 'plan-1',
        bankAccountId: 'bank-1',
        transactionReference: 'FT12345',
      );

      expect(seenKeys, [firstKey, firstKey]);

      ctrl.startNewAttempt();
      final secondKey =
          container.read(paymentSubmitControllerProvider).idempotencyKey;
      expect(secondKey, isNot(equals(firstKey)));
    });
  });
}

class _RecordingPaymentsRepo extends _FakePaymentsRepo {
  _RecordingPaymentsRepo({required this.onSubmit});

  final Future<PaymentSubmission> Function(String? key) onSubmit;

  @override
  Future<PaymentSubmission> submitPayment({
    required String planId,
    required String bankAccountId,
    String? transactionReference,
    String? receiptFilePath,
    String? idempotencyKey,
    void Function(int sent, int total)? onSendProgress,
  }) =>
      onSubmit(idempotencyKey);
}
