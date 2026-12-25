import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/payments/data/repositories/payments_repository_impl.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';
import 'package:uuid/uuid.dart';

final bankAccountsProvider = FutureProvider<List<BankAccount>>((ref) {
  return ref.watch(paymentsRepositoryProvider).getBankAccounts();
});

final paymentDetailProvider =
    FutureProvider.family<Payment, String>((ref, id) {
  return ref.watch(paymentsRepositoryProvider).getPaymentById(id);
});

class PaymentHistoryState {
  const PaymentHistoryState({
    this.items = const [],
    this.page = 1,
    this.hasNextPage = false,
    this.isLoading = true,
    this.isLoadingMore = false,
    this.errorMessage,
    this.recentlyApproved = false,
    this.recentlyRejectedPayment,
  });

  final List<Payment> items;
  final int page;
  final bool hasNextPage;
  final bool isLoading;
  final bool isLoadingMore;
  final String? errorMessage;
  final bool recentlyApproved;
  final Payment? recentlyRejectedPayment;

  Payment? get currentPendingPayment {
    for (final item in items) {
      if (item.status == PaymentStatus.PENDING) return item;
    }
    return null;
  }

  PaymentHistoryState copyWith({
    List<Payment>? items,
    int? page,
    bool? hasNextPage,
    bool? isLoading,
    bool? isLoadingMore,
    String? errorMessage,
    bool clearError = false,
    bool? recentlyApproved,
    Payment? recentlyRejectedPayment,
    bool clearRecentlyRejected = false,
  }) {
    return PaymentHistoryState(
      items: items ?? this.items,
      page: page ?? this.page,
      hasNextPage: hasNextPage ?? this.hasNextPage,
      isLoading: isLoading ?? this.isLoading,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      recentlyApproved: recentlyApproved ?? this.recentlyApproved,
      recentlyRejectedPayment: clearRecentlyRejected
          ? null
          : (recentlyRejectedPayment ?? this.recentlyRejectedPayment),
    );
  }
}

final paymentHistoryControllerProvider =
    NotifierProvider<PaymentHistoryController, PaymentHistoryState>(
  PaymentHistoryController.new,
);

class PaymentHistoryController extends Notifier<PaymentHistoryState> {
  @override
  PaymentHistoryState build() {
    Future.microtask(loadFirstPage);
    return const PaymentHistoryState(isLoading: true);
  }

  void clearAnnouncements() {
    if (state.recentlyApproved || state.recentlyRejectedPayment != null) {
      state = state.copyWith(
        recentlyApproved: false,
        clearRecentlyRejected: true,
      );
    }
  }

  Future<void> loadFirstPage() async {
    final priorPendingIds = state.items
        .where((p) => p.status == PaymentStatus.PENDING)
        .map((p) => p.id)
        .toSet();

    state = state.copyWith(isLoading: true, clearError: true, page: 1);
    try {
      final res = await ref
          .read(paymentsRepositoryProvider)
          .getPaymentHistory(page: 1);

      var becameApproved = false;
      Payment? becameRejected;

      if (priorPendingIds.isNotEmpty) {
        for (final item in res.data) {
          if (priorPendingIds.contains(item.id)) {
            if (item.status == PaymentStatus.APPROVED) {
              becameApproved = true;
            } else if (item.status == PaymentStatus.REJECTED) {
              becameRejected = item;
            }
          }
        }
      }

      state = state.copyWith(
        items: res.data,
        page: res.meta.page,
        hasNextPage: res.meta.hasNextPage,
        isLoading: false,
        recentlyApproved: becameApproved || state.recentlyApproved,
        recentlyRejectedPayment:
            becameRejected ?? state.recentlyRejectedPayment,
      );

      if (becameApproved) {
        final subCtrl = ref.read(subscriptionControllerProvider.notifier);
        subCtrl.markStale();
        await subCtrl.refresh();
      }
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: 'Unable to load payment history. Please try again.',
      );
    }
  }

  Future<void> loadNextPage() async {
    if (!state.hasNextPage || state.isLoadingMore || state.isLoading) return;
    state = state.copyWith(isLoadingMore: true, clearError: true);
    final nextPage = state.page + 1;
    try {
      final res = await ref
          .read(paymentsRepositoryProvider)
          .getPaymentHistory(page: nextPage);
      state = state.copyWith(
        items: [...state.items, ...res.data],
        page: res.meta.page,
        hasNextPage: res.meta.hasNextPage,
        isLoadingMore: false,
      );
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoadingMore: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoadingMore: false,
        errorMessage: 'Failed to load more payments. Tap Retry.',
      );
    }
  }
}

class PaymentSubmitState {
  const PaymentSubmitState({
    required this.idempotencyKey,
    this.isSubmitting = false,
    this.uploadProgress = 0.0,
    this.error,
    this.submission,
  });

  final String idempotencyKey;
  final bool isSubmitting;
  final double uploadProgress;
  final Failure? error;
  final PaymentSubmission? submission;

  PaymentSubmitState copyWith({
    String? idempotencyKey,
    bool? isSubmitting,
    double? uploadProgress,
    Failure? error,
    bool clearError = false,
    PaymentSubmission? submission,
    bool clearSubmission = false,
  }) {
    return PaymentSubmitState(
      idempotencyKey: idempotencyKey ?? this.idempotencyKey,
      isSubmitting: isSubmitting ?? this.isSubmitting,
      uploadProgress: uploadProgress ?? this.uploadProgress,
      error: clearError ? null : (error ?? this.error),
      submission: clearSubmission ? null : (submission ?? this.submission),
    );
  }
}

final paymentSubmitControllerProvider =
    NotifierProvider<PaymentSubmitController, PaymentSubmitState>(
  PaymentSubmitController.new,
);

class PaymentSubmitController extends Notifier<PaymentSubmitState> {
  static const _uuid = Uuid();

  @override
  PaymentSubmitState build() {
    return PaymentSubmitState(idempotencyKey: _uuid.v4());
  }

  void startNewAttempt() {
    state = PaymentSubmitState(idempotencyKey: _uuid.v4());
  }

  Future<PaymentSubmission?> submit({
    required String planId,
    required String bankAccountId,
    String? transactionReference,
    String? receiptFilePath,
  }) async {
    if (state.isSubmitting) return null;

    state = state.copyWith(
      isSubmitting: true,
      uploadProgress: 0.0,
      clearError: true,
    );

    try {
      final result =
          await ref.read(paymentsRepositoryProvider).submitPayment(
                planId: planId,
                bankAccountId: bankAccountId,
                transactionReference: transactionReference,
                receiptFilePath: receiptFilePath,
                idempotencyKey: state.idempotencyKey,
                onSendProgress: (sent, total) {
                  if (total > 0) {
                    state = state.copyWith(
                      uploadProgress: (sent / total).clamp(0.0, 1.0),
                    );
                  }
                },
              );

      state = state.copyWith(
        isSubmitting: false,
        uploadProgress: 1.0,
        submission: result,
      );

      await ref
          .read(paymentHistoryControllerProvider.notifier)
          .loadFirstPage();
      return result;
    } on ApiException catch (e) {
      state = state.copyWith(
        isSubmitting: false,
        error: e.failure,
      );
      return null;
    } catch (_) {
      state = state.copyWith(
        isSubmitting: false,
        error: const Failure.unknown(
          message: 'Unable to submit payment. Please try again.',
        ),
      );
      return null;
    }
  }
}
