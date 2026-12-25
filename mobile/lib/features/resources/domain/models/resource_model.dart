import 'package:freezed_annotation/freezed_annotation.dart';

part 'resource_model.freezed.dart';

@freezed
abstract class ResourceModel with _$ResourceModel {
  const ResourceModel._();

  const factory ResourceModel({
    required String id,
    required String title,
    String? description,
    required String categoryId,
    String? categoryName,
    int? semester,
    required String fileKind,
    int? sizeBytes,
    String? viewMimeType,
    DateTime? publishedAt,
  }) = _ResourceModel;

  factory ResourceModel.fromJson(Map<String, dynamic> json) {
    final nestedCategory = json['category'] as Map<String, dynamic>?;
    final rawSize = json['viewSizeBytes'] ?? json['sizeBytes'];
    final parsedSize = switch (rawSize) {
      int v => v,
      String v => int.tryParse(v),
      _ => null,
    };

    return ResourceModel(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      categoryId:
          (json['categoryId'] as String?) ??
          (nestedCategory?['id'] as String? ?? ''),
      categoryName: nestedCategory?['name'] as String?,
      semester: json['semester'] as int?,
      fileKind: json['fileKind'] as String,
      sizeBytes: parsedSize,
      viewMimeType: json['viewMimeType'] as String?,
      publishedAt: json['publishedAt'] != null
          ? DateTime.tryParse(json['publishedAt'] as String)
          : null,
    );
  }
}
