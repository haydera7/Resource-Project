import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/resources/data/datasources/resources_remote_data_source.dart';
import 'package:srms_student/features/resources/domain/models/category_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_model.dart';
import 'package:srms_student/features/resources/domain/repositories/resources_repository.dart';

final resourcesRepositoryProvider = Provider<ResourcesRepository>(
  (ref) => ResourcesRepositoryImpl(ref.watch(resourcesRemoteDataSourceProvider)),
);

class ResourcesRepositoryImpl implements ResourcesRepository {
  ResourcesRepositoryImpl(this._remote);

  final ResourcesRemoteDataSource _remote;

  @override
  Future<List<CategoryModel>> getCategories() => _remote.getCategories();

  @override
  Future<PaginatedResponse<ResourceModel>> getResources({
    required int page,
    int limit = 15,
    String? search,
    String? categoryId,
    int? semester,
  }) {
    return _remote.getResources(
      page: page,
      limit: limit,
      search: search,
      categoryId: categoryId,
      semester: semester,
    );
  }

  @override
  Future<ResourceModel> getResourceById(String id) =>
      _remote.getResourceById(id);

  @override
  Future<ResourceAccessModel> requestAccess(String id) =>
      _remote.requestAccess(id);

  @override
  Future<T> runWithSignedUrlRetry<T>(
    String resourceId,
    Future<T> Function(ResourceAccessModel access) action, {
    ResourceAccessModel? existing,
  }) async {
    var access = existing;
    if (access == null || access.isExpired) {
      access = await requestAccess(resourceId);
    }

    try {
      return await action(access);
    } on DioException catch (e) {
      final status = e.response?.statusCode;
      if (status == 401 || status == 403) {
        final refreshed = await requestAccess(resourceId);
        return action(refreshed);
      }
      rethrow;
    } on SignedUrlExpiredException {
      final refreshed = await requestAccess(resourceId);
      return action(refreshed);
    }
  }
}

class SignedUrlExpiredException implements Exception {
  const SignedUrlExpiredException();
}
