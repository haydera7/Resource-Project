import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/core/theme/app_theme.dart';
import 'package:srms_student/features/auth/domain/models/auth_state.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';
import 'package:srms_student/features/notifications/data/services/device_token_service.dart';
import 'package:srms_student/features/notifications/data/services/notification_service.dart';
import 'package:srms_student/features/notifications/presentation/controllers/notifications_controller.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    const ProviderScope(
      child: SrmsStudentApp(),
    ),
  );
}

class SrmsStudentApp extends ConsumerStatefulWidget {
  const SrmsStudentApp({super.key});

  @override
  ConsumerState<SrmsStudentApp> createState() => _SrmsStudentAppState();
}

class _SrmsStudentAppState extends ConsumerState<SrmsStudentApp>
    with WidgetsBindingObserver {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    Future.microtask(
      () => ref.read(notificationServiceProvider).initialize(),
    );
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      final auth = ref.read(authControllerProvider).value;
      if (auth is AuthAuthenticated) {
        unawaited(ref.read(unreadCountProvider.notifier).refresh());
        unawaited(ref.read(deviceTokenServiceProvider).refreshIfStale());
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final router = ref.watch(appRouterProvider);

    return MaterialApp.router(
      title: 'Jimma University SRMS',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      themeMode: ThemeMode.system,
      routerConfig: router,
    );
  }
}
