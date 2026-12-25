import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/examinations/domain/utils/exam_year_formatter.dart';
import 'package:srms_student/features/examinations/presentation/controllers/examinations_controller.dart';
import 'package:srms_student/features/examinations/presentation/widgets/examination_card.dart';
import 'package:srms_student/shared/widgets/paginated_list_view.dart';

class ExamPapersScreen extends ConsumerWidget {
  const ExamPapersScreen({
    super.key,
    required this.year,
    required this.courseId,
    this.courseCode,
    this.courseName,
  });

  final int year;
  final String courseId;
  final String? courseCode;
  final String? courseName;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final key = (year: year, courseId: courseId);
    final state = ref.watch(examPapersControllerProvider(key));
    final controller = ref.read(examPapersControllerProvider(key).notifier);

    final titleText = courseCode != null && courseCode!.isNotEmpty
        ? '$courseCode · ${formatExamYear(year)}'
        : (courseName?.isNotEmpty == true
            ? '$courseName · ${formatExamYear(year)}'
            : 'Papers · ${formatExamYear(year)}');

    return Scaffold(
      appBar: AppBar(title: Text(titleText)),
      body: Column(
        children: [
          SizedBox(
            height: 52,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              children: [
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: const Text('All'),
                    selected: state.type == null,
                    onSelected: (_) => controller.selectType(null),
                  ),
                ),
                ...ExamType.values.map(
                  (t) => Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(t.displayLabel),
                      selected: state.type == t,
                      onSelected: (_) => controller.selectType(t),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: PaginatedListView<Examination>(
              items: state.items,
              hasNextPage: state.hasNextPage,
              isLoading: state.isLoading,
              isLoadingMore: state.isLoadingMore,
              errorMessage: state.errorMessage,
              onRetry: () => state.items.isEmpty
                  ? controller.loadFirstPage()
                  : controller.loadNextPage(),
              onLoadMore: controller.loadNextPage,
              onRefresh: controller.loadFirstPage,
              emptyTitle: 'No papers found',
              emptyMessage: state.type != null
                  ? 'No ${state.type!.displayLabel} papers for this course.'
                  : 'No examination papers found for this course.',
              itemBuilder: (context, exam, _) => ExaminationCard(
                exam: exam,
                onTap: () =>
                    context.push('${AppRoutes.exams}/paper/${exam.id}'),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
