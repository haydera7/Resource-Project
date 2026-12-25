import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';

final plansRemoteDataSourceProvider = Provider<PlansRemoteDataSource>(
  (ref) => PlansRemoteDataSource(ref.watch(dioClientProvider)),
);

class PlansRemoteDataSource {
  PlansRemoteDataSource(this._client);

  final DioClient _client;

  Future<List<Plan>> getPlans() async {
    final response = await _client.get<List<dynamic>>('/student/plans');
    final list = response.data ?? const [];
    return list
        .map((e) => Plan.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<Subscription> getMySubscription() async {
    final response = await _client.get<Map<String, dynamic>>(
      '/student/subscription',
    );
    return Subscription.fromJson(response.data!);
  }
}
