import 'dart:io';

import 'package:flutter_image_compress/flutter_image_compress.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';
import 'package:srms_student/features/payments/domain/utils/payment_validators.dart';

final receiptImageServiceProvider = Provider<ReceiptImageService>(
  (_) => ReceiptImageService(),
);

class ReceiptImageException implements Exception {
  const ReceiptImageException(this.message);
  final String message;
}

class ReceiptImageService {
  ReceiptImageService({ImagePicker? picker}) : _picker = picker ?? ImagePicker();

  final ImagePicker _picker;

  Future<File?> pickAndCompress(ImageSource source) async {
    final picked = await _picker.pickImage(source: source);
    if (picked == null) return null;

    if (!isAllowedReceiptExtension(picked.path)) {
      throw const ReceiptImageException(
        'Unsupported image format. Please choose a JPG, PNG, or WEBP image.',
      );
    }

    final tempDir = await getTemporaryDirectory();
    final lower = picked.path.toLowerCase();
    final isPng = lower.endsWith('.png');
    final isWebp = lower.endsWith('.webp');
    final format = isPng
        ? CompressFormat.png
        : isWebp
            ? CompressFormat.webp
            : CompressFormat.jpeg;
    final ext = isPng
        ? 'png'
        : isWebp
            ? 'webp'
            : 'jpg';

    for (final quality in const [85, 70, 55]) {
      final targetPath =
          '${tempDir.path}/srms_receipt_${DateTime.now().microsecondsSinceEpoch}.$ext';

      final compressed = await FlutterImageCompress.compressAndGetFile(
        picked.path,
        targetPath,
        minWidth: 2000,
        minHeight: 2000,
        quality: quality,
        format: format,
      );

      if (compressed == null) {
        throw const ReceiptImageException(
          'Unable to process this image. Please try another photo.',
        );
      }

      final file = File(compressed.path);
      final size = await file.length();
      if (size <= kMaxReceiptBytes) {
        return file;
      }
      await deleteTempFile(file.path);
    }

    throw const ReceiptImageException(
      'Image is still larger than 5 MB after compression. Please choose a smaller image.',
    );
  }

  Future<void> deleteTempFile(String? path) async {
    if (path == null || path.isEmpty) return;
    try {
      final file = File(path);
      if (await file.exists()) {
        await file.delete();
      }
    } catch (_) {
      // Ignore cleanup errors
    }
  }
}
