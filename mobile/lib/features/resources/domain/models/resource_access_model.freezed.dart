// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'resource_access_model.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$ResourceAccessModel {

 String get url; DateTime get expiresAt; String get kind; String get mimeType;
/// Create a copy of ResourceAccessModel
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ResourceAccessModelCopyWith<ResourceAccessModel> get copyWith => _$ResourceAccessModelCopyWithImpl<ResourceAccessModel>(this as ResourceAccessModel, _$identity);

  /// Serializes this ResourceAccessModel to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ResourceAccessModel;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ResourceAccessModel&&(identical(other.url, _this.url) || other.url == _this.url)&&(identical(other.expiresAt, _this.expiresAt) || other.expiresAt == _this.expiresAt)&&(identical(other.kind, _this.kind) || other.kind == _this.kind)&&(identical(other.mimeType, _this.mimeType) || other.mimeType == _this.mimeType));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ResourceAccessModel;
  return Object.hash(runtimeType,_this.url,_this.expiresAt,_this.kind,_this.mimeType);
}

@override
String toString() {
  final _this = this as ResourceAccessModel;
  return 'ResourceAccessModel(url: ${_this.url}, expiresAt: ${_this.expiresAt}, kind: ${_this.kind}, mimeType: ${_this.mimeType})';
}


}

/// @nodoc
abstract mixin class $ResourceAccessModelCopyWith<$Res>  {
  factory $ResourceAccessModelCopyWith(ResourceAccessModel value, $Res Function(ResourceAccessModel) _then) = _$ResourceAccessModelCopyWithImpl;
@useResult
$Res call({
 String url, DateTime expiresAt, String kind, String mimeType
});




}
/// @nodoc
class _$ResourceAccessModelCopyWithImpl<$Res>
    implements $ResourceAccessModelCopyWith<$Res> {
  _$ResourceAccessModelCopyWithImpl(this._self, this._then);

  final ResourceAccessModel _self;
  final $Res Function(ResourceAccessModel) _then;

/// Create a copy of ResourceAccessModel
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? url = null,Object? expiresAt = null,Object? kind = null,Object? mimeType = null,}) {
  return _then(ResourceAccessModel(
url: null == url ? _self.url : url // ignore: cast_nullable_to_non_nullable
as String,expiresAt: null == expiresAt ? _self.expiresAt : expiresAt // ignore: cast_nullable_to_non_nullable
as DateTime,kind: null == kind ? _self.kind : kind // ignore: cast_nullable_to_non_nullable
as String,mimeType: null == mimeType ? _self.mimeType : mimeType // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [ResourceAccessModel].
extension ResourceAccessModelPatterns on ResourceAccessModel {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ResourceAccessModel value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ResourceAccessModel() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ResourceAccessModel value)  $default,){
final _that = this;
switch (_that) {
case _ResourceAccessModel():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ResourceAccessModel value)?  $default,){
final _that = this;
switch (_that) {
case _ResourceAccessModel() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String url,  DateTime expiresAt,  String kind,  String mimeType)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ResourceAccessModel() when $default != null:
return $default(_that.url,_that.expiresAt,_that.kind,_that.mimeType);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String url,  DateTime expiresAt,  String kind,  String mimeType)  $default,) {final _that = this;
switch (_that) {
case _ResourceAccessModel():
return $default(_that.url,_that.expiresAt,_that.kind,_that.mimeType);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String url,  DateTime expiresAt,  String kind,  String mimeType)?  $default,) {final _that = this;
switch (_that) {
case _ResourceAccessModel() when $default != null:
return $default(_that.url,_that.expiresAt,_that.kind,_that.mimeType);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ResourceAccessModel extends ResourceAccessModel {
  const _ResourceAccessModel({required this.url, required this.expiresAt, required this.kind, required this.mimeType}): super._();
  factory _ResourceAccessModel.fromJson(Map<String, dynamic> json) => _$ResourceAccessModelFromJson(json);

@override final  String url;
@override final  DateTime expiresAt;
@override final  String kind;
@override final  String mimeType;

/// Create a copy of ResourceAccessModel
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ResourceAccessModelCopyWith<_ResourceAccessModel> get copyWith => __$ResourceAccessModelCopyWithImpl<_ResourceAccessModel>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ResourceAccessModelToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ResourceAccessModel&&(identical(other.url, url) || other.url == url)&&(identical(other.expiresAt, expiresAt) || other.expiresAt == expiresAt)&&(identical(other.kind, kind) || other.kind == kind)&&(identical(other.mimeType, mimeType) || other.mimeType == mimeType));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,url,expiresAt,kind,mimeType);
}

@override
String toString() {
    return 'ResourceAccessModel(url: $url, expiresAt: $expiresAt, kind: $kind, mimeType: $mimeType)';
}


}

/// @nodoc
abstract mixin class _$ResourceAccessModelCopyWith<$Res> implements $ResourceAccessModelCopyWith<$Res> {
  factory _$ResourceAccessModelCopyWith(_ResourceAccessModel value, $Res Function(_ResourceAccessModel) _then) = __$ResourceAccessModelCopyWithImpl;
@override @useResult
$Res call({
 String url, DateTime expiresAt, String kind, String mimeType
});




}
/// @nodoc
class __$ResourceAccessModelCopyWithImpl<$Res>
    implements _$ResourceAccessModelCopyWith<$Res> {
  __$ResourceAccessModelCopyWithImpl(this._self, this._then);

  final _ResourceAccessModel _self;
  final $Res Function(_ResourceAccessModel) _then;

/// Create a copy of ResourceAccessModel
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? url = null,Object? expiresAt = null,Object? kind = null,Object? mimeType = null,}) {
  return _then(_ResourceAccessModel(
url: null == url ? _self.url : url // ignore: cast_nullable_to_non_nullable
as String,expiresAt: null == expiresAt ? _self.expiresAt : expiresAt // ignore: cast_nullable_to_non_nullable
as DateTime,kind: null == kind ? _self.kind : kind // ignore: cast_nullable_to_non_nullable
as String,mimeType: null == mimeType ? _self.mimeType : mimeType // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}

// dart format on
