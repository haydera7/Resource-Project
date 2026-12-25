import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/examinations/data/repositories/examinations_repository_impl.dart';
import 'package:srms_student/features/examinations/domain/models/examination_models.dart';
import 'package:srms_student/features/examinations/domain/utils/exam_year_formatter.dart';
import 'package:srms_student/features/examinations/presentation/controllers/examinations_controller.dart';
import 'package:srms_student/features/examinations/presentation/widgets/examination_card.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';
import 'package:srms_student/shared/widgets/plan_denial_dialog.dart';
import 'package:srms_student/shared/widgets/status_chip.dart';

class ExaminationDetailScreen extends ConsumerStatefulWidget {
  const ExaminationDetailScreen({
    super.key,
    required this.examinationId,
  });

  final String examinationId;

  @override
  ConsumerState<ExaminationDetailScreen> createState() =>
      _ExaminationDetailScreenState();
}

class _ExaminationDetailScreenState
    extends ConsumerState<ExaminationDetailScreen> {
  bool _isOpening = false;

  Future<void> _openExamination(Examination exam) async {
    setState(() => _isOpening = true);
    try {
      final access = await ref
          .read(examinationsRepositoryProvider)
          .requestAccess(exam.id);

      ref.read(subscriptionControllerProvider.notifier).markStale();
      if (!mounted) return;
      _navigateToViewer(exam, access);
    } on ApiException catch (e) {
      if (!mounted) return;
      final failure = e.failure;
      if (failure is ServerFailure &&
          (failure.errorCode == 'PLAN_NOT_ALLOWED' ||
              failure.errorCode == 'PLAN_LIMIT_REACHED')) {
        await showPlanDenialDialog(context, failure);
        return;
      }
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(failure.displayMessage)),
      );
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Unable to open examination right now. Please try again.'),
        ),
      );
    } finally {
      if (mounted) setState(() => _isOpening = false);
    }
  }

  void _navigateToViewer(Examination exam, ResourceAccessModel access) {
    final mime = access.mimeType.toLowerCase();
    final extra = {
      'title': exam.title,
      'kind': access.kind,
      'access': access,
    };

    if (mime == 'application/pdf') {
      context.push('${AppRoutes.exams}/paper/${exam.id}/view/pdf', extra: extra);
    } else if (mime.startsWith('image/')) {
      context.push(
        '${AppRoutes.exams}/paper/${exam.id}/view/image',
        extra: extra,
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Unsupported format: ${access.mimeType}')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final detailAsync = ref.watch(examinationDetailProvider(widget.examinationId));

    return Scaffold(
      appBar: AppBar(title: const Text('Examination Details')),
      body: detailAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) {
          final msg = err is ApiException
              ? err.failure.displayMessage
              : 'This examination paper is unavailable or has been removed.';
          return ErrorStateView(
            message: msg,
            onRetry: () =>
                ref.invalidate(examinationDetailProvider(widget.examinationId)),
          );
        },
        data: (exam) {
          final theme = Theme.of(context);
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(
                exam.title,
                style: theme.textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  StatusChip(
                    label: exam.type.displayLabel,
                    tone: StatusTone.info,
                  ),
                  StatusChip(
                    label: formatExamYear(exam.year),
                    tone: StatusTone.neutral,
                  ),
                  if (exam.semester != null)
                    StatusChip(
                      label: 'Semester ${exam.semester}',
                      tone: StatusTone.neutral,
                    ),
                ],
              ),
              const SizedBox(height: 16),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    children: [
                      _MetaRow(
                        label: 'Course',
                        value: exam.course.code.isNotEmpty
                            ? '${exam.course.code} — ${exam.course.name}'
                            : exam.course.name,
                      ),
                      const Divider(height: 20),
                      _MetaRow(label: 'Year', value: formatExamYear(exam.year)),
                      const Divider(height: 20),
                      _MetaRow(label: 'Type', value: exam.type.displayLabel),
                      if (exam.semester != null) ...[
                        const Divider(height: 20),
                        _MetaRow(
                          label: 'Semester',
                          value: 'Semester ${exam.semester}',
                        ),
                      ],
                      if (exam.sizeBytes != null) ...[
                        const Divider(height: 20),
                        _MetaRow(
                          label: 'File Size',
                          value: formatExamSize(exam.sizeBytes!),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: _isOpening ? null : () => _openExamination(exam),
                icon: _isOpening
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.visibility_outlined),
                label: Text(_isOpening ? 'Opening...' : 'Open'),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _MetaRow extends StatelessWidget {
  const _MetaRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: theme.textTheme.bodyMedium?.copyWith(
            color: theme.colorScheme.onSurfaceVariant,
          ),
        ),
        const SizedBox(width: 16),
        Flexible(
          child: Text(
            value,
            textAlign: TextAlign.end,
            style: theme.textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
      ],
    );
  }
}
