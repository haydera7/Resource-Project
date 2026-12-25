import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

final tokenStorageServiceProvider = Provider<TokenStorageService>((ref) {
  return TokenStorageService();
});

class TokenStorageService {
  TokenStorageService({FlutterSecureStorage? storage})
      : _storage = storage ?? const FlutterSecureStorage();

  static const _accessTokenKey = 'srms_access_token';
  static const _refreshTokenKey = 'srms_refresh_token';
  static const _fcmLastRegisteredKey = 'srms_fcm_last_registered_at';
  static const _notifPermissionPromptedKey = 'srms_notif_permission_prompted';

  final FlutterSecureStorage _storage;

  Future<void> saveTokens({
    required String accessToken,
    String? refreshToken,
  }) async {
    await _storage.write(key: _accessTokenKey, value: accessToken);
    if (refreshToken != null) {
      await _storage.write(key: _refreshTokenKey, value: refreshToken);
    }
  }

  Future<String?> getAccessToken() {
    return _storage.read(key: _accessTokenKey);
  }

  Future<String?> getRefreshToken() {
    return _storage.read(key: _refreshTokenKey);
  }

  Future<bool> hasTokens() async {
    final token = await getAccessToken();
    return token != null && token.isNotEmpty;
  }

  Future<void> clearTokens() async {
    await Future.wait([
      _storage.delete(key: _accessTokenKey),
      _storage.delete(key: _refreshTokenKey),
    ]);
  }

  Future<DateTime?> getLastFcmRegisteredAt() async {
    final raw = await _storage.read(key: _fcmLastRegisteredKey);
    if (raw == null || raw.isEmpty) return null;
    return DateTime.tryParse(raw);
  }

  Future<void> setLastFcmRegisteredAt(DateTime timestamp) {
    return _storage.write(
      key: _fcmLastRegisteredKey,
      value: timestamp.toIso8601String(),
    );
  }

  Future<void> clearLastFcmRegisteredAt() {
    return _storage.delete(key: _fcmLastRegisteredKey);
  }

  Future<bool> hasPromptedNotificationPermission() async {
    final raw = await _storage.read(key: _notifPermissionPromptedKey);
    return raw == 'true';
  }

  Future<void> markNotificationPermissionPrompted() {
    return _storage.write(key: _notifPermissionPromptedKey, value: 'true');
  }
}
