import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';

abstract interface class ExaminationsRepository {
  Future<List<ExamYear>> getYears();

  Future<List<ExamCourseGroup>> getCoursesByYear(int year);

  Future<PaginatedResponse<Examination>> getExaminations({
    required int page,
    int limit = 15,
    String? search,
    int? year,
    String? courseId,
    ExamType? type,
    int? semester,
  });

  Future<Examination> getExaminationById(String id);

  Future<ResourceAccessModel> requestAccess(String id);

  Future<T> runWithSignedUrlRetry<T>(
    String examinationId,
    Future<T> Function(ResourceAccessModel access) action, {
    ResourceAccessModel? existing,
  });
}
