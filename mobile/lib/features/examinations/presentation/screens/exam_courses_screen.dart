import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/examinations/domain/utils/exam_year_formatter.dart';
import 'package:srms_student/features/examinations/presentation/controllers/examinations_controller.dart';
import 'package:srms_student/shared/widgets/empty_state_view.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';
import 'package:srms_student/shared/widgets/loading_skeleton.dart';

class ExamCoursesScreen extends ConsumerWidget {
  const ExamCoursesScreen({
    super.key,
    required this.year,
  });

  final int year;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final coursesAsync = ref.watch(examYearCoursesProvider(year));
    final formattedYear = formatExamYear(year);

    return Scaffold(
      appBar: AppBar(
        title: Text('Examinations · $formattedYear'),
      ),
      body: coursesAsync.when(
        loading: () => const LoadingSkeleton(),
        error: (err, _) {
          final msg = err is ApiException
              ? err.failure.displayMessage
              : 'Unable to load courses for $formattedYear.';
          return ErrorStateView(
            message: msg,
            onRetry: () => ref.invalidate(examYearCoursesProvider(year)),
          );
        },
        data: (courses) {
          if (courses.isEmpty) {
            return EmptyStateView(
              title: 'No courses for $formattedYear',
              message: 'No examination papers were found for this year.',
              icon: Icons.school_outlined,
            );
          }

          return RefreshIndicator(
            onRefresh: () async {
              ref.invalidate(examYearCoursesProvider(year));
              await ref.read(examYearCoursesProvider(year).future);
            },
            child: ListView.separated(
              padding: const EdgeInsets.all(16),
              physics: const AlwaysScrollableScrollPhysics(),
              itemCount: courses.length,
              separatorBuilder: (_, _) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final group = courses[index];
                final theme = Theme.of(context);
                return Card(
                  child: ListTile(
                    title: Text(
                      group.course.name,
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    subtitle: Text(
                      '${group.course.code} · ${group.count} ${group.count == 1 ? 'paper' : 'papers'}',
                    ),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => context.push(
                      '${AppRoutes.exams}/year/$year/course/${group.course.id}',
                      extra: {
                        'courseCode': group.course.code,
                        'courseName': group.course.name,
                      },
                    ),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }
}
