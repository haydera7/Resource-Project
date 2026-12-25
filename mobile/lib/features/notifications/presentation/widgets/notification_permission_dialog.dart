import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/storage/token_storage_service.dart';
import 'package:srms_student/features/notifications/data/services/notification_service.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';

Future<void> maybePromptNotificationPermissionAfterPayment(
  BuildContext context,
  WidgetRef ref,
) async {
  final storage = ref.read(tokenStorageServiceProvider);
  final alreadyPrompted = await storage.hasPromptedNotificationPermission();
  if (alreadyPrompted) return;

  final service = ref.read(notificationServiceProvider);
  final currentState = await service.getPermissionState();
  if (currentState == NotificationPermissionState.on) {
    await storage.markNotificationPermissionPrompted();
    return;
  }

  if (!context.mounted) return;
  await storage.markNotificationPermissionPrompted();
  if (!context.mounted) return;

  await showNotificationPermissionFlow(context, service);
}

Future<NotificationPermissionState> showNotificationPermissionFlow(
  BuildContext context,
  NotificationService service,
) async {
  final current = await service.getPermissionState();
  if (current == NotificationPermissionState.on) {
    return current;
  }

  if (current == NotificationPermissionState.blocked) {
    if (context.mounted) {
      await _showBlockedDialog(context, service);
      if (!context.mounted) return current;
    }
    return service.getPermissionState();
  }

  if (!context.mounted) return current;
  final shouldAsk = await showDialog<bool>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: const Text('Get notified when your payment is verified'),
      content: const Text(
        'Allow push notifications so you know right away when your payment is approved or if anything needs attention. You can still check your in-app inbox anytime.',
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(ctx).pop(false),
          child: const Text('Not now'),
        ),
        FilledButton(
          onPressed: () => Navigator.of(ctx).pop(true),
          child: const Text('Enable notifications'),
        ),
      ],
    ),
  );

  if (shouldAsk != true) {
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Notifications are off. Your in-app inbox still receives all updates.',
          ),
        ),
      );
    }
    return NotificationPermissionState.off;
  }

  final nextState = await service.requestPermission();
  if (nextState == NotificationPermissionState.blocked && context.mounted) {
    await _showBlockedDialog(context, service);
  } else if (nextState == NotificationPermissionState.off && context.mounted) {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text(
          'Permission declined. Your in-app inbox will still show every update.',
        ),
      ),
    );
  }
  return nextState;
}

Future<void> _showBlockedDialog(
  BuildContext context,
  NotificationService service,
) {
  return showDialog<void>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: const Text('Notifications are blocked'),
      content: const Text(
        'Push notifications are currently blocked in Android settings. Your in-app notification inbox still works, or you can open system settings to turn notifications back on.',
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(ctx).pop(),
          child: const Text('Close'),
        ),
        FilledButton(
          onPressed: () async {
            Navigator.of(ctx).pop();
            await service.openSettings();
          },
          child: const Text('Open Settings'),
        ),
      ],
    ),
  );
}
