import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/core/validators/form_validators.dart';
import 'package:srms_student/features/auth/domain/models/auth_state.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';
import 'package:srms_student/features/notifications/data/services/notification_service.dart';
import 'package:srms_student/features/notifications/domain/models/notification_models.dart';
import 'package:srms_student/features/notifications/presentation/controllers/notifications_controller.dart';
import 'package:srms_student/features/notifications/presentation/widgets/notification_permission_dialog.dart';
import 'package:srms_student/shared/widgets/plan_badge_chip.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  final _profileFormKey = GlobalKey<FormState>();
  final _passwordFormKey = GlobalKey<FormState>();

  late final TextEditingController _nameController;
  late final TextEditingController _phoneController;
  final _currentPwdController = TextEditingController();
  final _newPwdController = TextEditingController();

  bool _initialized = false;
  bool _savingProfile = false;
  bool _changingPassword = false;
  NotificationPermissionState _permState = NotificationPermissionState.off;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController();
    _phoneController = TextEditingController();
    Future.microtask(_loadPermissionState);
  }

  Future<void> _loadPermissionState() async {
    final perm =
        await ref.read(notificationServiceProvider).getPermissionState();
    if (mounted) {
      setState(() => _permState = perm);
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _currentPwdController.dispose();
    _newPwdController.dispose();
    super.dispose();
  }

  Future<void> _saveProfile() async {
    FocusScope.of(context).unfocus();
    if (!_profileFormKey.currentState!.validate()) return;

    setState(() => _savingProfile = true);
    try {
      final phone = _phoneController.text.trim();
      await ref.read(authControllerProvider.notifier).updateProfile(
            fullName: _nameController.text.trim(),
            phone: phone.isEmpty ? null : phone,
          );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Profile updated')),
        );
      }
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.failure.displayMessage)),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _savingProfile = false);
      }
    }
  }

  Future<void> _changePassword() async {
    FocusScope.of(context).unfocus();
    if (!_passwordFormKey.currentState!.validate()) return;

    setState(() => _changingPassword = true);
    try {
      final msg = await ref
          .read(authControllerProvider.notifier)
          .changePassword(
            currentPassword: _currentPwdController.text,
            newPassword: _newPwdController.text,
          );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('$msg Please sign in again.')),
        );
      }
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.failure.displayMessage)),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _changingPassword = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider).value;
    final user = authState is AuthAuthenticated ? authState.user : null;

    if (user != null && !_initialized) {
      _nameController.text = user.fullName;
      _phoneController.text = user.phone ?? '';
      _initialized = true;
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          user?.fullName ?? '',
                          style: Theme.of(context)
                              .textTheme
                              .titleMedium
                              ?.copyWith(fontWeight: FontWeight.bold),
                        ),
                      ),
                      const PlanBadgeChip(),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(user?.email ?? ''),
                  const SizedBox(height: 8),
                  Text(
                    'Faculty: ${user?.facultyName ?? 'N/A'}',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  Text(
                    'Department: ${user?.departmentName ?? 'N/A'}',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _profileFormKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Edit Profile',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _nameController,
                      decoration: const InputDecoration(labelText: 'Full Name'),
                      validator: (v) =>
                          FormValidators.requiredField(v, 'Full name'),
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _phoneController,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'Phone Number (optional)',
                      ),
                    ),
                    const SizedBox(height: 16),
                    FilledButton(
                      onPressed: _savingProfile ? null : _saveProfile,
                      child: Text(
                        _savingProfile ? 'Saving...' : 'Save Changes',
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _passwordFormKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Change Password',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _currentPwdController,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Current Password',
                      ),
                      validator: (v) =>
                          FormValidators.requiredField(v, 'Current password'),
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _newPwdController,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'New Password',
                        helperText:
                            'Min 8 chars, at least 1 letter and 1 number',
                      ),
                      validator: FormValidators.password,
                    ),
                    const SizedBox(height: 16),
                    FilledButton(
                      onPressed: _changingPassword ? null : _changePassword,
                      child: Text(
                        _changingPassword ? 'Updating...' : 'Update Password',
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.notifications_outlined),
                  title: const Text('Notifications Inbox'),
                  subtitle: const Text('View payment and plan updates'),
                  trailing: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      if (ref.watch(unreadCountProvider) > 0)
                        Badge(
                          label: Text('${ref.watch(unreadCountProvider)}'),
                        ),
                      const SizedBox(width: 4),
                      const Icon(Icons.chevron_right),
                    ],
                  ),
                  onTap: () => context.push(AppRoutes.notifications),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.notifications_active_outlined),
                  title: const Text('Push Notifications'),
                  subtitle: Text(
                    'Status: ${_permState.displayLabel}'
                    '${_permState == NotificationPermissionState.blocked ? ' · Enable in system settings' : ''}',
                  ),
                  trailing: switch (_permState) {
                    NotificationPermissionState.on => const Chip(
                        label: Text('On'),
                        visualDensity: VisualDensity.compact,
                      ),
                    NotificationPermissionState.off => TextButton(
                        onPressed: () async {
                          final next = await showNotificationPermissionFlow(
                            context,
                            ref.read(notificationServiceProvider),
                          );
                          if (mounted) setState(() => _permState = next);
                        },
                        child: const Text('Enable'),
                      ),
                    NotificationPermissionState.blocked => TextButton(
                        onPressed: () async {
                          await ref
                              .read(notificationServiceProvider)
                              .openSettings();
                          await _loadPermissionState();
                        },
                        child: const Text('Settings'),
                      ),
                  },
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Card(
            child: ListTile(
              leading: const Icon(Icons.receipt_long_outlined),
              title: const Text('Payment History'),
              subtitle: const Text('View submitted payments and statuses'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => context.push(AppRoutes.paymentHistory),
            ),
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: () =>
                ref.read(authControllerProvider.notifier).logout(),
            icon: const Icon(Icons.logout),
            label: const Text('Log Out'),
          ),
          const SizedBox(height: 8),
          TextButton.icon(
            onPressed: () =>
                ref.read(authControllerProvider.notifier).logoutAll(),
            icon: const Icon(Icons.devices_other),
            label: const Text('Log Out from All Devices'),
          ),
        ],
      ),
    );
  }
}
