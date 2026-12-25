import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/examinations/data/repositories/examinations_repository_impl.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/examinations/domain/repositories/examinations_repository.dart';
import 'package:srms_student/features/examinations/presentation/screens/exam_courses_screen.dart';
import 'package:srms_student/features/examinations/presentation/screens/exam_papers_screen.dart';
import 'package:srms_student/features/examinations/presentation/screens/exam_years_screen.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';

class _MockExaminationsRepository implements ExaminationsRepository {
  _MockExaminationsRepository({
    this.years = const [],
    this.courses = const [],
    this.papers = const [],
  });

  final List<ExamYear> years;
  final List<ExamCourseGroup> courses;
  final List<Examination> papers;

  @override
  Future<List<ExamYear>> getYears() async => years;

  @override
  Future<List<ExamCourseGroup>> getCoursesByYear(int year) async => courses;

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
    return PaginatedResponse<Examination>(
      data: papers,
      meta: PaginationMeta(
        totalItems: papers.length,
        page: page,
        limit: limit,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      ),
    );
  }

  @override
  Future<Examination> getExaminationById(String id) async => papers.first;

  @override
  Future<ResourceAccessModel> requestAccess(String id) async =>
      throw UnimplementedError();

  @override
  Future<T> runWithSignedUrlRetry<T>(
    String examinationId,
    Future<T> Function(ResourceAccessModel access) action, {
    ResourceAccessModel? existing,
  }) async =>
      throw UnimplementedError();
}

GoRouter _buildTestRouter() {
  return GoRouter(
    initialLocation: AppRoutes.exams,
    routes: [
      GoRoute(
        path: AppRoutes.exams,
        builder: (_, _) => const ExamYearsScreen(),
        routes: [
          GoRoute(
            path: 'year/:year',
            builder: (_, state) => ExamCoursesScreen(
              year: int.parse(state.pathParameters['year']!),
            ),
            routes: [
              GoRoute(
                path: 'course/:courseId',
                builder: (_, state) {
                  final extra =
                      state.extra as Map<String, dynamic>? ?? const {};
                  return ExamPapersScreen(
                    year: int.parse(state.pathParameters['year']!),
                    courseId: state.pathParameters['courseId']!,
                    courseCode: extra['courseCode'] as String?,
                    courseName: extra['courseName'] as String?,
                  );
                },
              ),
            ],
          ),
        ],
      ),
    ],
  );
}

void main() {
  testWidgets('year -> course -> paper flow and back navigation steps up one level',
      (tester) async {
    final repo = _MockExaminationsRepository(
      years: const [ExamYear(year: 2025, count: 2)],
      courses: const [
        ExamCourseGroup(
          course: ExamCourseInfo(id: 'c-1', name: 'Algorithms', code: 'CS301'),
          count: 2,
        ),
      ],
      papers: const [
        Examination(
          id: 'e-1',
          title: 'CS301 Final 2025',
          course: ExamCourseInfo(id: 'c-1', name: 'Algorithms', code: 'CS301'),
          year: 2025,
          semester: 1,
          type: ExamType.FINAL,
          fileKind: 'DOCUMENT',
          sizeBytes: 102400,
        ),
      ],
    );

    final router = _buildTestRouter();

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          examinationsRepositoryProvider.overrideWithValue(repo),
        ],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();

    // Step 1: Years screen
    expect(find.text('2025'), findsOneWidget);
    expect(find.text('2 papers'), findsOneWidget);

    await tester.tap(find.text('2025'));
    await tester.pumpAndSettle();

    // Step 2: Courses screen
    expect(find.text('Examinations · 2025'), findsOneWidget);
    expect(find.text('Algorithms'), findsOneWidget);

    await tester.tap(find.text('Algorithms'));
    await tester.pumpAndSettle();

    // Step 3: Papers screen
    expect(find.text('CS301 · 2025'), findsOneWidget);
    expect(find.text('CS301 Final 2025'), findsOneWidget);

    // Back button steps up one level to Courses
    router.pop();
    await tester.pumpAndSettle();
    expect(find.text('Examinations · 2025'), findsOneWidget);

    // Back button steps up one level to Years
    router.pop();
    await tester.pumpAndSettle();
    expect(find.text('2 papers'), findsOneWidget);
  });

  testWidgets('shows empty state when department has no examinations',
      (tester) async {
    final repo = _MockExaminationsRepository();
    final router = _buildTestRouter();

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          examinationsRepositoryProvider.overrideWithValue(repo),
        ],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('No examinations yet'), findsOneWidget);
  });
}
