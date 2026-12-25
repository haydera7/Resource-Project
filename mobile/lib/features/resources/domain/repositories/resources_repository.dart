import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/resources/domain/models/category_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_model.dart';

abstract interface class ResourcesRepository {
  Future<List<CategoryModel>> getCategories();

  Future<PaginatedResponse<ResourceModel>> getResources({
    required int page,
    int limit = 15,
    String? search,
    String? categoryId,
    int? semester,
  });

  Future<ResourceModel> getResourceById(String id);

  Future<ResourceAccessModel> requestAccess(String id);

  /// Executes [action] with a fresh [ResourceAccessModel]. If [existing] is
  /// expired or [action] fails with 401/403 from the file host, requests a new
  /// signed URL once and retries.
  Future<T> runWithSignedUrlRetry<T>(
    String resourceId,
    Future<T> Function(ResourceAccessModel access) action, {
    ResourceAccessModel? existing,
  });
}
