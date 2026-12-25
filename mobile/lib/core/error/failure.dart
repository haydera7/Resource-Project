import 'package:freezed_annotation/freezed_annotation.dart';

part 'failure.freezed.dart';

@freezed
sealed class Failure with _$Failure {
  const Failure._();

  const factory Failure.server({
    required String message,
    int? statusCode,
    String? errorCode,
    Map<String, dynamic>? details,
  }) = ServerFailure;

  const factory Failure.network({
    @Default('Unable to reach the server. Check your internet connection.')
    String message,
  }) = NetworkFailure;

  const factory Failure.unauthorized({
    @Default('Your session has expired. Please sign in again.') String message,
  }) = UnauthorizedFailure;

  const factory Failure.validation({
    required String message,
    @Default(<String>[]) List<String> details,
  }) = ValidationFailure;

  const factory Failure.unknown({
    @Default('An unexpected error occurred.') String message,
  }) = UnknownFailure;

  String get displayMessage => switch (this) {
        ServerFailure(:final message) => message,
        NetworkFailure(:final message) => message,
        UnauthorizedFailure(:final message) => message,
        ValidationFailure(:final message, :final details) =>
          details.isNotEmpty ? details.join('\n') : message,
        UnknownFailure(:final message) => message,
      };
}
