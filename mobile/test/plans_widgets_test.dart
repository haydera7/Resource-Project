import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';
import 'package:srms_student/features/plans/presentation/screens/plans_screen.dart';
import 'package:srms_student/features/plans/presentation/widgets/my_plan_card.dart';

void main() {
  testWidgets('MyPlanCard renders Free Plan with never expires and usage rows',
      (tester) async {
    final freeSub = Subscription(
      id: 's-free',
      planId: 'p-free',
      planName: 'Free Plan',
      isFreePlan: true,
      status: SubscriptionStatus.ACTIVE,
      startsAt: DateTime(2026, 1, 1),
      canPurchase: true,
      usage: const [
        LimitUsage(
          limitType: LimitType.EXAMINATION,
          canAccess: true,
          maxItems: 3,
          used: 1,
        ),
        LimitUsage(
          limitType: LimitType.VIDEO,
          canAccess: false,
          maxItems: null,
          used: 0,
        ),
      ],
    );

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(body: MyPlanCard(subscription: freeSub)),
      ),
    );

    expect(find.text('Free Plan'), findsOneWidget);
    expect(find.text('Free plan, never expires'), findsOneWidget);
    expect(find.text('1 of 3'), findsOneWidget);
    expect(find.text('Not included'), findsOneWidget);
  });

  testWidgets('MyPlanCard renders active paid warning period and expired state',
      (tester) async {
    final warningSub = Subscription(
      id: 's-paid',
      planId: 'p-paid',
      planName: 'Monthly Plan',
      isFreePlan: false,
      status: SubscriptionStatus.ACTIVE,
      startsAt: DateTime(2026, 1, 1),
      expiresAt: DateTime(2026, 1, 31),
      daysRemaining: 5,
      canPurchase: false,
      usage: const [
        LimitUsage(
          limitType: LimitType.LECTURE_NOTES,
          canAccess: true,
          maxItems: null,
          used: 4,
        ),
      ],
    );

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(body: MyPlanCard(subscription: warningSub)),
      ),
    );

    expect(find.text('Monthly Plan'), findsOneWidget);
    expect(find.text('Active'), findsOneWidget);
    expect(find.text('5 days remaining'), findsOneWidget);
    expect(find.text('Unlimited · 4 opened'), findsOneWidget);

    final expiredSub = warningSub.copyWith(
      status: SubscriptionStatus.EXPIRED,
      daysRemaining: 0,
    );

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(body: MyPlanCard(subscription: expiredSub)),
      ),
    );

    expect(find.text('Expired'), findsAtLeastNWidgets(1));
  });

  testWidgets('AvailablePlanCard disables Upgrade button with reason when canPurchase is false',
      (tester) async {
    const plan = Plan(
      id: 'p-pro',
      name: 'Semester Plan',
      price: 500,
      durationDays: 180,
      limits: [
        PlanLimit(
          limitType: LimitType.EXAMINATION,
          canAccess: true,
          maxItems: null,
        ),
      ],
    );

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: AvailablePlanCard(
            plan: plan,
            canPurchase: false,
            activeExpiryDate: DateTime(2026, 2, 15),
            onUpgrade: () {},
          ),
        ),
      ),
    );

    final button = tester.widget<FilledButton>(find.byType(FilledButton));
    expect(button.onPressed, isNull);
    expect(
      find.textContaining('You already have an active plan.'),
      findsOneWidget,
    );
  });
}
