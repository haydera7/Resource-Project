import 'package:material_ui/material_ui.dart';

class PaymentsPlaceholderScreen extends StatelessWidget {
  const PaymentsPlaceholderScreen({
    super.key,
    this.planId,
    this.planName,
  });

  final String? planId;
  final String? planName;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final title = (planName != null && planName!.isNotEmpty)
        ? 'Upgrade to $planName'
        : 'Payments';

    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Icons.payments_outlined,
                size: 56,
                color: theme.colorScheme.primary,
              ),
              const SizedBox(height: 16),
              Text(
                title,
                style: theme.textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Text(
                'Payment is coming in the next update.',
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
                textAlign: TextAlign.center,
              ),
              if (planId != null && planId!.isNotEmpty) ...[
                const SizedBox(height: 8),
                Text(
                  'Selected plan ID: $planId',
                  style: theme.textTheme.labelSmall?.copyWith(
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
