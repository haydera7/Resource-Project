import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:srms_student/features/plans/data/repositories/plans_repository_impl.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';
import 'package:srms_student/features/plans/domain/repositories/plans_repository.dart';
import 'package:srms_student/features/plans/domain/utils/plan_formatters.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';

class _CountingPlansRepository implements PlansRepository {
  int getSubscriptionCalls = 0;

  @override
  Future<List<Plan>> getPlans() async => const [];

  @override
  Future<Subscription> getMySubscription() async {
    getSubscriptionCalls++;
    return Subscription(
      id: 'sub-1',
      planId: 'plan-free',
      planName: 'Free Plan',
      isFreePlan: true,
      status: SubscriptionStatus.ACTIVE,
      startsAt: DateTime(2026, 1, 1),
      canPurchase: true,
    );
  }
}

void main() {
  group('Plan & Subscription model parsing', () {
    test('Plan.fromJson parses decimal/string price, durationDays, and limits', () {
      final plan = Plan.fromJson({
        'id': 'p-1',
        'name': 'Semester Plan',
        'description': 'Full semester',
        'price': '500.00',
        'currency': 'ETB',
        'durationDays': 180,
        'isDefault': false,
        'limits': [
          {'limitType': 'EXAMINATION', 'canAccess': true, 'maxItems': null},
          {'limitType': 'VIDEO', 'canAccess': false, 'maxItems': null},
        ],
      });

      expect(plan.price, 500.0);
      expect(plan.durationDays, 180);
      expect(plan.limits.length, 2);
      expect(plan.limits[0].limitType, LimitType.EXAMINATION);
      expect(plan.limits[0].maxItems, isNull);
      expect(plan.limits[1].canAccess, isFalse);
    });

    test('Subscription.fromJson supports flat backend StudentSubscriptionDto', () {
      final sub = Subscription.fromJson({
        'id': 's-1',
        'planId': 'p-free',
        'planName': 'Free Plan',
        'isFreePlan': true,
        'status': 'ACTIVE',
        'startsAt': '2026-01-01T00:00:00.000Z',
        'expiresAt': null,
        'daysRemaining': null,
        'canPurchase': true,
        'usage': [
          {
            'limitType': 'EXAMINATION',
            'canAccess': true,
            'maxItems': 3,
            'used': 2,
          },
        ],
      });

      expect(sub.planName, 'Free Plan');
      expect(sub.isFreePlan, isTrue);
      expect(sub.usage.single.used, 2);
      expect(sub.usage.single.maxItems, 3);
    });
  });

  group('Plan formatters & wording helper', () {
    test('formatMoney and formatPlanDuration format cleanly', () {
      expect(formatMoney(150), '150.00 ETB');
      expect(formatPlanDuration(null), 'Lifetime');
      expect(formatPlanDuration(30), '30 days');
      expect(formatPlanDuration(180), '6 months');
      expect(formatPlanDuration(45), '45 days');
    });

    test('formatPlanLimitWording handles unlimited, not allowed, singular and plural', () {
      expect(
        formatPlanLimitWording(
          limitType: LimitType.EXAMINATION,
          canAccess: true,
          maxItems: 1,
        ),
        'Up to 1 examination paper',
      );
      expect(
        formatPlanLimitWording(
          limitType: LimitType.EXAMINATION,
          canAccess: true,
          maxItems: 20,
        ),
        'Up to 20 examination papers',
      );
      expect(
        formatPlanLimitWording(
          limitType: LimitType.LECTURE_NOTES,
          canAccess: true,
          maxItems: null,
        ),
        'Unlimited lecture notes',
      );
      expect(
        formatPlanLimitWording(
          limitType: LimitType.VIDEO,
          canAccess: false,
          maxItems: null,
        ),
        'Videos not included',
      );
    });
  });

  group('SubscriptionController stale refresh', () {
    test('markStale causes refreshIfStale to refetch subscription', () async {
      final repo = _CountingPlansRepository();
      final container = ProviderContainer(
        overrides: [
          plansRepositoryProvider.overrideWithValue(repo),
        ],
      );
      addTearDown(container.dispose);

      container.read(subscriptionControllerProvider);
      await Future<void>.delayed(const Duration(milliseconds: 20));
      expect(repo.getSubscriptionCalls, 1);

      // Not stale -> no refetch
      await container
          .read(subscriptionControllerProvider.notifier)
          .refreshIfStale();
      expect(repo.getSubscriptionCalls, 1);

      // Marked stale -> refetches once
      container.read(subscriptionControllerProvider.notifier).markStale();
      expect(container.read(subscriptionControllerProvider).isStale, isTrue);

      await container
          .read(subscriptionControllerProvider.notifier)
          .refreshIfStale();
      expect(repo.getSubscriptionCalls, 2);
      expect(container.read(subscriptionControllerProvider).isStale, isFalse);
    });
  });
}
