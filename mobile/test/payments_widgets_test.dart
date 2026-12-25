import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/payments/data/repositories/payments_repository_impl.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';
import 'package:srms_student/features/payments/domain/repositories/payments_repository.dart';
import 'package:srms_student/features/payments/presentation/screens/payment_submission_screen.dart';
import 'package:srms_student/features/plans/data/repositories/plans_repository_impl.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';
import 'package:srms_student/features/plans/domain/repositories/plans_repository.dart';
import 'package:srms_student/features/plans/presentation/screens/plans_screen.dart';

class _TestPlansRepo implements PlansRepository {
  @override
  Future<List<Plan>> getPlans() async => const [
        Plan(
          id: 'plan-1',
          name: 'Semester Pro',
          price: 150,
          currency: 'ETB',
          durationDays: 120,
        ),
      ];

  @override
  Future<Subscription> getMySubscription() async => Subscription(
        id: 'sub-free',
        planId: 'free',
        planName: 'Free Plan',
        isFreePlan: true,
        status: SubscriptionStatus.ACTIVE,
        startsAt: DateTime(2026, 1, 1),
        canPurchase: true,
      );
}

class _TestPaymentsRepo implements PaymentsRepository {
  _TestPaymentsRepo({required this.pending});

  final bool pending;

  @override
  Future<List<BankAccount>> getBankAccounts() async => const [
        BankAccount(
          id: 'bank-1',
          bankName: 'Commercial Bank of Ethiopia',
          holderName: 'Jimma University',
          accountNumber: '1000123456789',
          type: BankAccountType.BANK,
        ),
      ];

  @override
  Future<Payment> getPaymentById(String id) async {
    throw UnimplementedError();
  }

  @override
  Future<PaginatedResponse<Payment>> getPaymentHistory({
    int page = 1,
    int limit = 20,
  }) async {
    return PaginatedResponse<Payment>(
      data: pending
          ? [
              Payment(
                id: 'pay-1',
                planName: 'Semester Pro',
                expectedAmount: 150,
                bankName: 'CBE',
                accountNumber: '1000',
                status: PaymentStatus.PENDING,
                submittedAt: DateTime(2026, 4, 1),
              ),
            ]
          : <Payment>[],
      meta: const PaginationMeta(
        page: 1,
        limit: 20,
        totalItems: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      ),
    );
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
    return PaymentSubmission(
      id: 'pay-new',
      status: PaymentStatus.PENDING,
      expectedAmount: 150,
      planName: 'Semester Pro',
      bankName: 'CBE',
      submittedAt: DateTime(2026, 4, 1),
    );
  }
}

void main() {
  testWidgets('PlansScreen disables Upgrade button while a payment is PENDING',
      (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          plansRepositoryProvider.overrideWithValue(_TestPlansRepo()),
          paymentsRepositoryProvider
              .overrideWithValue(_TestPaymentsRepo(pending: true)),
        ],
        child: const MaterialApp(home: PlansScreen()),
      ),
    );

    await tester.pumpAndSettle();

    expect(
      find.textContaining('Payment awaiting verification'),
      findsOneWidget,
    );
    final upgradeBtn =
        tester.widget<FilledButton>(find.widgetWithText(FilledButton, 'Upgrade'));
    expect(upgradeBtn.onPressed, isNull);
  });

  testWidgets(
      'PaymentSubmissionScreen keeps Review button disabled until proof exists',
      (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          plansRepositoryProvider.overrideWithValue(_TestPlansRepo()),
          paymentsRepositoryProvider
              .overrideWithValue(_TestPaymentsRepo(pending: false)),
        ],
        child: const MaterialApp(
          home: PaymentSubmissionScreen(planId: 'plan-1'),
        ),
      ),
    );

    await tester.pumpAndSettle();

    // Step 1 -> Step 2
    await tester.tap(find.text('Continue to bank accounts'));
    await tester.pumpAndSettle();

    // Step 2: select bank account -> Step 3
    await tester.tap(find.text('Commercial Bank of Ethiopia'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Next: Send proof'));
    await tester.pumpAndSettle();

    // Step 3: initially disabled
    final reviewBtnDisabled = tester.widget<FilledButton>(
      find.widgetWithText(FilledButton, 'Review submission'),
    );
    expect(reviewBtnDisabled.onPressed, isNull);

    // Enter valid transaction ID -> enabled
    await tester.enterText(find.byType(TextField), 'FT26104XYZ');
    await tester.pumpAndSettle();

    final reviewBtnEnabled = tester.widget<FilledButton>(
      find.widgetWithText(FilledButton, 'Review submission'),
    );
    expect(reviewBtnEnabled.onPressed, isNotNull);
  });
}
