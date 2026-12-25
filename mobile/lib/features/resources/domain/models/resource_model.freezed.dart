// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'resource_model.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$ResourceModel {

 String get id; String get title; String? get description; String get categoryId; String? get categoryName; int? get semester; String get fileKind; int? get sizeBytes; String? get viewMimeType; DateTime? get publishedAt;
/// Create a copy of ResourceModel
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ResourceModelCopyWith<ResourceModel> get copyWith => _$ResourceModelCopyWithImpl<ResourceModel>(this as ResourceModel, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as ResourceModel;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ResourceModel&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.title, _this.title) || other.title == _this.title)&&(identical(other.description, _this.description) || other.description == _this.description)&&(identical(other.categoryId, _this.categoryId) || other.categoryId == _this.categoryId)&&(identical(other.categoryName, _this.categoryName) || other.categoryName == _this.categoryName)&&(identical(other.semester, _this.semester) || other.semester == _this.semester)&&(identical(other.fileKind, _this.fileKind) || other.fileKind == _this.fileKind)&&(identical(other.sizeBytes, _this.sizeBytes) || other.sizeBytes == _this.sizeBytes)&&(identical(other.viewMimeType, _this.viewMimeType) || other.viewMimeType == _this.viewMimeType)&&(identical(other.publishedAt, _this.publishedAt) || other.publishedAt == _this.publishedAt));
}


@override
int get hashCode {
  final _this = this as ResourceModel;
  return Object.hash(runtimeType,_this.id,_this.title,_this.description,_this.categoryId,_this.categoryName,_this.semester,_this.fileKind,_this.sizeBytes,_this.viewMimeType,_this.publishedAt);
}

@override
String toString() {
  final _this = this as ResourceModel;
  return 'ResourceModel(id: ${_this.id}, title: ${_this.title}, description: ${_this.description}, categoryId: ${_this.categoryId}, categoryName: ${_this.categoryName}, semester: ${_this.semester}, fileKind: ${_this.fileKind}, sizeBytes: ${_this.sizeBytes}, viewMimeType: ${_this.viewMimeType}, publishedAt: ${_this.publishedAt})';
}


}

/// @nodoc
abstract mixin class $ResourceModelCopyWith<$Res>  {
  factory $ResourceModelCopyWith(ResourceModel value, $Res Function(ResourceModel) _then) = _$ResourceModelCopyWithImpl;
@useResult
$Res call({
 String id, String title, String? description, String categoryId, String? categoryName, int? semester, String fileKind, int? sizeBytes, String? viewMimeType, DateTime? publishedAt
});




}
/// @nodoc
class _$ResourceModelCopyWithImpl<$Res>
    implements $ResourceModelCopyWith<$Res> {
  _$ResourceModelCopyWithImpl(this._self, this._then);

  final ResourceModel _self;
  final $Res Function(ResourceModel) _then;

/// Create a copy of ResourceModel
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? title = null,Object? description = freezed,Object? categoryId = null,Object? categoryName = freezed,Object? semester = freezed,Object? fileKind = null,Object? sizeBytes = freezed,Object? viewMimeType = freezed,Object? publishedAt = freezed,}) {
  return _then(ResourceModel(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,categoryId: null == categoryId ? _self.categoryId : categoryId // ignore: cast_nullable_to_non_nullable
as String,categoryName: freezed == categoryName ? _self.categoryName : categoryName // ignore: cast_nullable_to_non_nullable
as String?,semester: freezed == semester ? _self.semester : semester // ignore: cast_nullable_to_non_nullable
as int?,fileKind: null == fileKind ? _self.fileKind : fileKind // ignore: cast_nullable_to_non_nullable
as String,sizeBytes: freezed == sizeBytes ? _self.sizeBytes : sizeBytes // ignore: cast_nullable_to_non_nullable
as int?,viewMimeType: freezed == viewMimeType ? _self.viewMimeType : viewMimeType // ignore: cast_nullable_to_non_nullable
as String?,publishedAt: freezed == publishedAt ? _self.publishedAt : publishedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}

}


/// Adds pattern-matching-related methods to [ResourceModel].
extension ResourceModelPatterns on ResourceModel {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ResourceModel value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ResourceModel() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ResourceModel value)  $default,){
final _that = this;
switch (_that) {
case _ResourceModel():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ResourceModel value)?  $default,){
final _that = this;
switch (_that) {
case _ResourceModel() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String title,  String? description,  String categoryId,  String? categoryName,  int? semester,  String fileKind,  int? sizeBytes,  String? viewMimeType,  DateTime? publishedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ResourceModel() when $default != null:
return $default(_that.id,_that.title,_that.description,_that.categoryId,_that.categoryName,_that.semester,_that.fileKind,_that.sizeBytes,_that.viewMimeType,_that.publishedAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String title,  String? description,  String categoryId,  String? categoryName,  int? semester,  String fileKind,  int? sizeBytes,  String? viewMimeType,  DateTime? publishedAt)  $default,) {final _that = this;
switch (_that) {
case _ResourceModel():
return $default(_that.id,_that.title,_that.description,_that.categoryId,_that.categoryName,_that.semester,_that.fileKind,_that.sizeBytes,_that.viewMimeType,_that.publishedAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String title,  String? description,  String categoryId,  String? categoryName,  int? semester,  String fileKind,  int? sizeBytes,  String? viewMimeType,  DateTime? publishedAt)?  $default,) {final _that = this;
switch (_that) {
case _ResourceModel() when $default != null:
return $default(_that.id,_that.title,_that.description,_that.categoryId,_that.categoryName,_that.semester,_that.fileKind,_that.sizeBytes,_that.viewMimeType,_that.publishedAt);case _:
  return null;

}
}

}

/// @nodoc


class _ResourceModel extends ResourceModel {
  const _ResourceModel({required this.id, required this.title, this.description, required this.categoryId, this.categoryName, this.semester, required this.fileKind, this.sizeBytes, this.viewMimeType, this.publishedAt}): super._();
  

@override final  String id;
@override final  String title;
@override final  String? description;
@override final  String categoryId;
@override final  String? categoryName;
@override final  int? semester;
@override final  String fileKind;
@override final  int? sizeBytes;
@override final  String? viewMimeType;
@override final  DateTime? publishedAt;

/// Create a copy of ResourceModel
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ResourceModelCopyWith<_ResourceModel> get copyWith => __$ResourceModelCopyWithImpl<_ResourceModel>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ResourceModel&&(identical(other.id, id) || other.id == id)&&(identical(other.title, title) || other.title == title)&&(identical(other.description, description) || other.description == description)&&(identical(other.categoryId, categoryId) || other.categoryId == categoryId)&&(identical(other.categoryName, categoryName) || other.categoryName == categoryName)&&(identical(other.semester, semester) || other.semester == semester)&&(identical(other.fileKind, fileKind) || other.fileKind == fileKind)&&(identical(other.sizeBytes, sizeBytes) || other.sizeBytes == sizeBytes)&&(identical(other.viewMimeType, viewMimeType) || other.viewMimeType == viewMimeType)&&(identical(other.publishedAt, publishedAt) || other.publishedAt == publishedAt));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,title,description,categoryId,categoryName,semester,fileKind,sizeBytes,viewMimeType,publishedAt);
}

