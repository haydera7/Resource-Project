import 'package:freezed_annotation/freezed_annotation.dart';

part 'resource_access_model.freezed.dart';
part 'resource_access_model.g.dart';

@freezed
abstract class ResourceAccessModel with _$ResourceAccessModel {
  const ResourceAccessModel._();

  const factory ResourceAccessModel({
    required String url,
    required DateTime expiresAt,
    required String kind,
    required String mimeType,
  }) = _ResourceAccessModel;

  factory ResourceAccessModel.fromJson(Map<String, dynamic> json) =>
      _$ResourceAccessModelFromJson(json);

  bool get isExpired => DateTime.now().isAfter(expiresAt);
}
