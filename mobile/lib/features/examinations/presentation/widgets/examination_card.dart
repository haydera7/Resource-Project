import 'package:material_ui/material_ui.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/examinations/domain/utils/exam_year_formatter.dart';
import 'package:srms_student/shared/widgets/status_chip.dart';

class ExaminationCard extends StatelessWidget {
  const ExaminationCard({
    super.key,
    required this.exam,
    required this.onTap,
    this.showCourse = false,
    this.showYear = false,
  });

  final Examination exam;
  final VoidCallback onTap;
  final bool showCourse;
  final bool showYear;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final icon = exam.fileKind == 'IMAGE'
        ? Icons.image_outlined
        : Icons.description_outlined;

    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(icon, size: 28, color: theme.colorScheme.primary),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      exam.title,
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    if (showCourse &&
                        (exam.course.code.isNotEmpty ||
                            exam.course.name.isNotEmpty)) ...[
                      const SizedBox(height: 4),
                      Text(
                        '${exam.course.code} • ${exam.course.name}',
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ],
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 6,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        StatusChip(
                          label: exam.type.displayLabel,
                          tone: StatusTone.info,
                        ),
                        if (showYear)
                          StatusChip(
                            label: formatExamYear(exam.year),
                            tone: StatusTone.neutral,
                          ),
                        if (exam.semester != null)
                          Text(
                            'Sem ${exam.semester}',
                            style: theme.textTheme.labelSmall?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                          ),
                        if (exam.sizeBytes != null)
                          Text(
                            formatExamSize(exam.sizeBytes!),
                            style: theme.textTheme.labelSmall?.copyWith(
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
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

String formatExamSize(int bytes) {
  if (bytes < 1024) return '$bytes B';
  final kb = bytes / 1024;
  if (kb < 1024) return '${kb.toStringAsFixed(1)} KB';
  final mb = kb / 1024;
  return '${mb.toStringAsFixed(1)} MB';
}
