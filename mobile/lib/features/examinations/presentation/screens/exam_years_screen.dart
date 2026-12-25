import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/examinations/domain/utils/exam_year_formatter.dart';
import 'package:srms_student/features/examinations/presentation/controllers/examinations_controller.dart';
import 'package:srms_student/features/examinations/presentation/widgets/examination_card.dart';
import 'package:srms_student/shared/widgets/empty_state_view.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';
import 'package:srms_student/shared/widgets/loading_skeleton.dart';
import 'package:srms_student/shared/widgets/paginated_list_view.dart';

class ExamYearsScreen extends ConsumerStatefulWidget {
  const ExamYearsScreen({super.key});

  @override
  ConsumerState<ExamYearsScreen> createState() => _ExamYearsScreenState();
}

class _ExamYearsScreenState extends ConsumerState<ExamYearsScreen> {
  final _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    final currentSearch = ref.read(examSearchControllerProvider).search;
    if (currentSearch.isNotEmpty) {
      _searchController.text = currentSearch;
    }
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openFilterSheet(List<ExamYear> years) {
    final current = ref.read(examSearchControllerProvider);
    int? selectedYear = current.year;
    ExamType? selectedType = current.type;

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return SafeArea(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Filter Examinations',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        TextButton(
                          onPressed: () {
                            ref
                                .read(examSearchControllerProvider.notifier)
                                .setFilters(year: null, type: null);
                            Navigator.pop(ctx);
                          },
                          child: const Text('Reset'),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Year',
                      style: TextStyle(fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        ChoiceChip(
                          label: const Text('All Years'),
                          selected: selectedYear == null,
                          onSelected: (_) =>
                              setModalState(() => selectedYear = null),
                        ),
                        ...years.map(
                          (y) => ChoiceChip(
                            label: Text(formatExamYear(y.year)),
                            selected: selectedYear == y.year,
                            onSelected: (_) =>
                                setModalState(() => selectedYear = y.year),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Exam Type',
                      style: TextStyle(fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        ChoiceChip(
                          label: const Text('All Types'),
                          selected: selectedType == null,
                          onSelected: (_) =>
                              setModalState(() => selectedType = null),
                        ),
                        ...ExamType.values.map(
                          (t) => ChoiceChip(
                            label: Text(t.displayLabel),
                            selected: selectedType == t,
                            onSelected: (_) =>
                                setModalState(() => selectedType = t),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton(
                        onPressed: () {
                          ref
                              .read(examSearchControllerProvider.notifier)
                              .setFilters(
                                year: selectedYear,
                                type: selectedType,
                              );
                          Navigator.pop(ctx);
                        },
                        child: const Text('Apply Filters'),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final yearsAsync = ref.watch(examYearsProvider);
    final searchState = ref.watch(examSearchControllerProvider);
    final availableYears = yearsAsync.value ?? const <ExamYear>[];

    return Scaffold(
      appBar: AppBar(
        title: const Text('Examinations'),
        actions: [
          IconButton(
            tooltip: 'Filter by year or type',
            onPressed: () => _openFilterSheet(availableYears),
            icon: Badge(
              isLabelVisible:
                  searchState.year != null || searchState.type != null,
              child: const Icon(Icons.filter_list),
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
            child: TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Search by course code, name, or title...',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: searchState.isSearchActive
                    ? IconButton(
                        tooltip: 'Clear search and filters',
                        icon: const Icon(Icons.clear),
                        onPressed: () {
                          _searchController.clear();
                          ref
                              .read(examSearchControllerProvider.notifier)
                              .clearAll();
                        },
                      )
                    : null,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
                isDense: true,
              ),
              onChanged: (val) => ref
                  .read(examSearchControllerProvider.notifier)
                  .setSearch(val),
            ),
          ),
          Expanded(
            child: searchState.isSearchActive
                ? _buildSearchResults(searchState)
                : _buildYearsView(yearsAsync),
          ),
        ],
      ),
    );
  }

  Widget _buildSearchResults(ExaminationsListState searchState) {
    return PaginatedListView<Examination>(
      items: searchState.items,
      hasNextPage: searchState.hasNextPage,
      isLoading: searchState.isLoading,
      isLoadingMore: searchState.isLoadingMore,
      errorMessage: searchState.errorMessage,
      onRetry: () => searchState.items.isEmpty
          ? ref.read(examSearchControllerProvider.notifier).loadFirstPage()
          : ref.read(examSearchControllerProvider.notifier).loadNextPage(),
      onLoadMore: () =>
          ref.read(examSearchControllerProvider.notifier).loadNextPage(),
      onRefresh: () =>
          ref.read(examSearchControllerProvider.notifier).loadFirstPage(),
      emptyTitle: 'No matching papers',
      emptyMessage: 'Try a different course code, title, or filter.',
      itemBuilder: (context, exam, _) => ExaminationCard(
        exam: exam,
        showCourse: true,
        showYear: true,
        onTap: () => context.push('${AppRoutes.exams}/paper/${exam.id}'),
      ),
    );
  }

  Widget _buildYearsView(AsyncValue<List<ExamYear>> yearsAsync) {
    return yearsAsync.when(
      loading: () => const LoadingSkeleton(),
      error: (err, _) {
        final msg = err is ApiException
            ? err.failure.displayMessage
            : 'Unable to load examination years.';
        return ErrorStateView(
          message: msg,
          onRetry: () => ref.invalidate(examYearsProvider),
        );
      },
      data: (years) {
        if (years.isEmpty) {
          return const EmptyStateView(
            title: 'No examinations yet',
            message:
                'Your department does not have any available past examinations yet.',
            icon: Icons.assignment_outlined,
          );
        }

        return RefreshIndicator(
          onRefresh: () async {
            ref.invalidate(examYearsProvider);
            await ref.read(examYearsProvider.future);
          },
          child: GridView.builder(
            padding: const EdgeInsets.all(16),
            physics: const AlwaysScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 1.4,
            ),
            itemCount: years.length,
            itemBuilder: (context, index) {
              final item = years[index];
              final theme = Theme.of(context);
              return Card(
                child: InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: () =>
                      context.push('${AppRoutes.exams}/year/${item.year}'),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          formatExamYear(item.year),
                          style: theme.textTheme.headlineSmall?.copyWith(
                            fontWeight: FontWeight.bold,
                            color: theme.colorScheme.primary,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '${item.count} ${item.count == 1 ? 'paper' : 'papers'}',
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        );
      },
    );
  }
}
