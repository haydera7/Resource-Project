import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:srms_student/core/storage/temp_pdf_cache_service.dart';

void main() {
  test('TempPdfCacheService deletes temporary PDF file on close', () async {
    final tempDir = await Directory.systemTemp.createTemp('srms_pdf_test_');
    addTearDown(() async {
      if (await tempDir.exists()) {
        await tempDir.delete(recursive: true);
      }
    });

    final file = File('${tempDir.path}/sample.pdf');
    await file.writeAsString('%PDF-1.7 test');
    expect(await file.exists(), isTrue);

    final cacheService = TempPdfCacheService();
    await cacheService.deleteFile(file.path);

    expect(await file.exists(), isFalse);
  });
}
