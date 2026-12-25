import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:srms_student/features/auth/domain/models/user_model.dart';

part 'auth_state.freezed.dart';

@freezed
sealed class AuthState with _$AuthState {
  const factory AuthState.unauthenticated() = AuthUnauthenticated;
  const factory AuthState.authenticating() = AuthAuthenticating;
  const factory AuthState.authenticated(UserModel user) = AuthAuthenticated;
}
