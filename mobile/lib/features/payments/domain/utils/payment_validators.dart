const int kMaxReceiptBytes = 5 * 1024 * 1024; // 5 MB

final RegExp _txRefPattern = RegExp(r'^[A-Za-z0-9\-_/]{4,64}$');

const Set<String> kAllowedReceiptExtensions = {
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
};

/// Validates an optional transaction reference.
/// Returns null if empty/valid, or an error string if invalid.
String? validateTransactionReference(String? raw) {
  final trimmed = raw?.trim() ?? '';
  if (trimmed.isEmpty) return null;
  if (!_txRefPattern.hasMatch(trimmed)) {
    return 'Transaction ID must be 4 to 64 characters (letters, digits, -, _, or /).';
  }
  return null;
}

bool isAllowedReceiptExtension(String filePath) {
  final dot = filePath.lastIndexOf('.');
  if (dot < 0) return false;
  final ext = filePath.substring(dot).toLowerCase();
  return kAllowedReceiptExtensions.contains(ext);
}
