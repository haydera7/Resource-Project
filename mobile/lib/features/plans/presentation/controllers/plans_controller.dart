import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/plans/data/repositories/plans_repository_impl.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';

final availablePlansProvider = FutureProvider<List<Plan>>((ref) {
  return ref.watch(plansRepositoryProvider).getPlans();
});

class SubscriptionState {
  const SubscriptionState({
    this.subscription,
    this.isLoading = true,
    this.isStale = false,
    this.isOutOfDate = false,
    this.errorMessage,
    this.previousPaidPlanName,
    this.previousPaidExpiredAt,
  });

  final Subscription? subscription;
  final bool isLoading;
  final bool isStale;
  final bool isOutOfDate;
  final String? errorMessage;
  final String? previousPaidPlanName;
  final DateTime? previousPaidExpiredAt;

  SubscriptionState copyWith({
    Subscription? subscription,
    bool? isLoading,
    bool? isStale,
    bool? isOutOfDate,
    String? errorMessage,
    bool clearError = false,
    String? previousPaidPlanName,
    DateTime? previousPaidExpiredAt,
    bool clearPreviousPaid = false,
  }) {
    return SubscriptionState(
      subscription: subscription ?? this.subscription,
      isLoading: isLoading ?? this.isLoading,
      isStale: isStale ?? this.isStale,
      isOutOfDate: isOutOfDate ?? this.isOutOfDate,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      previousPaidPlanName: clearPreviousPaid
          ? null
          : (previousPaidPlanName ?? this.previousPaidPlanName),
      previousPaidExpiredAt: clearPreviousPaid
          ? null
          : (previousPaidExpiredAt ?? this.previousPaidExpiredAt),
    );
  }
}

final subscriptionControllerProvider =
    NotifierProvider<SubscriptionController, SubscriptionState>(
  SubscriptionController.new,
);

class SubscriptionController extends Notifier<SubscriptionState> {
  @override
  SubscriptionState build() {
    Future.microtask(refresh);
    return const SubscriptionState(isLoading: true);
  }

  void markStale() {
    if (!state.isStale) {
      state = state.copyWith(isStale: true);
    }
  }

  Future<void> refreshIfStale() async {
    if (state.isStale) {
      await refresh();
    }
  }

  Future<void> refresh() async {
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      final sub =
          await ref.read(plansRepositoryProvider).getMySubscription();

      String? prevPaidName = state.previousPaidPlanName;
      DateTime? prevPaidExpired = state.previousPaidExpiredAt;
      final prior = state.subscription;

      if (prior != null && !prior.isFreePlan && sub.isFreePlan) {
        prevPaidName = prior.planName;
        prevPaidExpired = prior.expiresAt;
      } else if (!sub.isFreePlan) {
        prevPaidName = null;
        prevPaidExpired = null;
      }

      state = SubscriptionState(
        subscription: sub,
        isLoading: false,
        isStale: false,
        isOutOfDate: false,
        previousPaidPlanName: prevPaidName,
        previousPaidExpiredAt: prevPaidExpired,
      );
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoading: false,
        isOutOfDate: state.subscription != null,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoading: false,
        isOutOfDate: state.subscription != null,
        errorMessage: 'Unable to load subscription details. Please try again.',
      );
    }
  }
}
