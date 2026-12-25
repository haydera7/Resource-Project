import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/models/paginated_response.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/features/auth/domain/models/auth_tokens_model.dart';
import 'package:srms_student/features/auth/domain/models/department_model.dart';
import 'package:srms_student/features/auth/domain/models/faculty_model.dart';
import 'package:srms_student/features/auth/domain/models/user_model.dart';

final authRemoteDataSourceProvider = Provider<AuthRemoteDataSource>((ref) {
  return AuthRemoteDataSource(ref.watch(dioClientProvider));
});

class AuthRemoteDataSource {
  AuthRemoteDataSource(this._client);

  final DioClient _client;

  Future<List<FacultyModel>> getFaculties() async {
    final res = await _client.get<Map<String, dynamic>>(
      '/academic/faculties',
      queryParameters: const {'page': 1, 'limit': 100},
    );
    final paginated = PaginatedResponse<FacultyModel>.fromJson(
      res.data!,
      (json) => FacultyModel.fromJson(json! as Map<String, dynamic>),
    );
    return paginated.data;
  }

  Future<List<DepartmentModel>> getDepartmentsByFaculty(
    String facultyId,
  ) async {
    final res = await _client.get<Map<String, dynamic>>(
      '/academic/faculties/$facultyId/departments',
      queryParameters: const {'page': 1, 'limit': 100},
    );
    final paginated = PaginatedResponse<DepartmentModel>.fromJson(
      res.data!,
      (json) => DepartmentModel.fromJson(json! as Map<String, dynamic>),
    );
    return paginated.data;
  }

  Future<AuthTokensModel> register({
    required String fullName,
    required String email,
    required String password,
    required String facultyId,
    required String departmentId,
  }) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/auth/register',
      data: {
        'fullName': fullName,
        'email': email,
        'password': password,
        'facultyId': facultyId,
        'departmentId': departmentId,
        'deviceInfo': 'Android Mobile',
      },
    );
    return AuthTokensModel.fromJson(res.data!);
  }

  Future<AuthTokensModel> login({
    required String email,
    required String password,
  }) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/auth/login',
      data: {
        'email': email,
        'password': password,
        'deviceInfo': 'Android Mobile',
      },
    );
    return AuthTokensModel.fromJson(res.data!);
  }

  Future<AuthTokensModel> refresh(String refreshToken) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/auth/refresh',
      data: {
        'refreshToken': refreshToken,
        'deviceInfo': 'Android Mobile',
      },
    );
    return AuthTokensModel.fromJson(res.data!);
  }

  Future<void> logout(String refreshToken) async {
    await _client.post<void>(
      '/auth/logout',
      data: {'refreshToken': refreshToken},
    );
  }

  Future<void> logoutAll() async {
    await _client.post<void>('/auth/logout-all');
  }

  Future<String> forgotPassword(String email) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/auth/forgot-password',
      data: {'email': email},
    );
    return (res.data?['message'] as String?) ??
        'If an account exists, a reset code has been sent.';
  }

  Future<String> resetPassword({
    required String email,
    required String code,
    required String newPassword,
  }) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/auth/reset-password',
      data: {'email': email, 'code': code, 'newPassword': newPassword},
    );
    return (res.data?['message'] as String?) ??
        'Password has been reset successfully.';
  }

  Future<String> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/auth/change-password',
      data: {
        'currentPassword': currentPassword,
        'newPassword': newPassword,
      },
    );
    return (res.data?['message'] as String?) ??
        'Password changed successfully.';
  }

  Future<UserModel> getMe() async {
    final res = await _client.get<Map<String, dynamic>>('/auth/me');
    return UserModel.fromJson(res.data!);
  }

  Future<UserModel> updateMe({
    required String fullName,
    String? phone,
  }) async {
    final res = await _client.patch<Map<String, dynamic>>(
      '/auth/me',
      data: {
        'fullName': fullName,
        'phone': phone,
      },
    );
    return UserModel.fromJson(res.data!);
  }
}
