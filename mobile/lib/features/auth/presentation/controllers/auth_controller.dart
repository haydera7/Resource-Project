import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/storage/temp_pdf_cache_service.dart';
import 'package:srms_student/core/storage/token_storage_service.dart';
import 'package:srms_student/features/auth/data/repositories/auth_repository_impl.dart';
import 'package:srms_student/features/auth/domain/models/auth_state.dart';
import 'package:srms_student/features/auth/domain/models/department_model.dart';
import 'package:srms_student/features/auth/domain/models/faculty_model.dart';
import 'package:srms_student/features/auth/domain/models/user_model.dart';
import 'package:srms_student/features/auth/domain/repositories/auth_repository.dart';
import 'package:srms_student/features/notifications/data/services/device_token_service.dart';
import 'package:srms_student/features/notifications/presentation/controllers/notifications_controller.dart';

final authControllerProvider =
    AsyncNotifierProvider<AuthController, AuthState>(AuthController.new);

final facultiesProvider = FutureProvider<List<FacultyModel>>((ref) {
  return ref.watch(authRepositoryProvider).getFaculties();
});

final departmentsByFacultyProvider =
    FutureProvider.family<List<DepartmentModel>, String>((ref, facultyId) {
  return ref.watch(authRepositoryProvider).getDepartmentsByFaculty(facultyId);
});

class AuthController extends AsyncNotifier<AuthState> {
  Future<String?>? _inFlightRefresh;

  AuthRepository get _repository => ref.read(authRepositoryProvider);
  TokenStorageService get _tokenStorage =>
      ref.read(tokenStorageServiceProvider);

  @override
  FutureOr<AuthState> build() async {
    ref.read(dioClientProvider).setUnauthorizedHook(_refreshAccessToken);

    final hasTokens = await _tokenStorage.hasTokens();
    if (!hasTokens) {
      return const AuthState.unauthenticated();
    }

    try {
      final user = await _repository.getMe();
      if (user.role != 'STUDENT') {
        await _tokenStorage.clearTokens();
        return const AuthState.unauthenticated();
      }
      final enriched = await _enrichAcademicNames(user);
      unawaited(
        ref.read(deviceTokenServiceProvider).registerCurrentToken(force: true),
      );
      unawaited(ref.read(unreadCountProvider.notifier).refresh());
      return AuthState.authenticated(enriched);
    } catch (_) {
      await _tokenStorage.clearTokens();
      return const AuthState.unauthenticated();
    }
  }

  /// Single in-flight refresh Future so parallel 401 responses share one refresh.
  Future<String?> _refreshAccessToken() {
    if (_inFlightRefresh != null) {
      return _inFlightRefresh!;
    }

    final future = _performRefresh();
    _inFlightRefresh = future;
    future.whenComplete(() {
      _inFlightRefresh = null;
    });
    return future;
  }

  Future<String?> _performRefresh() async {
    try {
      final refreshToken = await _tokenStorage.getRefreshToken();
      if (refreshToken == null || refreshToken.isEmpty) {
        await _forceUnauthenticated();
        return null;
      }

      final tokens = await _repository.refresh(refreshToken);
      if (tokens.user.role != 'STUDENT') {
        await _forceUnauthenticated();
        return null;
      }

      await _tokenStorage.saveTokens(
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      );

      final enriched = await _enrichAcademicNames(tokens.user);
      state = AsyncData(AuthState.authenticated(enriched));
      return tokens.accessToken;
    } catch (_) {
      await _forceUnauthenticated();
      return null;
    }
  }

  Future<void> _forceUnauthenticated() async {
    await ref.read(tempPdfCacheServiceProvider).clearAll();
    await _tokenStorage.clearTokens();
    ref.read(unreadCountProvider.notifier).reset();
    state = const AsyncData(AuthState.unauthenticated());
  }

  Future<void> login({
    required String email,
    required String password,
  }) async {
    state = const AsyncData(AuthState.authenticating());
    try {
      final tokens = await _repository.login(email: email, password: password);

      if (tokens.user.role != 'STUDENT') {
        await _tokenStorage.clearTokens();
        state = const AsyncData(AuthState.unauthenticated());
        throw const ApiException(
          Failure.server(
            message: 'Admins use the web app',
            statusCode: 403,
          ),
        );
      }

      await _tokenStorage.saveTokens(
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      );

      final enriched = await _enrichAcademicNames(tokens.user);
      state = AsyncData(AuthState.authenticated(enriched));
      unawaited(
        ref.read(deviceTokenServiceProvider).registerCurrentToken(force: true),
      );
      unawaited(ref.read(unreadCountProvider.notifier).refresh());
    } catch (_) {
      state = const AsyncData(AuthState.unauthenticated());
      rethrow;
    }
  }

  Future<void> register({
    required String fullName,
    required String email,
    required String password,
    required String facultyId,
    required String departmentId,
  }) async {
    state = const AsyncData(AuthState.authenticating());
    try {
      final tokens = await _repository.register(
        fullName: fullName,
        email: email,
        password: password,
        facultyId: facultyId,
        departmentId: departmentId,
      );

      await _tokenStorage.saveTokens(
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      );

      final enriched = await _enrichAcademicNames(tokens.user);
      state = AsyncData(AuthState.authenticated(enriched));
      unawaited(
        ref.read(deviceTokenServiceProvider).registerCurrentToken(force: true),
      );
      unawaited(ref.read(unreadCountProvider.notifier).refresh());
    } catch (_) {
      state = const AsyncData(AuthState.unauthenticated());
      rethrow;
    }
  }

  Future<void> updateProfile({
    required String fullName,
    String? phone,
  }) async {
    final updated = await _repository.updateMe(
      fullName: fullName,
      phone: phone,
    );
    final enriched = await _enrichAcademicNames(updated);
    state = AsyncData(AuthState.authenticated(enriched));
  }

  Future<String> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    final message = await _repository.changePassword(
      currentPassword: currentPassword,
      newPassword: newPassword,
    );
    await _forceUnauthenticated();
    return message;
  }

  Future<void> logout() async {
    await ref.read(deviceTokenServiceProvider).unregisterBeforeLogout();
    try {
      final refreshToken = await _tokenStorage.getRefreshToken();
      if (refreshToken != null && refreshToken.isNotEmpty) {
        await _repository.logout(refreshToken);
      }
    } catch (_) {
      // Best-effort revocation
    } finally {
      await _forceUnauthenticated();
    }
  }

  Future<void> logoutAll() async {
    await ref.read(deviceTokenServiceProvider).unregisterBeforeLogout();
    try {
      await _repository.logoutAll();
    } catch (_) {
      // Best-effort revocation
    } finally {
      await _forceUnauthenticated();
    }
  }

  Future<UserModel> _enrichAcademicNames(UserModel user) async {
    if ((user.facultyName != null && user.departmentName != null) ||
        user.facultyId == null) {
      return user;
    }

    try {
      final faculties = await _repository.getFaculties();
      final faculty = faculties.where((f) => f.id == user.facultyId).firstOrNull;
      String? departmentName = user.departmentName;

      if (departmentName == null && user.departmentId != null) {
        final departments = await _repository.getDepartmentsByFaculty(
          user.facultyId!,
        );
        departmentName = departments
            .where((d) => d.id == user.departmentId)
            .firstOrNull
            ?.name;
      }

      return user.copyWith(
        facultyName: faculty?.name ?? user.facultyName,
        departmentName: departmentName,
      );
    } catch (_) {
      return user;
    }
  }
}
