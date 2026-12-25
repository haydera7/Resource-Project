import 'package:dio/dio.dart';
import 'package:flutter/services.dart';
import 'package:flutter_pdfview/flutter_pdfview.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/security/secure_screen_helper.dart';
import 'package:srms_student/core/storage/temp_pdf_cache_service.dart';
import 'package:srms_student/features/resources/data/repositories/resources_repository_impl.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';

class PdfViewerScreen extends ConsumerStatefulWidget {
  const PdfViewerScreen({
    super.key,
    required this.resourceId,
    required this.title,
    required this.kind,
    this.initialAccess,
    this.requestAccess,
  });

  final String resourceId;
  final String title;
  final String kind;
  final ResourceAccessModel? initialAccess;
  final Future<ResourceAccessModel> Function(String id)? requestAccess;

  @override
  ConsumerState<PdfViewerScreen> createState() => _PdfViewerScreenState();
}

class _PdfViewerScreenState extends ConsumerState<PdfViewerScreen> {
  String? _tempFilePath;
  bool _isLoading = true;
  String? _errorMessage;
  int _currentPage = 1;
  int _totalPages = 0;

  @override
  void initState() {
    super.initState();
    SecureScreenHelper.enable();
    if (widget.kind == 'PRESENTATION') {
      SystemChrome.setPreferredOrientations([
        DeviceOrientation.portraitUp,
        DeviceOrientation.landscapeLeft,
        DeviceOrientation.landscapeRight,
      ]);
    }
    _loadPdf(initialAccess: widget.initialAccess);
  }

  @override
  void dispose() {
    final pathToDelete = _tempFilePath;
    if (pathToDelete != null) {
      ref.read(tempPdfCacheServiceProvider).deleteFile(pathToDelete);
    }
    SecureScreenHelper.disable();
    SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
    super.dispose();
  }

  Future<void> _loadPdf({ResourceAccessModel? initialAccess}) async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    final cache = ref.read(tempPdfCacheServiceProvider);
    final oldPath = _tempFilePath;
    if (oldPath != null) {
      await cache.deleteFile(oldPath);
      _tempFilePath = null;
    }

    try {
      final path = await cache.createTempPdfPath(widget.resourceId);
      final fetchAccess =
          widget.requestAccess ??
          ref.read(resourcesRepositoryProvider).requestAccess;
      final fileDio = Dio();

      var access = initialAccess;
      if (access == null || access.isExpired) {
        access = await fetchAccess(widget.resourceId);
      }

      try {
        await fileDio.download(access.url, path);
      } on DioException catch (e) {
        final status = e.response?.statusCode;
        if (status == 401 || status == 403) {
          final refreshed = await fetchAccess(widget.resourceId);
          await fileDio.download(refreshed.url, path);
        } else {
          rethrow;
        }
      }

      if (!mounted) {
        await cache.deleteFile(path);
        return;
      }

      setState(() {
        _tempFilePath = path;
        _isLoading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _isLoading = false;
        _errorMessage =
            'Unable to load document. Check your connection and try again.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.title, overflow: TextOverflow.ellipsis),
        actions: [
          if (_totalPages > 0)
            Center(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Text(
                  '$_currentPage / $_totalPages',
                  style: Theme.of(context).textTheme.labelLarge,
                ),
              ),
            ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _errorMessage != null
              ? ErrorStateView(
                  message: _errorMessage!,
                  onRetry: () => _loadPdf(),
                )
              : PDFView(
                  filePath: _tempFilePath!,
                  enableSwipe: true,
                  swipeHorizontal: false,
                  autoSpacing: true,
                  pageFling: true,
                  onRender: (pages) {
                    if (!mounted) return;
                    setState(() {
                      _totalPages = pages ?? 0;
                    });
                  },
                  onPageChanged: (page, total) {
                    if (!mounted) return;
                    setState(() {
                      _currentPage = (page ?? 0) + 1;
                      _totalPages = total ?? _totalPages;
                    });
                  },
                  onError: (error) {
                    if (!mounted) return;
                    setState(() {
                      _errorMessage = 'Failed to render PDF document.';
                    });
                  },
                ),
    );
  }
}
