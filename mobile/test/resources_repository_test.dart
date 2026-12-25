import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:srms_student/core/network/dio_client.dart';
import 'package:srms_student/core/storage/token_storage_service.dart';
import 'package:srms_student/features/resources/data/datasources/resources_remote_data_source.dart';
import 'package:srms_student/features/resources/data/repositories/resources_repository_impl.dart';
import 'package:srms_student/features/resources/domain/models/resource_access_model.dart';
import 'package:srms_student/features/resources/domain/models/resource_model.dart';

class _FakeRemoteDataSource extends ResourcesRemoteDataSource {
  _FakeRemoteDataSource()
      : super(
          DioClient(
            baseUrl: 'http://localhost:3000/api/v1',
            tokenStorage: TokenStorageService(),
          ),
        );

  int accessCalls = 0;

  @override
  Future<ResourceAccessModel> requestAccess(String id) async {
    accessCalls += 1;
    return ResourceAccessModel(
      url: 'https://signed.local/file-$accessCalls.pdf',
      expiresAt: DateTime.now().add(const Duration(minutes: 5)),
      kind: 'DOCUMENT',
      mimeType: 'application/pdf',
    );
  }
}

void main() {
  test('ResourceModel.fromJson maps flat backend fields and nested category', () {
    final flat = ResourceModel.fromJson({
      'id': 'res-1',
      'title': 'Algorithms',
      'description': 'Intro',
      'categoryId': 'cat-1',
      'semester': 2,
      'fileKind': 'DOCUMENT',
      'viewMimeType': 'application/pdf',
      'viewSizeBytes': 4096,
      'publishedAt': '2026-12-25T10:00:00.000Z',
    });

    expect(flat.categoryId, 'cat-1');
    expect(flat.sizeBytes, 4096);
    expect(flat.semester, 2);

    final nested = ResourceModel.fromJson({
      'id': 'res-2',
      'title': 'Slides',
      'category': {'id': 'cat-2', 'name': 'Presentations'},
      'fileKind': 'PRESENTATION',
      'sizeBytes': 8192,
    });

    expect(nested.categoryId, 'cat-2');
    expect(nested.categoryName, 'Presentations');
    expect(nested.sizeBytes, 8192);
  });

  test('runWithSignedUrlRetry refreshes once when existing URL is expired', () async {
    final remote = _FakeRemoteDataSource();
    final repo = ResourcesRepositoryImpl(remote);

    final expired = ResourceAccessModel(
      url: 'https://signed.local/old.pdf',
      expiresAt: DateTime.now().subtract(const Duration(seconds: 10)),
      kind: 'DOCUMENT',
      mimeType: 'application/pdf',
    );

    final usedUrls = <String>[];
    await repo.runWithSignedUrlRetry<void>(
      'res-1',
      (access) async => usedUrls.add(access.url),
      existing: expired,
    );

    expect(remote.accessCalls, 1);
    expect(usedUrls, ['https://signed.local/file-1.pdf']);
  });

  test('runWithSignedUrlRetry retries once when file host returns 403', () async {
    final remote = _FakeRemoteDataSource();
    final repo = ResourcesRepositoryImpl(remote);

    final valid = ResourceAccessModel(
      url: 'https://signed.local/initial.pdf',
      expiresAt: DateTime.now().add(const Duration(minutes: 5)),
      kind: 'DOCUMENT',
      mimeType: 'application/pdf',
    );

    var attempt = 0;
    final result = await repo.runWithSignedUrlRetry<String>(
      'res-1',
      (access) async {
        attempt += 1;
        if (attempt == 1) {
          throw DioException(
            requestOptions: RequestOptions(path: access.url),
            response: Response(
              requestOptions: RequestOptions(path: access.url),
              statusCode: 403,
            ),
            type: DioExceptionType.badResponse,
          );
        }
        return access.url;
      },
      existing: valid,
    );

    expect(remote.accessCalls, 1);
    expect(result, 'https://signed.local/file-1.pdf');
  });
}
