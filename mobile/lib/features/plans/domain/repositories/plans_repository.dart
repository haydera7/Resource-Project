import 'package:srms_student/features/plans/domain/models/plan_models.dart';

abstract interface class PlansRepository {
  Future<List<Plan>> getPlans();

  Future<Subscription> getMySubscription();
}
