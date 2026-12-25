import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/resources/data/repositories/resources_repository_impl.dart';
import 'package:srms_student/features/resources/domain/models/category_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_model.dart';

final resourceCategoriesProvider = FutureProvider<List<CategoryModel>>((ref) {
  return ref.watch(resourcesRepositoryProvider).getCategories();
});

final resourceDetailProvider =
    FutureProvider.family<ResourceModel, String>((ref, id) async {
  final repo = ref.watch(resourcesRepositoryProvider);
  final resource = await repo.getResourceById(id);
  if (resource.categoryName != null) return resource;

  try {
    final cats = await ref.read(resourceCategoriesProvider.future);
    final catName =
        cats.where((c) => c.id == resource.categoryId).firstOrNull?.name;
    return resource.copyWith(categoryName: catName);
  } catch (_) {
    return resource;
  }
});

class ResourcesListState {
  const ResourcesListState({
    this.items = const [],
    this.page = 1,
    this.hasNextPage = false,
    this.isLoading = true,
    this.isLoadingMore = false,
    this.errorMessage,
    this.search = '',
    this.categoryId,
    this.semester,
  });

  final List<ResourceModel> items;
  final int page;
  final bool hasNextPage;
  final bool isLoading;
  final bool isLoadingMore;
  final String? errorMessage;
  final String search;
  final String? categoryId;
  final int? semester;

  bool get hasActiveFilters =>
      search.trim().isNotEmpty || categoryId != null || semester != null;

  ResourcesListState copyWith({
    List<ResourceModel>? items,
    int? page,
    bool? hasNextPage,
    bool? isLoading,
    bool? isLoadingMore,
    String? errorMessage,
    bool clearError = false,
    String? search,
    String? categoryId,
    bool clearCategory = false,
    int? semester,
    bool clearSemester = false,
  }) {
    return ResourcesListState(
      items: items ?? this.items,
      page: page ?? this.page,
      hasNextPage: hasNextPage ?? this.hasNextPage,
      isLoading: isLoading ?? this.isLoading,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      search: search ?? this.search,
      categoryId: clearCategory ? null : (categoryId ?? this.categoryId),
      semester: clearSemester ? null : (semester ?? this.semester),
    );
  }
}

final resourcesListControllerProvider =
    NotifierProvider<ResourcesListController, ResourcesListState>(
  ResourcesListController.new,
);

class ResourcesListController extends Notifier<ResourcesListState> {
  Timer? _searchDebounce;

  @override
  ResourcesListState build() {
    ref.onDispose(() => _searchDebounce?.cancel());
    Future.microtask(() => _fetchPage(1, reset: true));
    return const ResourcesListState();
  }

  void onSearchChanged(String query) {
    _searchDebounce?.cancel();
    state = state.copyWith(search: query);
    _searchDebounce = Timer(const Duration(milliseconds: 350), () {
      _fetchPage(1, reset: true);
    });
  }

  void selectCategory(String? categoryId) {
    if (state.categoryId == categoryId) return;
    state = state.copyWith(
      categoryId: categoryId,
      clearCategory: categoryId == null,
    );
    _fetchPage(1, reset: true);
  }

  void selectSemester(int? semester) {
    if (state.semester == semester) return;
    state = state.copyWith(
      semester: semester,
      clearSemester: semester == null,
    );
    _fetchPage(1, reset: true);
  }

  Future<void> refresh() => _fetchPage(1, reset: true);

  Future<void> loadMore() async {
    if (!state.hasNextPage || state.isLoadingMore || state.isLoading) return;
    await _fetchPage(state.page + 1, reset: false);
  }

  Future<void> _fetchPage(int page, {required bool reset}) async {
    state = state.copyWith(
      isLoading: reset,
      isLoadingMore: !reset,
      clearError: true,
    );

    try {
      final repo = ref.read(resourcesRepositoryProvider);
      final response = await repo.getResources(
        page: page,
        search: state.search,
        categoryId: state.categoryId,
        semester: state.semester,
      );

      final enriched = await _attachCategoryNames(response.data);

      state = state.copyWith(
        items: reset ? enriched : [...state.items, ...enriched],
        page: response.meta.page,
        hasNextPage: response.meta.hasNextPage,
        isLoading: false,
        isLoadingMore: false,
      );
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoading: false,
        isLoadingMore: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoading: false,
        isLoadingMore: false,
        errorMessage: 'Failed to load resources. Please try again.',
      );
    }
  }

  Future<List<ResourceModel>> _attachCategoryNames(
    List<ResourceModel> items,
  ) async {
    if (items.isEmpty || items.every((i) => i.categoryName != null)) {
      return items;
    }

    try {
      final categories = await ref.read(resourceCategoriesProvider.future);
      final map = {for (final c in categories) c.id: c.name};
      return items
          .map(
            (item) => item.categoryName != null
                ? item
                : item.copyWith(categoryName: map[item.categoryId]),
          )
          .toList();
    } catch (_) {
      return items;
    }
  }
}
