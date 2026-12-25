import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/features/plans/data/datasources/plans_remote_data_source.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';
import 'package:srms_student/features/plans/domain/repositories/plans_repository.dart';

final plansRepositoryProvider = Provider<PlansRepository>(
  (ref) => PlansRepositoryImpl(ref.watch(plansRemoteDataSourceProvider)),
);

class PlansRepositoryImpl implements PlansRepository {
  PlansRepositoryImpl(this._remote);

  final PlansRemoteDataSource _remote;

  @override
  Future<List<Plan>> getPlans() => _remote.getPlans();

  @override
  Future<Subscription> getMySubscription() => _remote.getMySubscription();
}
