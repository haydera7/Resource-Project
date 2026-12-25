import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/examinations/data/repositories/examinations_repository_impl.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';

final examYearsProvider = FutureProvider<List<ExamYear>>((ref) {
  return ref.watch(examinationsRepositoryProvider).getYears();
});

final examYearCoursesProvider =
    FutureProvider.family<List<ExamCourseGroup>, int>((ref, year) {
  return ref.watch(examinationsRepositoryProvider).getCoursesByYear(year);
});

final examinationDetailProvider =
    FutureProvider.family<Examination, String>((ref, id) {
  return ref.watch(examinationsRepositoryProvider).getExaminationById(id);
});

class ExaminationsListState {
  const ExaminationsListState({
    this.items = const [],
    this.page = 1,
    this.hasNextPage = false,
    this.isLoading = false,
    this.isLoadingMore = false,
    this.errorMessage,
    this.search = '',
    this.year,
    this.type,
  });

  final List<Examination> items;
  final int page;
  final bool hasNextPage;
  final bool isLoading;
  final bool isLoadingMore;
  final String? errorMessage;
  final String search;
  final int? year;
  final ExamType? type;

  bool get isSearchActive =>
      search.trim().isNotEmpty || year != null || type != null;

  ExaminationsListState copyWith({
    List<Examination>? items,
    int? page,
    bool? hasNextPage,
    bool? isLoading,
    bool? isLoadingMore,
    String? errorMessage,
    bool clearError = false,
    String? search,
    int? year,
    bool clearYear = false,
    ExamType? type,
    bool clearType = false,
  }) {
    return ExaminationsListState(
      items: items ?? this.items,
      page: page ?? this.page,
      hasNextPage: hasNextPage ?? this.hasNextPage,
      isLoading: isLoading ?? this.isLoading,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
      search: search ?? this.search,
      year: clearYear ? null : (year ?? this.year),
      type: clearType ? null : (type ?? this.type),
    );
  }
}

final examSearchControllerProvider =
    NotifierProvider<ExamSearchController, ExaminationsListState>(
  ExamSearchController.new,
);

class ExamSearchController extends Notifier<ExaminationsListState> {
  Timer? _debounce;

  @override
  ExaminationsListState build() {
    ref.onDispose(() => _debounce?.cancel());
    return const ExaminationsListState();
  }

  void setSearch(String value) {
    _debounce?.cancel();
    state = state.copyWith(search: value);
    if (!state.isSearchActive) {
      state = const ExaminationsListState();
      return;
    }
    _debounce = Timer(const Duration(milliseconds: 350), () {
      loadFirstPage();
    });
  }

  void setFilters({int? year, ExamType? type}) {
    state = state.copyWith(
      year: year,
      clearYear: year == null,
      type: type,
      clearType: type == null,
    );
    if (!state.isSearchActive) {
      state = const ExaminationsListState();
      return;
    }
    loadFirstPage();
  }

  void clearAll() {
    _debounce?.cancel();
    state = const ExaminationsListState();
  }

  Future<void> loadFirstPage() async {
    if (!state.isSearchActive) return;
    state = state.copyWith(isLoading: true, clearError: true, page: 1);
    try {
      final res = await ref.read(examinationsRepositoryProvider).getExaminations(
            page: 1,
            search: state.search,
            year: state.year,
            type: state.type,
          );
      state = state.copyWith(
        items: res.data,
        page: res.meta.page,
        hasNextPage: res.meta.hasNextPage,
        isLoading: false,
      );
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: 'Unable to load examinations. Please try again.',
      );
    }
  }

  Future<void> loadNextPage() async {
    if (!state.hasNextPage || state.isLoadingMore || state.isLoading) return;
    state = state.copyWith(isLoadingMore: true, clearError: true);
    final nextPage = state.page + 1;
    try {
      final res = await ref.read(examinationsRepositoryProvider).getExaminations(
            page: nextPage,
            search: state.search,
            year: state.year,
            type: state.type,
          );
      state = state.copyWith(
        items: [...state.items, ...res.data],
        page: res.meta.page,
        hasNextPage: res.meta.hasNextPage,
        isLoadingMore: false,
      );
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoadingMore: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoadingMore: false,
        errorMessage: 'Failed to load more papers. Tap Retry.',
      );
    }
  }
}

typedef ExamPapersKey = ({int year, String courseId});

final examPapersControllerProvider = NotifierProvider.family<
    ExamPapersController, ExaminationsListState, ExamPapersKey>(
  ExamPapersController.new,
);

class ExamPapersController extends Notifier<ExaminationsListState> {
  ExamPapersController(this.arg);
  final ExamPapersKey arg;

  @override
  ExaminationsListState build() {
    Future.microtask(loadFirstPage);
    return ExaminationsListState(year: arg.year, isLoading: true);
  }

  void selectType(ExamType? type) {
    if (state.type == type) return;
    state = state.copyWith(type: type, clearType: type == null);
    loadFirstPage();
  }

  Future<void> loadFirstPage() async {
    state = state.copyWith(isLoading: true, clearError: true, page: 1);
    try {
      final res = await ref.read(examinationsRepositoryProvider).getExaminations(
            page: 1,
            year: arg.year,
            courseId: arg.courseId,
            type: state.type,
          );
      state = state.copyWith(
        items: res.data,
        page: res.meta.page,
        hasNextPage: res.meta.hasNextPage,
        isLoading: false,
      );
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoading: false,
        errorMessage: 'Unable to load examination papers. Please try again.',
      );
    }
  }

  Future<void> loadNextPage() async {
    if (!state.hasNextPage || state.isLoadingMore || state.isLoading) return;
    state = state.copyWith(isLoadingMore: true, clearError: true);
    final nextPage = state.page + 1;
    try {
      final res = await ref.read(examinationsRepositoryProvider).getExaminations(
            page: nextPage,
            year: arg.year,
            courseId: arg.courseId,
            type: state.type,
          );
      state = state.copyWith(
        items: [...state.items, ...res.data],
        page: res.meta.page,
        hasNextPage: res.meta.hasNextPage,
        isLoadingMore: false,
      );
    } on ApiException catch (e) {
      state = state.copyWith(
        isLoadingMore: false,
        errorMessage: e.failure.displayMessage,
      );
    } catch (_) {
      state = state.copyWith(
        isLoadingMore: false,
        errorMessage: 'Failed to load more papers. Tap Retry.',
      );
    }
  }
}
