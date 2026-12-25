// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'user_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_UserModel _$UserModelFromJson(Map<String, dynamic> json) => _UserModel(
  id: json['id'] as String,
  fullName: json['fullName'] as String,
  email: json['email'] as String,
  phone: json['phone'] as String?,
  role: json['role'] as String,
  status: json['status'] as String,
  facultyId: json['facultyId'] as String?,
  departmentId: json['departmentId'] as String?,
  facultyName: json['facultyName'] as String?,
  departmentName: json['departmentName'] as String?,
);

Map<String, dynamic> _$UserModelToJson(_UserModel instance) =>
    <String, dynamic>{
      'id': instance.id,
      'fullName': instance.fullName,
      'email': instance.email,
      'phone': instance.phone,
      'role': instance.role,
      'status': instance.status,
      'facultyId': instance.facultyId,
      'departmentId': instance.departmentId,
      'facultyName': instance.facultyName,
      'departmentName': instance.departmentName,
    };
