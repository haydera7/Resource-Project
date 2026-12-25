import 'package:material_ui/material_ui.dart';

enum StatusTone { success, warning, danger, info, neutral }

class StatusChip extends StatelessWidget {
  const StatusChip({
    super.key,
    required this.label,
    this.tone = StatusTone.neutral,
  });

  final String label;
  final StatusTone tone;

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final (bg, fg) = switch (tone) {
      StatusTone.success => (
          Colors.green.withValues(alpha: 0.14),
          Colors.green.shade800,
        ),
      StatusTone.warning => (
          Colors.amber.withValues(alpha: 0.16),
          Colors.amber.shade900,
        ),
      StatusTone.danger => (
          colorScheme.errorContainer,
          colorScheme.onErrorContainer,
        ),
      StatusTone.info => (
          colorScheme.primaryContainer,
          colorScheme.onPrimaryContainer,
        ),
      StatusTone.neutral => (
          colorScheme.surfaceContainerHighest,
          colorScheme.onSurfaceVariant,
        ),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: Theme.of(context).textTheme.labelSmall?.copyWith(
              color: fg,
              fontWeight: FontWeight.w600,
            ),
      ),
    );
  }
}
