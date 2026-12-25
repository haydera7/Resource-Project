import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:srms_student/features/auth/domain/models/auth_state.dart';
import 'package:srms_student/features/auth/presentation/controllers/auth_controller.dart';
import 'package:srms_student/main.dart';

class _FakeUnauthenticatedController extends AuthController {
  @override
  Future<AuthState> build() async => const AuthState.unauthenticated();
}

void main() {
  testWidgets('App routes unauthenticated user to LoginScreen', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          authControllerProvider.overrideWith(
            _FakeUnauthenticatedController.new,
          ),
        ],
        child: const SrmsStudentApp(),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Welcome to JU SRMS'), findsOneWidget);
    expect(find.text('Sign In'), findsOneWidget);
  });
}
