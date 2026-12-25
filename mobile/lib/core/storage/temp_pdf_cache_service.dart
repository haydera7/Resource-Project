import 'dart:io';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:path_provider/path_provider.dart';

final tempPdfCacheServiceProvider = Provider<TempPdfCacheService>((ref) {
  return TempPdfCacheService();
});

/// Stores protected PDFs only in the app-private temporary directory during
/// active viewing and deletes them on viewer close and logout.
class TempPdfCacheService {
  static const _dirName = 'srms_protected_pdfs';

  Future<Directory> _getCacheDir() async {
    final base = await getTemporaryDirectory();
    final dir = Directory('${base.path}/$_dirName');
    if (!await dir.exists()) {
      await dir.create(recursive: true);
    }
    return dir;
  }

  Future<String> createTempPdfPath(String resourceId) async {
    final dir = await _getCacheDir();
    final ts = DateTime.now().microsecondsSinceEpoch;
    return '${dir.path}/$resourceId-$ts.pdf';
  }

  Future<void> deleteFile(String? filePath) async {
    if (filePath == null || filePath.isEmpty) return;
    try {
      final file = File(filePath);
      if (await file.exists()) {
        await file.delete();
      }
    } catch (_) {
      // Best-effort cleanup
    }
  }

  Future<void> clearAll() async {
    try {
      final base = await getTemporaryDirectory();
      final dir = Directory('${base.path}/$_dirName');
      if (await dir.exists()) {
        await dir.delete(recursive: true);
      }
    } catch (_) {
      // Best-effort cleanup
    }
  }
}
