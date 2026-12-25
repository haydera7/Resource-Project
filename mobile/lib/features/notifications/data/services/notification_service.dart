import 'dart:async';
import 'dart:convert';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/auth/domain/models/auth_state.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';
import 'package:srms_student/features/notifications/data/services/device_token_service.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';
import 'package:srms_student/features/notifications/domain/utils/notification_deep_link.dart';
import 'package:srms_student/features/notifications/presentation/controllers/notifications_controller.dart';
import 'package:srms_student/features/payments/presentation/controllers/payments_controller.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';

const String kPaymentUpdatesChannelId = 'srms_payment_updates';
const String kPaymentUpdatesChannelName = 'Payment updates';

@pragma('vm:entry-point')
Future<void> firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  try {
    if (Firebase.apps.isEmpty) {
      await Firebase.initializeApp();
    }
  } catch (e) {
    if (kDebugMode) {
      debugPrint('[FCM Background] Firebase not configured: $e');
    }
  }
}

final notificationServiceProvider = Provider<NotificationService>((ref) {
  final service = NotificationService(ref);
  ref.onDispose(service.dispose);
  return service;
});

class NotificationService {
  NotificationService(this._ref);

  final Ref _ref;
  final FlutterLocalNotificationsPlugin _localNotifications =
      FlutterLocalNotificationsPlugin();
  StreamSubscription<RemoteMessage>? _foregroundSub;
  StreamSubscription<RemoteMessage>? _openedAppSub;
  bool _initialized = false;
  bool _firebaseAvailable = false;

  bool get isFirebaseAvailable => _firebaseAvailable;

  Future<void> initialize() async {
    if (_initialized) return;
    _initialized = true;

    try {
      await _initLocalNotifications();
    } catch (e) {
      if (kDebugMode) {
        debugPrint('[NotificationService] Local notifications unavailable: $e');
      }
    }

    try {
      if (Firebase.apps.isEmpty) {
        await Firebase.initializeApp();
      }
      _firebaseAvailable = true;
    } catch (e) {
      _firebaseAvailable = false;
      debugPrint(
        '[NotificationService] Firebase is not configured for this flavor; push notifications disabled: $e',
      );
      return;
    }

    FirebaseMessaging.onBackgroundMessage(firebaseMessagingBackgroundHandler);

    _foregroundSub = FirebaseMessaging.onMessage.listen((message) async {
      await _showForegroundLocalNotification(message);
      await _syncDataForPush(message.data);
    });

    _openedAppSub = FirebaseMessaging.onMessageOpenedApp.listen((message) {
      unawaited(_onNotificationTapped(message.data));
    });

    try {
      final initialMessage =
          await FirebaseMessaging.instance.getInitialMessage();
      if (initialMessage != null) {
        unawaited(_onNotificationTapped(initialMessage.data));
      }
    } catch (e) {
      if (kDebugMode) {
        debugPrint('[NotificationService] getInitialMessage failed: $e');
      }
    }

    _ref.read(deviceTokenServiceProvider).startListeningForRefresh(
          isAuthenticated: () =>
              _ref.read(authControllerProvider).value is AuthAuthenticated,
        );
  }

  Future<void> _initLocalNotifications() async {
    const androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
    const initSettings = InitializationSettings(android: androidInit);

    await _localNotifications.initialize(
      settings: initSettings,
      onDidReceiveNotificationResponse: (response) {
        Map<String, dynamic>? payloadMap;
        final raw = response.payload;
        if (raw != null && raw.isNotEmpty) {
          try {
            payloadMap = jsonDecode(raw) as Map<String, dynamic>;
          } catch (_) {
            payloadMap = null;
          }
        }
        unawaited(_onNotificationTapped(payloadMap));
      },
    );

    final androidPlugin =
        _localNotifications.resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>();
    await androidPlugin?.createNotificationChannel(
      const AndroidNotificationChannel(
        kPaymentUpdatesChannelId,
        kPaymentUpdatesChannelName,
        description: 'Notifications when your payment is approved or rejected.',
        importance: Importance.high,
      ),
    );
  }

  Future<void> _showForegroundLocalNotification(RemoteMessage message) async {
    final title = message.notification?.title ?? 'Payment update';
    final body = message.notification?.body ?? 'Tap to view details.';

    await _localNotifications.show(
      id: message.hashCode,
      title: title,
      body: body,
      notificationDetails: const NotificationDetails(
        android: AndroidNotificationDetails(
          kPaymentUpdatesChannelId,
          kPaymentUpdatesChannelName,
          importance: Importance.high,
          priority: Priority.high,
          icon: '@mipmap/ic_launcher',
        ),
      ),
      payload: jsonEncode(message.data),
    );
  }

  Future<void> _syncDataForPush(Map<String, dynamic>? data) async {
    final auth = _ref.read(authControllerProvider).value;
    if (auth is! AuthAuthenticated) return;

    await _ref.read(unreadCountProvider.notifier).refresh();
    await _ref.read(paymentHistoryControllerProvider.notifier).loadFirstPage();

    final type = NotificationType.fromJsonValue(data?['type']?.toString());
    if (type == NotificationType.PAYMENT_APPROVED) {
      final subCtrl = _ref.read(subscriptionControllerProvider.notifier);
      subCtrl.markStale();
      await subCtrl.refresh();
    }
  }

  /// Single unified tap handler for foreground, background, and terminated launches.
  Future<void> _onNotificationTapped(Map<String, dynamic>? data) async {
    final targetRoute = parseNotificationRoute(data);
    final auth = _ref.read(authControllerProvider).value;

    if (auth is! AuthAuthenticated) {
      _ref.read(pendingDeepLinkProvider.notifier).setRoute(targetRoute);
      return;
    }

    await _syncDataForPush(data);
    _ref.read(appRouterProvider).push(targetRoute);
  }

  Future<NotificationPermissionState> getPermissionState() async {
    final status = await Permission.notification.status;
    if (status.isGranted || status.isProvisional) {
      return NotificationPermissionState.on;
    }
    if (status.isPermanentlyDenied || status.isRestricted) {
      return NotificationPermissionState.blocked;
    }
    return NotificationPermissionState.off;
  }

  Future<NotificationPermissionState> requestPermission() async {
    final status = await Permission.notification.request();
    if (_firebaseAvailable) {
      try {
        await FirebaseMessaging.instance.requestPermission(
          alert: true,
          badge: true,
          sound: true,
        );
      } catch (_) {
        // Ignore if FCM is unavailable in tests or flavor
      }
    }
    if (status.isGranted || status.isProvisional) {
      await _ref
          .read(deviceTokenServiceProvider)
          .registerCurrentToken(force: true);
      return NotificationPermissionState.on;
    }
    if (status.isPermanentlyDenied || status.isRestricted) {
      return NotificationPermissionState.blocked;
    }
    return NotificationPermissionState.off;
  }

  Future<bool> openSettings() => openAppSettings();

  void dispose() {
    _foregroundSub?.cancel();
    _openedAppSub?.cancel();
  }
}
