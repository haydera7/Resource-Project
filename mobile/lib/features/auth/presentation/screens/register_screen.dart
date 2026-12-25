import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/validators/form_validators.dart';
import 'package:srms_student/features/auth/domain/models/department_model.dart';
import 'package:srms_student/features/auth/domain/models/faculty_model.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _fullNameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  String? _selectedFacultyId;
  String? _selectedDepartmentId;
  bool _obscurePassword = true;
  bool _isSubmitting = false;
  String? _errorMessage;

  @override
  void dispose() {
    _fullNameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    FocusScope.of(context).unfocus();
    if (!_formKey.currentState!.validate()) return;
    if (_selectedFacultyId == null || _selectedDepartmentId == null) return;

    setState(() {
      _isSubmitting = true;
      _errorMessage = null;
    });

    try {
      await ref.read(authControllerProvider.notifier).register(
            fullName: _fullNameController.text.trim(),
            email: _emailController.text.trim().toLowerCase(),
            password: _passwordController.text,
            facultyId: _selectedFacultyId!,
            departmentId: _selectedDepartmentId!,
          );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'Welcome! Your student account is active on the Free Plan.',
            ),
          ),
        );
      }
    } on ApiException catch (e) {
      if (mounted) {
        setState(() => _errorMessage = e.failure.displayMessage);
      }
    } catch (_) {
      if (mounted) {
        setState(
          () => _errorMessage = 'Registration failed. Please try again.',
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isSubmitting = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final facultiesAsync = ref.watch(facultiesProvider);
    final departmentsAsync = _selectedFacultyId == null
        ? null
        : ref.watch(departmentsByFacultyProvider(_selectedFacultyId!));

    return Scaffold(
      appBar: AppBar(title: const Text('Student Registration')),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primaryContainer.withValues(
                      alpha: 0.45,
                    ),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Text(
                    'Create your student account to start on the Free Plan automatically.',
                  ),
                ),
                const SizedBox(height: 16),
                if (_errorMessage != null) ...[
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.errorContainer,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      _errorMessage!,
                      style: TextStyle(
                        color: theme.colorScheme.onErrorContainer,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                ],
                TextFormField(
                  controller: _fullNameController,
                  textInputAction: TextInputAction.next,
                  decoration: const InputDecoration(
                    labelText: 'Full Name',
                    prefixIcon: Icon(Icons.person_outline),
                  ),
                  validator: (v) =>
                      FormValidators.requiredField(v, 'Full name'),
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _emailController,
                  keyboardType: TextInputType.emailAddress,
                  textInputAction: TextInputAction.next,
                  decoration: const InputDecoration(
                    labelText: 'Email',
                    prefixIcon: Icon(Icons.email_outlined),
                  ),
                  validator: FormValidators.email,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _passwordController,
                  obscureText: _obscurePassword,
                  textInputAction: TextInputAction.next,
                  decoration: InputDecoration(
                    labelText: 'Password',
                    helperText: 'Min 8 chars, at least 1 letter and 1 number',
                    prefixIcon: const Icon(Icons.lock_outline),
                    suffixIcon: IconButton(
                      onPressed: () => setState(
                        () => _obscurePassword = !_obscurePassword,
                      ),
                      icon: Icon(
                        _obscurePassword
                            ? Icons.visibility_outlined
                            : Icons.visibility_off_outlined,
                      ),
                    ),
                  ),
                  validator: FormValidators.password,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _confirmPasswordController,
                  obscureText: _obscurePassword,
                  textInputAction: TextInputAction.next,
                  decoration: const InputDecoration(
                    labelText: 'Confirm Password',
                    prefixIcon: Icon(Icons.lock_outline),
                  ),
                  validator: (v) => FormValidators.confirmPassword(
                    v,
                    _passwordController.text,
                  ),
                ),
                const SizedBox(height: 16),
                _buildFacultyField(facultiesAsync),
                const SizedBox(height: 16),
                _buildDepartmentField(departmentsAsync),
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: _isSubmitting ? null : _submit,
                  child: _isSubmitting
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Text('Create Account'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildFacultyField(AsyncValue<List<FacultyModel>> facultiesAsync) {
    return facultiesAsync.when(
      loading: () => const InputDecorator(
        decoration: InputDecoration(labelText: 'Faculty'),
        child: Row(
          children: [
            SizedBox(
              height: 16,
              width: 16,
              child: CircularProgressIndicator(strokeWidth: 2),
            ),
            SizedBox(width: 10),
            Text('Loading faculties...'),
          ],
        ),
      ),
      error: (err, _) => InputDecorator(
        decoration: const InputDecoration(labelText: 'Faculty'),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Expanded(
              child: Text('Failed to load faculties'),
            ),
            TextButton(
              onPressed: () => ref.invalidate(facultiesProvider),
              child: const Text('Retry'),
            ),
          ],
        ),
      ),
      data: (faculties) {
        if (faculties.isEmpty) {
          return const InputDecorator(
            decoration: InputDecoration(labelText: 'Faculty'),
            child: Text('No faculties available'),
          );
        }

        return DropdownButtonFormField<String>(
          key: const Key('faculty-dropdown'),
          initialValue: _selectedFacultyId,
          isExpanded: true,
          decoration: const InputDecoration(labelText: 'Faculty'),
          items: faculties
              .map(
                (f) => DropdownMenuItem(value: f.id, child: Text(f.name)),
              )
              .toList(),
          onChanged: (value) {
            setState(() {
              _selectedFacultyId = value;
              _selectedDepartmentId = null;
            });
          },
          validator: (v) => v == null ? 'Please select a faculty' : null,
        );
      },
    );
  }

  Widget _buildDepartmentField(
    AsyncValue<List<DepartmentModel>>? departmentsAsync,
  ) {
    if (departmentsAsync == null) {
      return DropdownButtonFormField<String>(
        key: const Key('department-dropdown-disabled'),
        isExpanded: true,
        decoration: const InputDecoration(
          labelText: 'Department',
          hintText: 'Select a faculty first',
        ),
        items: const [],
        onChanged: null,
        validator: (_) => 'Please select a department',
      );
    }

    return departmentsAsync.when(
      loading: () => const InputDecorator(
        decoration: InputDecoration(labelText: 'Department'),
        child: Row(
          children: [
            SizedBox(
              height: 16,
              width: 16,
              child: CircularProgressIndicator(strokeWidth: 2),
            ),
            SizedBox(width: 10),
            Text('Loading departments...'),
          ],
        ),
      ),
      error: (err, _) => InputDecorator(
        decoration: const InputDecoration(labelText: 'Department'),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Expanded(
              child: Text('Failed to load departments'),
            ),
            TextButton(
              onPressed: () => ref.invalidate(
                departmentsByFacultyProvider(_selectedFacultyId!),
              ),
              child: const Text('Retry'),
            ),
          ],
        ),
      ),
      data: (departments) {
        if (departments.isEmpty) {
          return const InputDecorator(
            decoration: InputDecoration(labelText: 'Department'),
            child: Text('No departments found for this faculty'),
          );
        }

        return DropdownButtonFormField<String>(
          key: Key('department-dropdown-${_selectedFacultyId ?? ''}'),
          initialValue: _selectedDepartmentId,
          isExpanded: true,
          decoration: const InputDecoration(labelText: 'Department'),
          items: departments
              .map(
                (d) => DropdownMenuItem(value: d.id, child: Text(d.name)),
              )
              .toList(),
          onChanged: (value) {
            setState(() => _selectedDepartmentId = value);
          },
          validator: (v) => v == null ? 'Please select a department' : null,
        );
      },
    );
  }
}
