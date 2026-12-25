// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'resource_access_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_ResourceAccessModel _$ResourceAccessModelFromJson(Map<String, dynamic> json) =>
    _ResourceAccessModel(
      url: json['url'] as String,
      expiresAt: DateTime.parse(json['expiresAt'] as String),
      kind: json['kind'] as String,
      mimeType: json['mimeType'] as String,
    );

Map<String, dynamic> _$ResourceAccessModelToJson(
  _ResourceAccessModel instance,
) => <String, dynamic>{
  'url': instance.url,
  'expiresAt': instance.expiresAt.toIso8601String(),
  'kind': instance.kind,
  'mimeType': instance.mimeType,
};
