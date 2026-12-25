import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/resources/domain/models/category_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_model.dart';

final resourcesRemoteDataSourceProvider = Provider<ResourcesRemoteDataSource>(
  (ref) => ResourcesRemoteDataSource(ref.watch(dioClientProvider)),
);

class ResourcesRemoteDataSource {
  ResourcesRemoteDataSource(this._client);

  final DioClient _client;

  Future<List<CategoryModel>> getCategories() async {
    final res = await _client.get<Map<String, dynamic>>(
      '/categories',
      queryParameters: const {'page': 1, 'limit': 100},
    );
    final paginated = PaginatedResponse<CategoryModel>.fromJson(
      res.data!,
      (json) => CategoryModel.fromJson(json! as Map<String, dynamic>),
    );
    return paginated.data;
  }

  Future<PaginatedResponse<ResourceModel>> getResources({
    required int page,
    int limit = 15,
    String? search,
    String? categoryId,
    int? semester,
  }) async {
    final res = await _client.get<Map<String, dynamic>>(
      '/student/resources',
      queryParameters: {
        'page': page,
        'limit': limit,
        if (search != null && search.trim().isNotEmpty) 'search': search.trim(),
        if (categoryId != null && categoryId.isNotEmpty)
          'categoryId': categoryId,
        'semester': ?semester,
      },
    );
    return PaginatedResponse<ResourceModel>.fromJson(
      res.data!,
      (json) => ResourceModel.fromJson(json! as Map<String, dynamic>),
    );
  }

  Future<ResourceModel> getResourceById(String id) async {
    final res = await _client.get<Map<String, dynamic>>(
      '/student/resources/$id',
    );
    return ResourceModel.fromJson(res.data!);
  }

  Future<ResourceAccessModel> requestAccess(String id) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/student/resources/$id/access',
    );
    return ResourceAccessModel.fromJson(res.data!);
  }
}
