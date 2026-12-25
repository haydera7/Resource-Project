import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/storage/token_storage_service.dart';
import 'package:srms_student/features/auth/data/repositories/auth_repository_impl.dart';
import 'package:srms_student/features/auth/domain/models/auth_tokens_model.dart';
import 'package:srms_student/features/auth/domain/models/department_model.dart';
import 'package:srms_student/features/auth/domain/models/faculty_model.dart';
import 'package:srms_student/features/auth/domain/models/user_model.dart';
import 'package:srms_student/features/auth/domain/repositories/auth_repository.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';

class _FakeTokenStorage extends TokenStorageService {
  String? accessToken;
  String? refreshToken;
  int clearCalls = 0;

  @override
  Future<void> saveTokens({
    required String accessToken,
    String? refreshToken,
  }) async {
    this.accessToken = accessToken;
    if (refreshToken != null) this.refreshToken = refreshToken;
  }

  @override
  Future<String?> getAccessToken() async => accessToken;

  @override
  Future<String?> getRefreshToken() async => refreshToken;

  @override
  Future<bool> hasTokens() async =>
      accessToken != null && accessToken!.isNotEmpty;

  @override
  Future<void> clearTokens() async {
    clearCalls += 1;
    accessToken = null;
    refreshToken = null;
  }
}

class _FakeAuthRepository implements AuthRepository {
  int refreshCalls = 0;
  bool refreshShouldFail = false;
  AuthTokensModel? loginResponse;
  UserModel? meResponse;

  @override
  Future<AuthTokensModel> login({
    required String email,
    required String password,
  }) async {
    return loginResponse!;
  }

  @override
  Future<AuthTokensModel> refresh(String refreshToken) async {
    refreshCalls += 1;
    await Future<void>.delayed(const Duration(milliseconds: 20));
    if (refreshShouldFail) {
      throw Exception('Refresh failed');
    }
    return AuthTokensModel(
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
      user: meResponse!,
    );
  }

  @override
  Future<UserModel> getMe() async => meResponse!;

  @override
  Future<List<FacultyModel>> getFaculties() async => const [];

  @override
  Future<List<DepartmentModel>> getDepartmentsByFaculty(String facultyId) async =>
      const [];

  @override
  Future<AuthTokensModel> register({
    required String fullName,
    required String email,
    required String password,
    required String facultyId,
    required String departmentId,
  }) =>
      throw UnimplementedError();

  @override
  Future<void> logout(String refreshToken) async {}

  @override
  Future<void> logoutAll() async {}

  @override
  Future<String> forgotPassword(String email) async => '';

  @override
  Future<String> resetPassword({
    required String email,
    required String code,
    required String newPassword,
  }) async =>
      '';

  @override
  Future<String> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async =>
      '';

  @override
  Future<UserModel> updateMe({required String fullName, String? phone}) async =>
      meResponse!;
}

void main() {
  const studentUser = UserModel(
    id: 'stu-1',
    fullName: 'Abebe',
    email: 'abebe@ju.edu.et',
    role: 'STUDENT',
    status: 'ACTIVE',
  );

  const adminUser = UserModel(
    id: 'adm-1',
    fullName: 'Admin',
    email: 'admin@ju.edu.et',
    role: 'ADMIN',
    status: 'ACTIVE',
  );

  test('rejects ADMIN login and does not store tokens', () async {
    final storage = _FakeTokenStorage();
    final repo = _FakeAuthRepository()
      ..loginResponse = const AuthTokensModel(
        accessToken: 'tok',
        refreshToken: 'ref',
        user: adminUser,
      );

    final container = ProviderContainer(
      overrides: [
        tokenStorageServiceProvider.overrideWithValue(storage),
        authRepositoryProvider.overrideWithValue(repo),
      ],
    );
    addTearDown(container.dispose);

    await container.read(authControllerProvider.future);

    await expectLater(
      container
          .read(authControllerProvider.notifier)
          .login(email: 'admin@ju.edu.et', password: 'Password1'),
      throwsA(
        isA<ApiException>().having(
          (e) => e.failure.displayMessage,
          'message',
          'Admins use the web app',
        ),
      ),
    );
    expect(storage.accessToken, isNull);
    expect(storage.refreshToken, isNull);
  });

  test('uses single in-flight refresh Future for parallel 401 calls', () async {
    final storage = _FakeTokenStorage()
      ..accessToken = 'old-access'
      ..refreshToken = 'old-refresh';
    final repo = _FakeAuthRepository()..meResponse = studentUser;

    UnauthorizedHook? capturedHook;
    final client = _HookCapturingDioClient(
      tokenStorage: storage,
      onHookSet: (hook) => capturedHook = hook,
    );

    final container = ProviderContainer(
      overrides: [
        tokenStorageServiceProvider.overrideWithValue(storage),
        authRepositoryProvider.overrideWithValue(repo),
        dioClientProvider.overrideWithValue(client),
      ],
    );
    addTearDown(container.dispose);

    await container.read(authControllerProvider.future);
    expect(capturedHook, isNotNull);

    final results = await Future.wait([
      Future<String?>(() => capturedHook!()),
      Future<String?>(() => capturedHook!()),
    ]);

    expect(results, ['new-access', 'new-access']);
    expect(repo.refreshCalls, 1);
    expect(storage.accessToken, 'new-access');
    expect(storage.refreshToken, 'new-refresh');
  });

  test('clears tokens when refresh fails', () async {
    final storage = _FakeTokenStorage()
      ..accessToken = 'old-access'
      ..refreshToken = 'old-refresh';
    final repo = _FakeAuthRepository()
      ..meResponse = studentUser
      ..refreshShouldFail = true;

    UnauthorizedHook? capturedHook;
    final client = _HookCapturingDioClient(
      tokenStorage: storage,
      onHookSet: (hook) => capturedHook = hook,
    );

    final container = ProviderContainer(
      overrides: [
        tokenStorageServiceProvider.overrideWithValue(storage),
        authRepositoryProvider.overrideWithValue(repo),
        dioClientProvider.overrideWithValue(client),
      ],
    );
    addTearDown(container.dispose);

    await container.read(authControllerProvider.future);

    final result = await capturedHook!();
    expect(result, isNull);
    expect(storage.accessToken, isNull);
    expect(storage.refreshToken, isNull);
  });
}

class _HookCapturingDioClient extends DioClient {
  _HookCapturingDioClient({
    required super.tokenStorage,
    required this.onHookSet,
  }) : super(baseUrl: 'http://localhost:3000/api/v1');

  final void Function(UnauthorizedHook? hook) onHookSet;

  @override
  void setUnauthorizedHook(UnauthorizedHook? hook) {
    onHookSet(hook);
    super.setUnauthorizedHook(hook);
  }
}
