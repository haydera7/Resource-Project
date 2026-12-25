import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/security/secure_screen_helper.dart';
import 'package:srms_student/features/resources/data/repositories/resources_repository_impl.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';

class ImageViewerScreen extends ConsumerStatefulWidget {
  const ImageViewerScreen({
    super.key,
    required this.resourceId,
    required this.title,
    this.initialAccess,
    this.requestAccess,
  });

  final String resourceId;
  final String title;
  final ResourceAccessModel? initialAccess;
  final Future<ResourceAccessModel> Function(String id)? requestAccess;

  @override
  ConsumerState<ImageViewerScreen> createState() => _ImageViewerScreenState();
}

class _ImageViewerScreenState extends ConsumerState<ImageViewerScreen> {
  ResourceAccessModel? _access;
  bool _isLoading = true;
  bool _retried = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    SecureScreenHelper.enable();
    _ensureAccess(widget.initialAccess);
  }

  @override
  void dispose() {
    SecureScreenHelper.disable();
    super.dispose();
  }

  Future<void> _ensureAccess([ResourceAccessModel? existing]) async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });
    try {
      final fetchAccess =
          widget.requestAccess ??
          ref.read(resourcesRepositoryProvider).requestAccess;
      final access = existing != null && !existing.isExpired
          ? existing
          : await fetchAccess(widget.resourceId);
      if (!mounted) return;
      setState(() {
        _access = access;
        _isLoading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _isLoading = false;
        _errorMessage = 'Unable to load image. Please try again.';
      });
    }
  }

  Future<void> _handleImageError() async {
    if (!_retried) {
      _retried = true;
      await _ensureAccess(null);
      return;
    }
    if (mounted) {
      setState(() {
        _errorMessage = 'Image link expired or failed to load.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.title, overflow: TextOverflow.ellipsis)),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _errorMessage != null || _access == null
              ? ErrorStateView(
                  message: _errorMessage ?? 'Image unavailable.',
                  onRetry: () {
                    _retried = false;
                    _ensureAccess(null);
                  },
                )
              : Center(
                  child: InteractiveViewer(
                    minScale: 0.5,
                    maxScale: 4.0,
                    child: Image.network(
                      _access!.url,
                      fit: BoxFit.contain,
                      loadingBuilder: (context, child, progress) {
                        if (progress == null) return child;
                        return const Center(
                          child: CircularProgressIndicator(),
                        );
                      },
                      errorBuilder: (_, _, _) {
                        Future.microtask(_handleImageError);
                        return const Center(
                          child: CircularProgressIndicator(),
                        );
                      },
                    ),
                  ),
                ),
    );
  }
}
