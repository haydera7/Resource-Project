import 'package:flutter_test/flutter_test.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/examinations/data/datasources/examinations_remote_data_source.dart';
import 'package:srms_student/features/examinations/data/repositories/examinations_repository_impl.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/examinations/domain/utils/exam_year_formatter.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';

class _FakeExaminationsRemoteDataSource
    implements ExaminationsRemoteDataSource {
  int accessCallCount = 0;

  @override
  Future<List<ExamYear>> getYears() async => throw UnimplementedError();

  @override
  Future<List<ExamCourseGroup>> getCoursesByYear(int year) async =>
      throw UnimplementedError();

  @override
  Future<Examination> getExaminationById(String id) async =>
      throw UnimplementedError();

  @override
  Future<ResourceAccessModel> requestAccess(String id) async {
    accessCallCount++;
    return ResourceAccessModel(
      url: 'https://files.example.com/exam-$id-$accessCallCount.pdf',
      expiresAt: DateTime.now().add(const Duration(minutes: 5)),
      kind: 'DOCUMENT',
      mimeType: 'application/pdf',
    );
  }

  @override
  Future<PaginatedResponse<Examination>> getExaminations({
    required int page,
    int limit = 15,
    String? search,
    int? year,
    String? courseId,
    ExamType? type,
    int? semester,
  }) async {
    throw UnimplementedError();
  }
}

void main() {
  group('Examination models & formatExamYear', () {
    test('formatExamYear returns string representation', () {
      expect(formatExamYear(2025), '2025');
      expect(formatExamYear(2017), '2017');
    });

    test('ExamYear.fromJson parses year and count', () {
      final year = ExamYear.fromJson({'year': 2025, 'count': 4});
      expect(year.year, 2025);
      expect(year.count, 4);
    });

    test('ExamCourseGroup.fromJson supports both nested and flat backend shapes', () {
      final flat = ExamCourseGroup.fromJson({
        'courseId': 'c-1',
        'courseName': 'Algorithms',
        'courseCode': 'CS301',
        'count': 3,
      });
      expect(flat.course.id, 'c-1');
      expect(flat.course.name, 'Algorithms');
      expect(flat.course.code, 'CS301');
      expect(flat.count, 3);

      final nested = ExamCourseGroup.fromJson({
        'course': {'id': 'c-2', 'name': 'Databases', 'code': 'CS302'},
        'count': 2,
      });
      expect(nested.course.id, 'c-2');
      expect(nested.course.code, 'CS302');
      expect(nested.count, 2);
    });

    test('Examination.fromJson maps flat course fields and viewSizeBytes', () {
      final exam = Examination.fromJson({
        'id': 'e-1',
        'title': 'CS301 Final 2025',
        'courseId': 'c-1',
        'courseName': 'Algorithms',
        'courseCode': 'CS301',
        'year': 2025,
        'semester': 1,
        'type': 'FINAL',
        'fileKind': 'DOCUMENT',
        'viewMimeType': 'application/pdf',
        'viewSizeBytes': 204800,
        'createdAt': '2025-06-01T10:00:00.000Z',
      });

      expect(exam.id, 'e-1');
      expect(exam.course.code, 'CS301');
      expect(exam.course.name, 'Algorithms');
      expect(exam.type, ExamType.FINAL);
      expect(exam.sizeBytes, 204800);
      expect(exam.semester, 1);
    });
  });

  group('ExaminationsRepository.runWithSignedUrlRetry', () {
    test('refreshes signed URL once when existing URL is expired', () async {
      final remote = _FakeExaminationsRemoteDataSource();
      final repo = ExaminationsRepositoryImpl(remote);

      final expired = ResourceAccessModel(
        url: 'https://files.example.com/expired.pdf',
        expiresAt: DateTime.now().subtract(const Duration(minutes: 1)),
        kind: 'DOCUMENT',
        mimeType: 'application/pdf',
      );

      final usedUrl = await repo.runWithSignedUrlRetry<String>(
        'e-1',
        (access) async => access.url,
        existing: expired,
      );

      expect(remote.accessCallCount, 1);
      expect(usedUrl, 'https://files.example.com/exam-e-1-1.pdf');
    });
  });
}
