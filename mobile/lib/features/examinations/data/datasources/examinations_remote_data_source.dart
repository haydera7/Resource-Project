import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';

final examinationsRemoteDataSourceProvider =
    Provider<ExaminationsRemoteDataSource>(
  (ref) => ExaminationsRemoteDataSource(ref.watch(dioClientProvider)),
);

class ExaminationsRemoteDataSource {
  ExaminationsRemoteDataSource(this._client);

  final DioClient _client;

  Future<List<ExamYear>> getYears() async {
    final response = await _client.get<List<dynamic>>('/student/examinations/years');
    final list = response.data ?? const [];
    return list
        .map((e) => ExamYear.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<ExamCourseGroup>> getCoursesByYear(int year) async {
    final response = await _client.get<List<dynamic>>(
      '/student/examinations/years/$year/courses',
    );
    final list = response.data ?? const [];
    return list
        .map((e) => ExamCourseGroup.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<PaginatedResponse<Examination>> getExaminations({
    required int page,
    int limit = 15,
    String? search,
    int? year,
    String? courseId,
    ExamType? type,
    int? semester,
  }) async {
    final response = await _client.get<Map<String, dynamic>>(
      '/student/examinations',
      queryParameters: {
        'page': page,
        'limit': limit,
        if (search != null && search.trim().isNotEmpty) 'search': search.trim(),
        'year': ?year,
        if (courseId != null && courseId.isNotEmpty) 'courseId': courseId,
        if (type != null) 'type': type.name,
        'semester': ?semester,
      },
    );

    return PaginatedResponse.fromJson(
      response.data!,
      (obj) => Examination.fromJson(obj! as Map<String, dynamic>),
    );
  }

  Future<Examination> getExaminationById(String id) async {
    final response = await _client.get<Map<String, dynamic>>(
      '/student/examinations/$id',
    );
    return Examination.fromJson(response.data!);
  }

  Future<ResourceAccessModel> requestAccess(String id) async {
    final response = await _client.post<Map<String, dynamic>>(
      '/student/examinations/$id/access',
    );
    return ResourceAccessModel.fromJson(response.data!);
  }
}
