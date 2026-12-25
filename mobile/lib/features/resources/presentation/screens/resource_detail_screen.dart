import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';
import 'package:srms_student/features/resources/data/repositories/resources_repository_impl.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_model.dart';
import 'package:srms_student/features/resources/presentation/controllers/resources_list_controller.dart';
import 'package:srms_student/features/resources/presentation/screens/resources_screen.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';
import 'package:srms_student/shared/widgets/plan_denial_dialog.dart';
import 'package:srms_student/shared/widgets/status_chip.dart';

class ResourceDetailScreen extends ConsumerStatefulWidget {
  const ResourceDetailScreen({
    super.key,
    required this.resourceId,
  });

  final String resourceId;

  @override
  ConsumerState<ResourceDetailScreen> createState() =>
      _ResourceDetailScreenState();
}

class _ResourceDetailScreenState extends ConsumerState<ResourceDetailScreen> {
  bool _isOpening = false;

  Future<void> _openResource(ResourceModel resource) async {
    setState(() => _isOpening = true);
    try {
      final access = await ref
          .read(resourcesRepositoryProvider)
          .requestAccess(resource.id);

      ref.read(subscriptionControllerProvider.notifier).markStale();
      if (!mounted) return;
      _navigateToViewer(resource, access);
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
          content: Text('Unable to open resource right now. Please try again.'),
        ),
      );
    } finally {
      if (mounted) setState(() => _isOpening = false);
    }
  }

  void _navigateToViewer(ResourceModel resource, ResourceAccessModel access) {
    final mime = access.mimeType.toLowerCase();
    final extra = {
      'title': resource.title,
      'kind': access.kind,
      'access': access,
    };

    if (mime == 'application/pdf') {
      context.push('${AppRoutes.resources}/${resource.id}/view/pdf', extra: extra);
    } else if (mime.startsWith('image/')) {
      context.push(
        '${AppRoutes.resources}/${resource.id}/view/image',
        extra: extra,
      );
    } else if (mime.startsWith('video/')) {
      context.push(
        '${AppRoutes.resources}/${resource.id}/view/video',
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
    final detailAsync = ref.watch(resourceDetailProvider(widget.resourceId));

    return Scaffold(
      appBar: AppBar(title: const Text('Resource Details')),
      body: detailAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) {
          final msg = err is ApiException
              ? err.failure.displayMessage
              : 'This resource is unavailable or has been removed.';
          return ErrorStateView(
            message: msg,
            onRetry: () =>
                ref.invalidate(resourceDetailProvider(widget.resourceId)),
          );
        },
        data: (resource) {
          final theme = Theme.of(context);
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(
                resource.title,
                style: theme.textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  if (resource.categoryName != null)
                    StatusChip(
                      label: resource.categoryName!,
                      tone: StatusTone.info,
                    ),
                  StatusChip(label: resource.fileKind),
                  if (resource.semester != null)
                    StatusChip(label: 'Semester ${resource.semester}'),
                  if (resource.sizeBytes != null)
                    StatusChip(label: formatResourceSize(resource.sizeBytes!)),
                ],
              ),
              const SizedBox(height: 16),
              if (resource.description != null &&
                  resource.description!.isNotEmpty) ...[
                Text(
                  resource.description!,
                  style: theme.textTheme.bodyMedium,
                ),
                const SizedBox(height: 16),
              ],
              if (resource.publishedAt != null)
                Text(
                  'Published: ${resource.publishedAt!.toLocal().toString().split('.').first}',
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: _isOpening ? null : () => _openResource(resource),
                icon: _isOpening
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.open_in_new),
                label: Text(_isOpening ? 'Opening...' : 'Open'),
              ),
            ],
          );
        },
      ),
    );
  }
}
