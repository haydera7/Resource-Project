import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/examinations/data/datasources/examinations_remote_data_source.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/examinations/domain/repositories/examinations_repository.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';

final examinationsRepositoryProvider = Provider<ExaminationsRepository>(
  (ref) => ExaminationsRepositoryImpl(
    ref.watch(examinationsRemoteDataSourceProvider),
  ),
);

class ExaminationsRepositoryImpl implements ExaminationsRepository {
  ExaminationsRepositoryImpl(this._remote);

  final ExaminationsRemoteDataSource _remote;

  @override
  Future<List<ExamYear>> getYears() => _remote.getYears();

  @override
  Future<List<ExamCourseGroup>> getCoursesByYear(int year) =>
      _remote.getCoursesByYear(year);

  @override
  Future<PaginatedResponse<Examination>> getExaminations({
    required int page,
    int limit = 15,
    String? search,
    int? year,
    String? courseId,
    ExamType? type,
    int? semester,
  }) {
    return _remote.getExaminations(
      page: page,
      limit: limit,
      search: search,
      year: year,
      courseId: courseId,
      type: type,
      semester: semester,
    );
  }

  @override
  Future<Examination> getExaminationById(String id) =>
      _remote.getExaminationById(id);

  @override
  Future<ResourceAccessModel> requestAccess(String id) =>
      _remote.requestAccess(id);

  @override
  Future<T> runWithSignedUrlRetry<T>(
    String examinationId,
    Future<T> Function(ResourceAccessModel access) action, {
    ResourceAccessModel? existing,
  }) async {
    var access = existing;
    if (access == null || access.isExpired) {
      access = await requestAccess(examinationId);
    }

    try {
      return await action(access);
    } on DioException catch (e) {
      final status = e.response?.statusCode;
      if (status == 401 || status == 403) {
        final refreshed = await requestAccess(examinationId);
        return action(refreshed);
      }
      rethrow;
    }
  }
}
