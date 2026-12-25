// ignore_for_file: deprecated_member_use, prefer_initializing_formals
import 'dart:async';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/storage/token_storage_service.dart';
import 'package:srms_student/features/notifications/data/repositories/notifications_repository_impl.dart';
import 'package:srms_student/features/notifications/domain/repositories/notifications_repository.dart';

abstract interface class FcmTokenClient {
  Future<String?> getToken();
  Future<void> deleteToken();
  Stream<String> get onTokenRefresh;
}

class FirebaseFcmTokenClient implements FcmTokenClient {
  @override
  Future<String?> getToken() async {
    if (Firebase.apps.isEmpty) return null;
    return FirebaseMessaging.instance.getToken();
  }

  @override
  Future<void> deleteToken() async {
    if (Firebase.apps.isEmpty) return;
    await FirebaseMessaging.instance.deleteToken();
  }

  @override
  Stream<String> get onTokenRefresh {
    if (Firebase.apps.isEmpty) return const Stream.empty();
    return FirebaseMessaging.instance.onTokenRefresh;
  }
}

final fcmTokenClientProvider = Provider<FcmTokenClient>(
  (_) => FirebaseFcmTokenClient(),
);

final deviceTokenServiceProvider = Provider<DeviceTokenService>((ref) {
  return DeviceTokenService(
    repository: ref.watch(notificationsRepositoryProvider),
    tokenStorage: ref.watch(tokenStorageServiceProvider),
    fcmClient: ref.watch(fcmTokenClientProvider),
  );
});

class DeviceTokenService {
  DeviceTokenService({
    required NotificationsRepository repository,
    required TokenStorageService tokenStorage,
    required FcmTokenClient fcmClient,
    DateTime Function()? now,
  })  : _repository = repository,
        _tokenStorage = tokenStorage,
        _fcmClient = fcmClient,
        _now = now ?? DateTime.now;

  static const Duration refreshMaxAge = Duration(hours: 24);

  final NotificationsRepository _repository;
  final TokenStorageService _tokenStorage;
  final FcmTokenClient _fcmClient;
  final DateTime Function() _now;
  StreamSubscription<String>? _refreshSub;

  void startListeningForRefresh({required bool Function() isAuthenticated}) {
    _refreshSub?.cancel();
    _refreshSub = _fcmClient.onTokenRefresh.listen((newToken) async {
      if (!isAuthenticated()) return;
      await _registerTokenValue(newToken);
    });
  }

  void dispose() {
    _refreshSub?.cancel();
    _refreshSub = null;
  }

  Future<void> registerCurrentToken({bool force = false}) async {
    try {
      if (!force) {
        final last = await _tokenStorage.getLastFcmRegisteredAt();
        if (last != null && _now().difference(last) < refreshMaxAge) {
          return;
        }
      }

      final token = await _fcmClient.getToken();
      if (token == null || token.trim().isEmpty) return;

      await _registerTokenValue(token.trim());
    } catch (e) {
      if (kDebugMode) {
        debugPrint('[DeviceTokenService] Skipping token registration: $e');
      }
    }
  }

  Future<void> refreshIfStale() async {
    await registerCurrentToken(force: false);
  }

  Future<void> _registerTokenValue(String token) async {
    try {
      await _repository.registerDevice(token: token, platform: 'ANDROID');
      await _tokenStorage.setLastFcmRegisteredAt(_now());
    } catch (e) {
      if (kDebugMode) {
        debugPrint('[DeviceTokenService] Device registration failed: $e');
      }
    }
  }

  /// Unregisters the current FCM token BEFORE clearing auth session.
  /// Never throws or blocks logout if the network call fails.
  Future<void> unregisterBeforeLogout() async {
    try {
      final token = await _fcmClient.getToken();
      if (token != null && token.trim().isNotEmpty) {
        await _repository.unregisterDevice(token: token.trim());
      }
    } catch (e) {
      if (kDebugMode) {
        debugPrint(
          '[DeviceTokenService] Failed to unregister device on logout (continuing): $e',
        );
      }
    }

    try {
      await _fcmClient.deleteToken();
    } catch (e) {
      if (kDebugMode) {
        debugPrint('[DeviceTokenService] Failed to delete local FCM token: $e');
      }
    }

    try {
      await _tokenStorage.clearLastFcmRegisteredAt();
    } catch (_) {
      // Ignore storage cleanup error on logout
    }
  }
}
