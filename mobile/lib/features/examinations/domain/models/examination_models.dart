// ignore_for_file: constant_identifier_names
import 'package:freezed_annotation/freezed_annotation.dart';

part 'examination_models.freezed.dart';

enum ExamType {
  MIDTERM,
  FINAL,
  SUPPLEMENTARY,
  QUIZ,
  OTHER;

  String get displayLabel => switch (this) {
        ExamType.MIDTERM => 'Midterm',
        ExamType.FINAL => 'Final',
        ExamType.SUPPLEMENTARY => 'Supplementary',
        ExamType.QUIZ => 'Quiz',
        ExamType.OTHER => 'Other',
      };

  static ExamType fromJsonValue(String? raw) {
    return ExamType.values.firstWhere(
      (e) => e.name == (raw ?? '').toUpperCase(),
      orElse: () => ExamType.OTHER,
    );
  }
}

@freezed
abstract class ExamYear with _$ExamYear {
  const factory ExamYear({
    required int year,
    required int count,
  }) = _ExamYear;

  factory ExamYear.fromJson(Map<String, dynamic> json) {
    return ExamYear(
      year: (json['year'] as num).toInt(),
      count: (json['count'] as num).toInt(),
    );
  }
}

@freezed
abstract class ExamCourseInfo with _$ExamCourseInfo {
  const factory ExamCourseInfo({
    required String id,
    required String name,
    required String code,
  }) = _ExamCourseInfo;

  factory ExamCourseInfo.fromJson(Map<String, dynamic> json) {
    return ExamCourseInfo(
      id: (json['id'] ?? json['courseId'] ?? '') as String,
      name: (json['name'] ?? json['courseName'] ?? '') as String,
      code: (json['code'] ?? json['courseCode'] ?? '') as String,
    );
  }
}

@freezed
abstract class ExamCourseGroup with _$ExamCourseGroup {
  const factory ExamCourseGroup({
    required ExamCourseInfo course,
    required int count,
  }) = _ExamCourseGroup;

  factory ExamCourseGroup.fromJson(Map<String, dynamic> json) {
    final nestedCourse = json['course'] as Map<String, dynamic>?;
    final course = nestedCourse != null
        ? ExamCourseInfo.fromJson(nestedCourse)
        : ExamCourseInfo.fromJson(json);

    return ExamCourseGroup(
      course: course,
      count: (json['count'] as num).toInt(),
    );
  }
}

@freezed
abstract class Examination with _$Examination {
  const Examination._();

  const factory Examination({
    required String id,
    required String title,
    required ExamCourseInfo course,
    required int year,
    int? semester,
    required ExamType type,
    required String fileKind,
    int? sizeBytes,
    String? viewMimeType,
    DateTime? createdAt,
  }) = _Examination;

  factory Examination.fromJson(Map<String, dynamic> json) {
    final nestedCourse = json['course'] as Map<String, dynamic>?;
    final course = nestedCourse != null
        ? ExamCourseInfo.fromJson(nestedCourse)
        : ExamCourseInfo.fromJson(json);

    final rawSize = json['viewSizeBytes'] ?? json['sizeBytes'];
    final parsedSize = switch (rawSize) {
      int v => v,
      num v => v.toInt(),
      String v => int.tryParse(v),
      _ => null,
    };

    return Examination(
      id: json['id'] as String,
      title: json['title'] as String,
      course: course,
      year: (json['year'] as num).toInt(),
      semester: (json['semester'] as num?)?.toInt(),
      type: ExamType.fromJsonValue(json['type'] as String?),
      fileKind: (json['fileKind'] as String?) ?? 'DOCUMENT',
      sizeBytes: parsedSize,
      viewMimeType: json['viewMimeType'] as String?,
      createdAt: json['createdAt'] != null
          ? DateTime.tryParse(json['createdAt'] as String)
          : null,
    );
  }
}