@override
String toString() {
    return 'ResourceModel(id: $id, title: $title, description: $description, categoryId: $categoryId, categoryName: $categoryName, semester: $semester, fileKind: $fileKind, sizeBytes: $sizeBytes, viewMimeType: $viewMimeType, publishedAt: $publishedAt)';
}


}

/// @nodoc
abstract mixin class _$ResourceModelCopyWith<$Res> implements $ResourceModelCopyWith<$Res> {
  factory _$ResourceModelCopyWith(_ResourceModel value, $Res Function(_ResourceModel) _then) = __$ResourceModelCopyWithImpl;
@override @useResult
$Res call({
 String id, String title, String? description, String categoryId, String? categoryName, int? semester, String fileKind, int? sizeBytes, String? viewMimeType, DateTime? publishedAt
});




}
/// @nodoc
class __$ResourceModelCopyWithImpl<$Res>
    implements _$ResourceModelCopyWith<$Res> {
  __$ResourceModelCopyWithImpl(this._self, this._then);

  final _ResourceModel _self;
  final $Res Function(_ResourceModel) _then;

/// Create a copy of ResourceModel
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? title = null,Object? description = freezed,Object? categoryId = null,Object? categoryName = freezed,Object? semester = freezed,Object? fileKind = null,Object? sizeBytes = freezed,Object? viewMimeType = freezed,Object? publishedAt = freezed,}) {
  return _then(_ResourceModel(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,categoryId: null == categoryId ? _self.categoryId : categoryId // ignore: cast_nullable_to_non_nullable
as String,categoryName: freezed == categoryName ? _self.categoryName : categoryName // ignore: cast_nullable_to_non_nullable
as String?,semester: freezed == semester ? _self.semester : semester // ignore: cast_nullable_to_non_nullable
as int?,fileKind: null == fileKind ? _self.fileKind : fileKind // ignore: cast_nullable_to_non_nullable
as String,sizeBytes: freezed == sizeBytes ? _self.sizeBytes : sizeBytes // ignore: cast_nullable_to_non_nullable
as int?,viewMimeType: freezed == viewMimeType ? _self.viewMimeType : viewMimeType // ignore: cast_nullable_to_non_nullable
as String?,publishedAt: freezed == publishedAt ? _self.publishedAt : publishedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}


}

// dart format on
