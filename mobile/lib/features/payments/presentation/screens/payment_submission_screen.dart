import 'dart:io';

import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/router/app_router.dart';
import 'package:srms_student/features/notifications/presentation/widgets/notification_permission_dialog.dart';
import 'package:srms_student/features/payments/data/services/receipt_image_service.dart';
import 'package:srms_student/features/payments/domain/models/payment_models.dart';
import 'package:srms_student/features/payments/domain/utils/payment_validators.dart';
import 'package:srms_student/features/payments/presentation/controllers/payments_controller.dart';
import 'package:srms_student/features/plans/domain/models/plan_models.dart';
import 'package:srms_student/features/plans/domain/utils/plan_formatters.dart';
import 'package:srms_student/features/plans/presentation/controllers/plans_controller.dart';
import 'package:srms_student/shared/widgets/empty_state_view.dart';
import 'package:srms_student/shared/widgets/error_state_view.dart';

class PaymentSubmissionScreen extends ConsumerStatefulWidget {
  const PaymentSubmissionScreen({
    super.key,
    required this.planId,
  });

  final String planId;

  @override
  ConsumerState<PaymentSubmissionScreen> createState() =>
      _PaymentSubmissionScreenState();
}

class _PaymentSubmissionScreenState
    extends ConsumerState<PaymentSubmissionScreen> {
  int _currentStep = 0;
  BankAccount? _selectedAccount;
  final _referenceController = TextEditingController();
  String? _referenceError;
  File? _receipt;
  bool _pickingReceipt = false;
  String? _receiptError;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        ref.read(paymentSubmitControllerProvider.notifier).startNewAttempt();
      }
    });
  }

  @override
  void dispose() {
    _referenceController.dispose();
    final path = _receipt?.path;
    if (path != null) {
      ref.read(receiptImageServiceProvider).deleteTempFile(path);
    }
    super.dispose();
  }

  String get _trimmedReference => _referenceController.text.trim();

  bool get _hasValidReference {
    if (_trimmedReference.isEmpty) return false;
    return validateTransactionReference(_trimmedReference) == null;
  }

  bool get _hasProof => _hasValidReference || _receipt != null;

  void _onReferenceChanged(String value) {
    setState(() {
      _referenceError = validateTransactionReference(value);
    });
  }

  Future<void> _pickReceipt(ImageSource source) async {
    if (_pickingReceipt) return;
    setState(() {
      _pickingReceipt = true;
      _receiptError = null;
    });

    final service = ref.read(receiptImageServiceProvider);
    final oldPath = _receipt?.path;
    try {
      final picked = await service.pickAndCompress(source);
      if (!mounted) {
        if (picked != null) {
          await service.deleteTempFile(picked.path);
        }
        return;
      }
      if (picked == null) {
        setState(() => _pickingReceipt = false);
        return;
      }
      if (oldPath != null && oldPath != picked.path) {
        await service.deleteTempFile(oldPath);
      }
      setState(() {
        _receipt = picked;
        _pickingReceipt = false;
      });
    } on ReceiptImageException catch (e) {
      if (!mounted) return;
      setState(() {
        _receiptError = e.message;
        _pickingReceipt = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _receiptError = 'Could not attach receipt image. Please try again.';
        _pickingReceipt = false;
      });
    }
  }

  Future<void> _removeReceipt() async {
    final path = _receipt?.path;
    setState(() {
      _receipt = null;
      _receiptError = null;
    });
    if (path != null) {
      await ref.read(receiptImageServiceProvider).deleteTempFile(path);
    }
  }

  Future<void> _submit(Plan plan) async {
    final account = _selectedAccount;
    if (account == null || !_hasProof) return;

    final refText = _trimmedReference.isEmpty ? null : _trimmedReference;
    final receiptPath = _receipt?.path;

    final result = await ref
        .read(paymentSubmitControllerProvider.notifier)
        .submit(
          planId: plan.id,
          bankAccountId: account.id,
          transactionReference: refText,
          receiptFilePath: receiptPath,
        );

    if (result != null && receiptPath != null) {
      await ref.read(receiptImageServiceProvider).deleteTempFile(receiptPath);
      if (mounted) {
        setState(() => _receipt = null);
      }
    }

    if (result != null && mounted) {
      await maybePromptNotificationPermissionAfterPayment(context, ref);
    }
  }

  void _copyAccountNumber(String accountNumber) {
    Clipboard.setData(ClipboardData(text: accountNumber));
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Account number copied'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final plansAsync = ref.watch(availablePlansProvider);
    final submitState = ref.watch(paymentSubmitControllerProvider);

    if (submitState.submission != null) {
      return _ConfirmationScaffold(submission: submitState.submission!);
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Submit Payment'),
      ),
      body: plansAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => ErrorStateView(
          message: err is ApiException
              ? err.failure.displayMessage
              : 'Could not load plan details. Please try again.',
          onRetry: () => ref.invalidate(availablePlansProvider),
        ),
        data: (plans) {
          Plan? plan;
          for (final p in plans) {
            if (p.id == widget.planId) {
              plan = p;
              break;
            }
          }

          if (plan == null) {
            return const EmptyStateView(
              icon: Icons.credit_card_off_outlined,
              title: 'Plan unavailable',
              message:
                  'This plan is no longer available for purchase. Return to Plans to choose another option.',
            );
          }

          return Stepper(
            currentStep: _currentStep,
            onStepTapped: submitState.isSubmitting
                ? null
                : (index) {
                    if (index < _currentStep) {
                      setState(() => _currentStep = index);
                    }
                  },
            controlsBuilder: (context, details) => const SizedBox.shrink(),
            steps: [
              Step(
                title: const Text('Your plan'),
                isActive: _currentStep >= 0,
                state:
                    _currentStep > 0 ? StepState.complete : StepState.indexed,
                content: _PlanSummaryStep(
                  plan: plan,
                  onNext: () => setState(() => _currentStep = 1),
                ),
              ),
              Step(
                title: const Text('Choose where to pay'),
                isActive: _currentStep >= 1,
                state:
                    _currentStep > 1 ? StepState.complete : StepState.indexed,
                content: _BankAccountStep(
                  selectedAccount: _selectedAccount,
                  onSelect: (account) =>
                      setState(() => _selectedAccount = account),
                  onCopy: _copyAccountNumber,
                  onBack: () => setState(() => _currentStep = 0),
                  onNext: _selectedAccount == null
                      ? null
                      : () => setState(() => _currentStep = 2),
                ),
              ),
              Step(
                title: const Text('Send your proof'),
                isActive: _currentStep >= 2,
                state:
                    _currentStep > 2 ? StepState.complete : StepState.indexed,
                content: _ProofStep(
                  referenceController: _referenceController,
                  referenceError: _referenceError,
                  onReferenceChanged: _onReferenceChanged,
                  receipt: _receipt,
                  pickingReceipt: _pickingReceipt,
                  receiptError: _receiptError,
                  onPickCamera: () => _pickReceipt(ImageSource.camera),
                  onPickGallery: () => _pickReceipt(ImageSource.gallery),
                  onRemoveReceipt: _removeReceipt,
                  canContinue: _hasProof && !_pickingReceipt,
                  onBack: () => setState(() => _currentStep = 1),
                  onNext: () => setState(() => _currentStep = 3),
                ),
              ),
              Step(
                title: const Text('Review and confirm'),
                isActive: _currentStep >= 3,
                content: _ReviewStep(
                  plan: plan,
                  account: _selectedAccount,
                  transactionReference:
                      _trimmedReference.isEmpty ? null : _trimmedReference,
                  receipt: _receipt,
                  submitState: submitState,
                  canSubmit: _selectedAccount != null &&
                      _hasProof &&
                      !submitState.isSubmitting,
                  onBack: submitState.isSubmitting
                      ? null
                      : () => setState(() => _currentStep = 2),
                  onSubmit: () => _submit(plan!),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _PlanSummaryStep extends StatelessWidget {
  const _PlanSummaryStep({
    required this.plan,
    required this.onNext,
  });

  final Plan plan;
  final VoidCallback onNext;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final priceText = formatMoney(plan.price, currency: plan.currency);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: colorScheme.primaryContainer.withValues(alpha: 0.45),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: colorScheme.primary.withValues(alpha: 0.35),
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Transfer exactly',
                style: theme.textTheme.labelMedium?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                priceText,
                style: theme.textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.w800,
                  color: colorScheme.primary,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                '${plan.name} · ${formatPlanDuration(plan.durationDays)}',
                style: theme.textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        ...plan.limits.map(
          (limit) => Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Row(
              children: [
                Icon(
                  limit.canAccess
                      ? Icons.check_circle_outline
                      : Icons.remove_circle_outline,
                  size: 16,
                  color: limit.canAccess
                      ? colorScheme.primary
                      : colorScheme.onSurfaceVariant,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    formatPlanLimitWording(
                      limitType: limit.limitType,
                      canAccess: limit.canAccess,
                      maxItems: limit.maxItems,
                    ),
                    style: theme.textTheme.bodySmall,
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        FilledButton(
          onPressed: onNext,
          child: const Text('Continue to bank accounts'),
        ),
      ],
    );
  }
}

class _BankAccountStep extends ConsumerWidget {
  const _BankAccountStep({
    required this.selectedAccount,
    required this.onSelect,
    required this.onCopy,
    required this.onBack,
    required this.onNext,
  });

  final BankAccount? selectedAccount;
  final ValueChanged<BankAccount> onSelect;
  final ValueChanged<String> onCopy;
  final VoidCallback onBack;
  final VoidCallback? onNext;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final accountsAsync = ref.watch(bankAccountsProvider);
    final theme = Theme.of(context);

    return accountsAsync.when(
      loading: () => const Padding(
        padding: EdgeInsets.symmetric(vertical: 24),
        child: Center(child: CircularProgressIndicator()),
      ),
      error: (err, _) => ErrorStateView(
        message: err is ApiException
            ? err.failure.displayMessage
            : 'Could not load receiving bank accounts.',
        onRetry: () => ref.invalidate(bankAccountsProvider),
      ),
      data: (accounts) {
        if (accounts.isEmpty) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const EmptyStateView(
                icon: Icons.account_balance_outlined,
                title: 'Payments unavailable',
                message:
                    'Payments are not available right now. Please try again later.',
              ),
              const SizedBox(height: 8),
              OutlinedButton.icon(
                onPressed: () => ref.invalidate(bankAccountsProvider),
                icon: const Icon(Icons.refresh),
                label: const Text('Retry'),
              ),
            ],
          );
        }

        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ...accounts.map((account) {
              final isSelected = selectedAccount?.id == account.id;
              return Card(
                margin: const EdgeInsets.only(bottom: 10),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                  side: BorderSide(
                    color: isSelected
                        ? theme.colorScheme.primary
                        : theme.colorScheme.outlineVariant,
                    width: isSelected ? 2 : 1,
                  ),
                ),
                child: InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: () => onSelect(account),
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(
                              isSelected
                                  ? Icons.radio_button_checked
                                  : Icons.radio_button_off,
                              color: isSelected
                                  ? theme.colorScheme.primary
                                  : theme.colorScheme.onSurfaceVariant,
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                account.bankName,
                                style: theme.textTheme.titleSmall?.copyWith(
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                            Chip(
                              label: Text(account.type.displayLabel),
                              visualDensity: VisualDensity.compact,
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          'Account holder: ${account.holderName}',
                          style: theme.textTheme.bodySmall,
                        ),
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            Expanded(
                              child: SelectableText(
                                account.accountNumber,
                                style: theme.textTheme.titleMedium?.copyWith(
                                  fontWeight: FontWeight.w700,
                                  letterSpacing: 0.4,
                                ),
                              ),
                            ),
                            IconButton(
                              tooltip: 'Copy account number',
                              icon: const Icon(Icons.copy, size: 18),
                              onPressed: () => onCopy(account.accountNumber),
                            ),
                          ],
                        ),
                        if (account.instructions != null &&
                            account.instructions!.trim().isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: theme.colorScheme.surfaceContainerHighest,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              account.instructions!,
                              style: theme.textTheme.bodySmall,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
              );
            }),
            const SizedBox(height: 8),
            Row(
              children: [
                OutlinedButton(
                  onPressed: onBack,
                  child: const Text('Back'),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: FilledButton(
                    onPressed: onNext,
                    child: const Text('Next: Send proof'),
                  ),
                ),
              ],
            ),
          ],
        );
      },
    );
  }
}

class _ProofStep extends StatelessWidget {
  const _ProofStep({
    required this.referenceController,
    required this.referenceError,
    required this.onReferenceChanged,
    required this.receipt,
    required this.pickingReceipt,
    required this.receiptError,
    required this.onPickCamera,
    required this.onPickGallery,
    required this.onRemoveReceipt,
    required this.canContinue,
    required this.onBack,
    required this.onNext,
  });

  final TextEditingController referenceController;
  final String? referenceError;
  final ValueChanged<String> onReferenceChanged;
  final File? receipt;
  final bool pickingReceipt;
  final String? receiptError;
  final VoidCallback onPickCamera;
  final VoidCallback onPickGallery;
  final VoidCallback onRemoveReceipt;
  final bool canContinue;
  final VoidCallback onBack;
  final VoidCallback onNext;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'Add the transaction ID, the receipt, or both.',
          style: theme.textTheme.bodyMedium?.copyWith(
            fontWeight: FontWeight.w600,
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: referenceController,
          onChanged: onReferenceChanged,
          textCapitalization: TextCapitalization.characters,
          decoration: InputDecoration(
            labelText: 'Transaction Reference / ID',
            hintText: 'e.g. FT26104XYZ12',
            errorText: referenceError,
            border: const OutlineInputBorder(),
          ),
        ),
        const SizedBox(height: 16),
        Text(
          'Payment Receipt Image (JPG, PNG, WEBP · max 5 MB)',
          style: theme.textTheme.labelLarge,
        ),
        const SizedBox(height: 8),
        if (receipt == null)
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: pickingReceipt ? null : onPickCamera,
                  icon: const Icon(Icons.camera_alt_outlined),
                  label: const Text('Take photo'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: pickingReceipt ? null : onPickGallery,
                  icon: const Icon(Icons.photo_library_outlined),
                  label: const Text('Gallery'),
                ),
              ),
            ],
          )
        else
          Card(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: Image.file(
                      receipt!,
                      height: 180,
                      fit: BoxFit.cover,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Attached (${(receipt!.lengthSync() / 1024).toStringAsFixed(0)} KB)',
                    style: theme.textTheme.bodySmall,
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: pickingReceipt ? null : onPickGallery,
                          child: const Text('Replace'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextButton.icon(
                          onPressed: pickingReceipt ? null : onRemoveReceipt,
                          icon: const Icon(Icons.delete_outline),
                          label: const Text('Remove'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        if (pickingReceipt) ...[
          const SizedBox(height: 8),
          const LinearProgressIndicator(),
        ],
        if (receiptError != null) ...[
          const SizedBox(height: 8),
          Text(
            receiptError!,
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.error,
            ),
          ),
        ],
        const SizedBox(height: 16),
        Row(
          children: [
            OutlinedButton(
              onPressed: onBack,
              child: const Text('Back'),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: FilledButton(
                onPressed: canContinue ? onNext : null,
                child: const Text('Review submission'),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _ReviewStep extends ConsumerWidget {
  const _ReviewStep({
    required this.plan,
    required this.account,
    required this.transactionReference,
    required this.receipt,
    required this.submitState,
    required this.canSubmit,
    required this.onBack,
    required this.onSubmit,
  });

  final Plan plan;
  final BankAccount? account;
  final String? transactionReference;
  final File? receipt;
  final PaymentSubmitState submitState;
  final bool canSubmit;
  final VoidCallback? onBack;
  final VoidCallback onSubmit;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final error = submitState.error;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _ReviewRow(label: 'Plan', value: plan.name),
                _ReviewRow(
                  label: 'Amount to transfer',
                  value: formatMoney(plan.price, currency: plan.currency),
                ),
                _ReviewRow(
                  label: 'Receiving bank',
                  value: account?.bankName ?? '-',
                ),
                _ReviewRow(
                  label: 'Account number',
                  value: account?.accountNumber ?? '-',
                ),
                _ReviewRow(
                  label: 'Transaction ID',
                  value: transactionReference ?? 'Not provided',
                ),
                _ReviewRow(
                  label: 'Receipt image',
                  value: receipt != null ? 'Attached' : 'Not provided',
                ),
              ],
            ),
          ),
        ),
        if (submitState.isSubmitting) ...[
          const SizedBox(height: 12),
          LinearProgressIndicator(
            value: submitState.uploadProgress > 0
                ? submitState.uploadProgress
                : null,
          ),
          const SizedBox(height: 6),
          Text(
            'Uploading your payment proof...',
            style: theme.textTheme.bodySmall,
            textAlign: TextAlign.center,
          ),
        ],
        if (error != null) ...[
          const SizedBox(height: 12),
          _SubmitErrorBanner(failure: error),
        ],
        const SizedBox(height: 16),
        Row(
          children: [
            OutlinedButton(
              onPressed: onBack,
              child: const Text('Back'),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: FilledButton(
                onPressed: canSubmit ? onSubmit : null,
                child: Text(
                  submitState.isSubmitting
                      ? 'Submitting...'
                      : 'Submit for verification',
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _ReviewRow extends StatelessWidget {
  const _ReviewRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 130,
            child: Text(
              label,
              style: theme.textTheme.bodySmall?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: theme.textTheme.bodyMedium?.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _SubmitErrorBanner extends ConsumerWidget {
  const _SubmitErrorBanner({required this.failure});

  final Failure failure;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    final code = switch (failure) {
      ServerFailure(:final errorCode) => errorCode,
      _ => null,
    };

    final message = switch (code) {
      'TRANSACTION_REFERENCE_USED' =>
        'This transaction reference was already submitted for this bank. Please check your reference or use another one.',
      'PENDING_PAYMENT_EXISTS' =>
        'You already have a payment waiting for verification. Please wait for it to be reviewed before submitting another.',
      _ => failure.displayMessage,
    };

    final pendingPayment =
        ref.watch(paymentHistoryControllerProvider).currentPendingPayment;

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: theme.colorScheme.errorContainer,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            message,
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.onErrorContainer,
              fontWeight: FontWeight.w600,
            ),
          ),
          if (code == 'PENDING_PAYMENT_EXISTS') ...[
            const SizedBox(height: 8),
            TextButton(
              onPressed: () {
                if (pendingPayment != null) {
                  context.push('/payments/${pendingPayment.id}');
                } else {
                  context.push(AppRoutes.paymentHistory);
                }
              },
              child: const Text('View pending payment'),
            ),
          ],
        ],
      ),
    );
  }
}

class _ConfirmationScaffold extends StatelessWidget {
  const _ConfirmationScaffold({required this.submission});

  final PaymentSubmission submission;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: const Text('Payment Submitted')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Icons.hourglass_top_rounded,
                size: 64,
                color: theme.colorScheme.primary,
              ),
              const SizedBox(height: 16),
              Text(
                'Submitted for verification',
                style: theme.textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 10),
              Text(
                'Your payment is waiting for verification. Your plan will be activated after the admin approves it. You keep your current plan until then.',
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 16),
              Text(
                '${submission.planName} · ${formatMoney(submission.expectedAmount, currency: submission.currency)}',
                style: theme.textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  onPressed: () =>
                      context.pushReplacement('/payments/${submission.id}'),
                  child: const Text('View Payment'),
                ),
              ),
              const SizedBox(height: 10),
              SizedBox(
                width: double.infinity,
                child: OutlinedButton(
                  onPressed: () => context.go(AppRoutes.home),
                  child: const Text('Go Home'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
