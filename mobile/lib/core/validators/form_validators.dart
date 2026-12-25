class FormValidators {
  FormValidators._();

  static final RegExp _emailRegex = RegExp(
    r'^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$',
  );

  static final RegExp passwordPolicyRegex = RegExp(
    r'^(?=.*[A-Za-z])(?=.*\d).{8,}$',
  );

  static final RegExp _sixDigitCodeRegex = RegExp(r'^\d{6}$');

  static String? requiredField(String? value, String label) {
    if (value == null || value.trim().isEmpty) {
      return '$label is required';
    }
    return null;
  }

  static String? email(String? value) {
    final trimmed = value?.trim() ?? '';
    if (trimmed.isEmpty) return 'Email is required';
    if (!_emailRegex.hasMatch(trimmed)) return 'Enter a valid email address';
    return null;
  }

  static String? password(String? value) {
    final val = value ?? '';
    if (val.isEmpty) return 'Password is required';
    if (val.length < 8) return 'Password must be at least 8 characters';
    if (!passwordPolicyRegex.hasMatch(val)) {
      return 'Password must contain at least one letter and one number';
    }
    return null;
  }

  static String? confirmPassword(String? value, String password) {
    if (value == null || value.isEmpty) return 'Please confirm your password';
    if (value != password) return 'Passwords do not match';
    return null;
  }

  static String? resetCode(String? value) {
    final trimmed = value?.trim() ?? '';
    if (!_sixDigitCodeRegex.hasMatch(trimmed)) {
      return 'Enter the 6-digit reset code';
    }
    return null;
  }
}
