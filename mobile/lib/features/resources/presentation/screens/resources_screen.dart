import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/resources/domain/models/resource_model.dart';
import 'package:srms_student/features/resources/presentation/controllers/resources_list_controller.dart';
import 'package:srms_student/shared/widgets/paginated_list_view.dart';
import 'package:srms_student/shared/widgets/status_chip.dart';

class ResourcesScreen extends ConsumerStatefulWidget {
  const ResourcesScreen({super.key});

  @override
  ConsumerState<ResourcesScreen> createState() => _ResourcesScreenState();
}

class _ResourcesScreenState extends ConsumerState<ResourcesScreen> {
  final _searchController = TextEditingController();

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openSemesterSheet() {
    final currentSemester = ref.read(resourcesListControllerProvider).semester;
    showModalBottomSheet<void>(
      context: context,
      builder: (ctx) {
        return SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ListTile(
                title: const Text(
                  'Filter by Semester',
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
                trailing: currentSemester != null
                    ? TextButton(
                        onPressed: () {
                          ref
                              .read(resourcesListControllerProvider.notifier)
                              .selectSemester(null);
                          Navigator.pop(ctx);
                        },
                        child: const Text('Clear'),
                      )
                    : null,
              ),
              Flexible(
                child: ListView.builder(
                  shrinkWrap: true,
                  itemCount: 8,
                  itemBuilder: (_, index) {
                    final sem = index + 1;
                    return ListTile(
                      title: Text('Semester $sem'),
                      trailing: currentSemester == sem
                          ? const Icon(Icons.check)
                          : null,
                      onTap: () {
                        ref
                            .read(resourcesListControllerProvider.notifier)
                            .selectSemester(sem);
                        Navigator.pop(ctx);
                      },
                    );
                  },
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final listState = ref.watch(resourcesListControllerProvider);
    final categoriesAsync = ref.watch(resourceCategoriesProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Resources'),
        actions: [
          IconButton(
            onPressed: _openSemesterSheet,
            tooltip: 'Filter by semester',
            icon: Badge(
              isLabelVisible: listState.semester != null,
              label: Text('${listState.semester ?? ''}'),
              child: const Icon(Icons.filter_list),
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
            child: TextField(
              controller: _searchController,
              onChanged: (value) => ref
                  .read(resourcesListControllerProvider.notifier)
                  .onSearchChanged(value),
              decoration: InputDecoration(
                hintText: 'Search resources by title...',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: _searchController.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear),
                        onPressed: () {
                          _searchController.clear();
                          ref
                              .read(resourcesListControllerProvider.notifier)
                              .onSearchChanged('');
                        },
                      )
                    : null,
                isDense: true,
              ),
            ),
          ),
          SizedBox(
            height: 44,
            child: categoriesAsync.when(
              loading: () => const Center(
                child: Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: LinearProgressIndicator(),
                ),
              ),
              error: (_, _) => Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  children: [
                    const Text('Failed to load categories'),
                    TextButton(
                      onPressed: () =>
                          ref.invalidate(resourceCategoriesProvider),
                      child: const Text('Retry'),
                    ),
                  ],
                ),
              ),
              data: (categories) {
                return ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: categories.length + 1,
                  separatorBuilder: (_, _) => const SizedBox(width: 8),
                  itemBuilder: (_, index) {
                    if (index == 0) {
                      return ChoiceChip(
                        label: const Text('All'),
                        selected: listState.categoryId == null,
                        onSelected: (_) => ref
                            .read(resourcesListControllerProvider.notifier)
                            .selectCategory(null),
                      );
                    }
                    final cat = categories[index - 1];
                    return ChoiceChip(
                      label: Text(cat.name),
                      selected: listState.categoryId == cat.id,
                      onSelected: (_) => ref
                          .read(resourcesListControllerProvider.notifier)
                          .selectCategory(cat.id),
                    );
                  },
                );
              },
            ),
          ),
          const SizedBox(height: 4),
          Expanded(
            child: PaginatedListView<ResourceModel>(
              items: listState.items,
              hasNextPage: listState.hasNextPage,
              isLoading: listState.isLoading,
              isLoadingMore: listState.isLoadingMore,
              errorMessage: listState.errorMessage,
              onRetry: () =>
                  ref.read(resourcesListControllerProvider.notifier).refresh(),
              onRefresh: () =>
                  ref.read(resourcesListControllerProvider.notifier).refresh(),
              onLoadMore: () =>
                  ref.read(resourcesListControllerProvider.notifier).loadMore(),
              emptyTitle: listState.hasActiveFilters
                  ? 'No matching resources'
                  : 'No resources yet',
              emptyMessage: listState.hasActiveFilters
                  ? 'Try adjusting your search, category, or semester filter.'
                  : 'Published study materials for your department will appear here.',
              itemBuilder: (context, item, _) => _ResourceCard(
                resource: item,
                onTap: () => context.push('${AppRoutes.resources}/${item.id}'),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ResourceCard extends StatelessWidget {
  const _ResourceCard({
    required this.resource,
    required this.onTap,
  });

  final ResourceModel resource;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              CircleAvatar(
                backgroundColor: theme.colorScheme.primaryContainer,
                child: Icon(
                  _iconForKind(resource.fileKind),
                  color: theme.colorScheme.onPrimaryContainer,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      resource.title,
                      style: theme.textTheme.titleSmall?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 6),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        if (resource.categoryName != null)
                          StatusChip(
                            label: resource.categoryName!,
                            tone: StatusTone.info,
                          ),
                        if (resource.semester != null)
                          StatusChip(label: 'Sem ${resource.semester}'),
                        if (resource.sizeBytes != null)
                          StatusChip(
                            label: formatResourceSize(resource.sizeBytes!),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right),
            ],
          ),
        ),
      ),
    );
  }
}

IconData _iconForKind(String kind) {
  return switch (kind) {
    'PRESENTATION' => Icons.slideshow_outlined,
    'VIDEO' => Icons.play_circle_outline,
    'IMAGE' => Icons.image_outlined,
    _ => Icons.picture_as_pdf_outlined,
  };
}

String formatResourceSize(int bytes) {
  if (bytes < 1024) return '$bytes B';
  final kb = bytes / 1024;
  if (kb < 1024) return '${kb.toStringAsFixed(1)} KB';
  final mb = kb / 1024;
  if (mb < 1024) return '${mb.toStringAsFixed(1)} MB';
  return '${(mb / 1024).toStringAsFixed(2)} GB';
}
