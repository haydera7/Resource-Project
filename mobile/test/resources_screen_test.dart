import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/features/resources/data/repositories/resources_repository_impl.dart';
import 'package:srms_student/features/resources/domain/models/category_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_model.dart';
import 'package:srms_student/features/resources/domain/repositories/resources_repository.dart';
import 'package:srms_student/features/resources/presentation/screens/resources_screen.dart';

class _EmptyResourcesRepository implements ResourcesRepository {
  String? lastCategoryId;

  @override
  Future<List<CategoryModel>> getCategories() async => const [
        CategoryModel(id: 'cat-1', name: 'Lecture Notes'),
        CategoryModel(id: 'cat-2', name: 'Tutorials'),
      ];

  @override
  Future<PaginatedResponse<ResourceModel>> getResources({
    required int page,
    int limit = 15,
    String? search,
    String? categoryId,
    int? semester,
  }) async {
    lastCategoryId = categoryId;
    return const PaginatedResponse<ResourceModel>(
      data: [],
      meta: PaginationMeta(
        page: 1,
        limit: 15,
        totalItems: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      ),
    );
  }

  @override
  Future<ResourceModel> getResourceById(String id) =>
      throw UnimplementedError();

  @override
  Future<ResourceAccessModel> requestAccess(String id) =>
      throw UnimplementedError();

  @override
  Future<T> runWithSignedUrlRetry<T>(
    String resourceId,
    Future<T> Function(ResourceAccessModel access) action, {
    ResourceAccessModel? existing,
  }) =>
      throw UnimplementedError();
}

void main() {
  testWidgets('displays category chips and distinct empty states', (
    WidgetTester tester,
  ) async {
    final fakeRepo = _EmptyResourcesRepository();

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          resourcesRepositoryProvider.overrideWithValue(fakeRepo),
        ],
        child: const MaterialApp(home: ResourcesScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('All'), findsOneWidget);
    expect(find.text('Lecture Notes'), findsOneWidget);
    expect(find.text('Tutorials'), findsOneWidget);
    expect(find.text('No resources yet'), findsOneWidget);

    await tester.tap(find.text('Lecture Notes'));
    await tester.pumpAndSettle();

    expect(fakeRepo.lastCategoryId, 'cat-1');
    expect(find.text('No matching resources'), findsOneWidget);
  });
}
