import 'package:srms_student/features/auth/domain/models/auth_tokens_model.dart';
import 'package:srms_student/features/auth/domain/models/department_model.dart';
import 'package:srms_student/features/auth/domain/models/faculty_model.dart';
import 'package:srms_student/features/auth/domain/models/user_model.dart';

abstract interface class AuthRepository {
  Future<List<FacultyModel>> getFaculties();
  Future<List<DepartmentModel>> getDepartmentsByFaculty(String facultyId);

  Future<AuthTokensModel> register({
    required String fullName,
    required String email,
    required String password,
    required String facultyId,
    required String departmentId,
  });

  Future<AuthTokensModel> login({
    required String email,
    required String password,
  });

  Future<AuthTokensModel> refresh(String refreshToken);
  Future<void> logout(String refreshToken);
  Future<void> logoutAll();

  Future<String> forgotPassword(String email);
  Future<String> resetPassword({
    required String email,
    required String code,
    required String newPassword,
  });

  Future<String> changePassword({
    required String currentPassword,
    required String newPassword,
  });

  Future<UserModel> getMe();
  Future<UserModel> updateMe({
    required String fullName,
    String? phone,
  });
}
