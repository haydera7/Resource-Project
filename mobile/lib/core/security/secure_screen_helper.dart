import 'dart:io';

import 'package:flutter/services.dart';

/// Master switch for Android screenshot/screen-recording blocking (`FLAG_SECURE`)
/// on protected resource viewer screens.
const bool kEnableSecureViewerScreen = true;

/// Controls Android `WindowManager.LayoutParams.FLAG_SECURE` via platform channel.
class SecureScreenHelper {
  SecureScreenHelper._();

  static const MethodChannel _channel = MethodChannel(
    'et.edu.ju.srms/secure_screen',
  );

  static Future<void> setSecure({required bool enabled}) async {
    if (!kEnableSecureViewerScreen || !Platform.isAndroid) return;
    await _channel.invokeMethod<void>('setSecure', {'enabled': enabled});
  }

  static Future<void> enable() => setSecure(enabled: true);

  static Future<void> disable() async {
    if (!Platform.isAndroid) return;
    await _channel.invokeMethod<void>('setSecure', {'enabled': false});
  }
}
