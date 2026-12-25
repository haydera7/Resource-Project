import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:srms_student/core/config/app_flavor.dart';
import 'package:srms_student/core/error/failure.dart';
import 'package:srms_student/core/storage/token_storage_service.dart';

typedef UnauthorizedHook = Future<String?> Function();

final dioClientProvider = Provider<DioClient>((ref) {
  final tokenStorage = ref.watch(tokenStorageServiceProvider);
  return DioClient(
    baseUrl: EnvConfig.current.apiBaseUrl,
    tokenStorage: tokenStorage,
  );
});

class ApiException implements Exception {
  const ApiException(this.failure);
  final Failure failure;

  @override
  String toString() => failure.displayMessage;
}

class DioClient {
  DioClient({
    required String baseUrl,
    required this._tokenStorage,
    this._onUnauthorized,
  }) {
    _dio = Dio(
      BaseOptions(
        baseUrl: baseUrl,
        connectTimeout: const Duration(seconds: 20),
        receiveTimeout: const Duration(seconds: 30),
        sendTimeout: const Duration(seconds: 30),
        headers: const <String, dynamic>{
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      ),
    );

    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: _handleRequest,
        onError: _handleError,
      ),
    );
  }

  late final Dio _dio;
  final TokenStorageService _tokenStorage;
  UnauthorizedHook? _onUnauthorized;

  /// Hook point wired by the auth module to refresh tokens or log out on 401.
  void setUnauthorizedHook(UnauthorizedHook? hook) {
    _onUnauthorized = hook;
  }

  Future<void> _handleRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    final token = await _tokenStorage.getAccessToken();
    if (token != null && token.isNotEmpty) {
      options.headers['Authorization'] = 'Bearer $token';
    }

    // Allow Dio to set multipart/form-data boundary automatically for FormData.
    if (options.data is FormData) {
      options.headers.remove('Content-Type');
    }

    handler.next(options);
  }

  Future<void> _handleError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final statusCode = err.response?.statusCode;
    final alreadyRetried = err.requestOptions.extra['_retried'] == true;

    if (statusCode == 401 && !alreadyRetried && _onUnauthorized != null) {
      final newToken = await _onUnauthorized!();
      if (newToken != null && newToken.isNotEmpty) {
        final retryOptions = err.requestOptions;
        retryOptions.extra['_retried'] = true;
        retryOptions.headers['Authorization'] = 'Bearer $newToken';
        try {
          final response = await _dio.fetch<dynamic>(retryOptions);
          handler.resolve(response);
          return;
        } on DioException catch (retryErr) {
          handler.reject(retryErr);
          return;
        }
      }
    }

    handler.next(err);
  }

  Failure normalizeError(Object error) {
    if (error is ApiException) return error.failure;
    if (error is Failure) return error;

    if (error is DioException) {
      if (error.error is ApiException) {
        return (error.error! as ApiException).failure;
      }

      switch (error.type) {
        case DioExceptionType.connectionTimeout:
        case DioExceptionType.sendTimeout:
        case DioExceptionType.receiveTimeout:
          return const Failure.network(
            message: 'The request timed out. Please try again.',
          );
        case DioExceptionType.connectionError:
          return const Failure.network(
            message:
                'No internet connection. Please check your network and try again.',
          );
        case DioExceptionType.badResponse:
          return _parseBackendError(error.response);
        case DioExceptionType.transformTimeout:
        case DioExceptionType.cancel:
        case DioExceptionType.badCertificate:
        case DioExceptionType.unknown:
          return Failure.unknown(
            message: error.message ?? 'An unexpected network error occurred.',
          );
      }
    }

    return const Failure.unknown();
  }

  Failure _parseBackendError(Response<dynamic>? response) {
    final statusCode = response?.statusCode;
    final data = response?.data;

    if (statusCode == 401) {
      return const Failure.unauthorized();
    }

    if (data is Map<String, dynamic>) {
      final rawMessage = data['message'];
      final errorName =
          (data['code'] ?? data['errorCode'] ?? data['error']) as String?;
      final details = data['details'] is Map<String, dynamic>
          ? data['details'] as Map<String, dynamic>
          : null;

      if (rawMessage is List) {
        final validationDetails = rawMessage.map((e) => e.toString()).toList();
        return Failure.validation(
          message: validationDetails.isNotEmpty
              ? validationDetails.first
              : 'Validation failed',
          details: validationDetails,
        );
      }

      if (rawMessage is String && rawMessage.isNotEmpty) {
        if (statusCode == 400 || statusCode == 422) {
          return Failure.validation(message: rawMessage);
        }
        return Failure.server(
          message: rawMessage,
          statusCode: statusCode,
          errorCode: errorName,
          details: details,
        );
      }
    }

    return Failure.server(
      message: 'Server returned an error (${statusCode ?? 'unknown'}).',
      statusCode: statusCode,
    );
  }

  Future<Response<T>> get<T>(
    String path, {
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      return await _dio.get<T>(
        path,
        queryParameters: queryParameters,
        options: options,
      );
    } on DioException catch (e) {
      throw ApiException(normalizeError(e));
    }
  }

  Future<Response<T>> post<T>(
    String path, {
    Object? data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      return await _dio.post<T>(
        path,
        data: data,
        queryParameters: queryParameters,
        options: options,
      );
    } on DioException catch (e) {
      throw ApiException(normalizeError(e));
    }
  }

  Future<Response<T>> postMultipart<T>(
    String path, {
    required FormData formData,
    ProgressCallback? onSendProgress,
    Options? options,
  }) async {
    try {
      return await _dio.post<T>(
        path,
        data: formData,
        onSendProgress: onSendProgress,
        options: options,
      );
    } on DioException catch (e) {
      throw ApiException(normalizeError(e));
    }
  }

  Future<Response<T>> patch<T>(
    String path, {
    Object? data,
    Options? options,
  }) async {
    try {
      return await _dio.patch<T>(path, data: data, options: options);
    } on DioException catch (e) {
      throw ApiException(normalizeError(e));
    }
  }

  Future<Response<T>> delete<T>(
    String path, {
    Object? data,
    Options? options,
  }) async {
    try {
      return await _dio.delete<T>(path, data: data, options: options);
    } on DioException catch (e) {
      throw ApiException(normalizeError(e));
    }
  }
}
