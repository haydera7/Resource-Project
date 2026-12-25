import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/features/auth/data/datasources/auth_remote_data_source.dart';
import 'package:srms_student/features/auth/domain/models/auth_tokens_model.dart';
import 'package:srms_student/features/auth/domain/models/department_model.dart';
import 'package:srms_student/features/auth/domain/models/faculty_model.dart';
import 'package:srms_student/features/auth/domain/models/user_model.dart';
import 'package:srms_student/features/auth/domain/repositories/auth_repository.dart';

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepositoryImpl(ref.watch(authRemoteDataSourceProvider));
});

class AuthRepositoryImpl implements AuthRepository {
  AuthRepositoryImpl(this._remote);

  final AuthRemoteDataSource _remote;

  @override
  Future<List<FacultyModel>> getFaculties() => _remote.getFaculties();

  @override
  Future<List<DepartmentModel>> getDepartmentsByFaculty(String facultyId) =>
      _remote.getDepartmentsByFaculty(facultyId);

  @override
  Future<AuthTokensModel> register({
    required String fullName,
    required String email,
    required String password,
    required String facultyId,
    required String departmentId,
  }) {
    return _remote.register(
      fullName: fullName,
      email: email,
      password: password,
      facultyId: facultyId,
      departmentId: departmentId,
    );
  }

  @override
  Future<AuthTokensModel> login({
    required String email,
    required String password,
  }) {
    return _remote.login(email: email, password: password);
  }

  @override
  Future<AuthTokensModel> refresh(String refreshToken) =>
      _remote.refresh(refreshToken);

  @override
  Future<void> logout(String refreshToken) => _remote.logout(refreshToken);

  @override
  Future<void> logoutAll() => _remote.logoutAll();

  @override
  Future<String> forgotPassword(String email) => _remote.forgotPassword(email);

  @override
  Future<String> resetPassword({
    required String email,
    required String code,
    required String newPassword,
  }) {
    return _remote.resetPassword(
      email: email,
      code: code,
      newPassword: newPassword,
    );
  }

  @override
  Future<String> changePassword({
    required String currentPassword,
    required String newPassword,
  }) {
    return _remote.changePassword(
      currentPassword: currentPassword,
      newPassword: newPassword,
    );
  }

  @override
  Future<UserModel> getMe() => _remote.getMe();

  @override
  Future<UserModel> updateMe({required String fullName, String? phone}) =>
      _remote.updateMe(fullName: fullName, phone: phone);
}
