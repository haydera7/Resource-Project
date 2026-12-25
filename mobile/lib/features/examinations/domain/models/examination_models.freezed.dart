// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'examination_models.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$ExamYear {

 int get year; int get count;
/// Create a copy of ExamYear
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ExamYearCopyWith<ExamYear> get copyWith => _$ExamYearCopyWithImpl<ExamYear>(this as ExamYear, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as ExamYear;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ExamYear&&(identical(other.year, _this.year) || other.year == _this.year)&&(identical(other.count, _this.count) || other.count == _this.count));
}


@override
int get hashCode {
  final _this = this as ExamYear;
  return Object.hash(runtimeType,_this.year,_this.count);
}

@override
String toString() {
  final _this = this as ExamYear;
  return 'ExamYear(year: ${_this.year}, count: ${_this.count})';
}


}

/// @nodoc
abstract mixin class $ExamYearCopyWith<$Res>  {
  factory $ExamYearCopyWith(ExamYear value, $Res Function(ExamYear) _then) = _$ExamYearCopyWithImpl;
@useResult
$Res call({
 int year, int count
});




}
/// @nodoc
class _$ExamYearCopyWithImpl<$Res>
    implements $ExamYearCopyWith<$Res> {
  _$ExamYearCopyWithImpl(this._self, this._then);

  final ExamYear _self;
  final $Res Function(ExamYear) _then;

/// Create a copy of ExamYear
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? year = null,Object? count = null,}) {
  return _then(ExamYear(
year: null == year ? _self.year : year // ignore: cast_nullable_to_non_nullable
as int,count: null == count ? _self.count : count // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [ExamYear].
extension ExamYearPatterns on ExamYear {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ExamYear value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ExamYear() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ExamYear value)  $default,){
final _that = this;
switch (_that) {
case _ExamYear():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ExamYear value)?  $default,){
final _that = this;
switch (_that) {
case _ExamYear() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int year,  int count)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ExamYear() when $default != null:
return $default(_that.year,_that.count);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int year,  int count)  $default,) {final _that = this;
switch (_that) {
case _ExamYear():
return $default(_that.year,_that.count);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int year,  int count)?  $default,) {final _that = this;
switch (_that) {
case _ExamYear() when $default != null:
return $default(_that.year,_that.count);case _:
  return null;

}
}

}

/// @nodoc


class _ExamYear implements ExamYear {
  const _ExamYear({required this.year, required this.count});
  

@override final  int year;
@override final  int count;

/// Create a copy of ExamYear
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ExamYearCopyWith<_ExamYear> get copyWith => __$ExamYearCopyWithImpl<_ExamYear>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ExamYear&&(identical(other.year, year) || other.year == year)&&(identical(other.count, count) || other.count == count));
}


@override
int get hashCode {
    return Object.hash(runtimeType,year,count);
}

@override
String toString() {
    return 'ExamYear(year: $year, count: $count)';
}


}

/// @nodoc
abstract mixin class _$ExamYearCopyWith<$Res> implements $ExamYearCopyWith<$Res> {
  factory _$ExamYearCopyWith(_ExamYear value, $Res Function(_ExamYear) _then) = __$ExamYearCopyWithImpl;
@override @useResult
$Res call({
 int year, int count
});




}
/// @nodoc
class __$ExamYearCopyWithImpl<$Res>
    implements _$ExamYearCopyWith<$Res> {
  __$ExamYearCopyWithImpl(this._self, this._then);

  final _ExamYear _self;
  final $Res Function(_ExamYear) _then;

/// Create a copy of ExamYear
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? year = null,Object? count = null,}) {
  return _then(_ExamYear(
year: null == year ? _self.year : year // ignore: cast_nullable_to_non_nullable
as int,count: null == count ? _self.count : count // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

/// @nodoc
mixin _$ExamCourseInfo {

 String get id; String get name; String get code;
/// Create a copy of ExamCourseInfo
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ExamCourseInfoCopyWith<ExamCourseInfo> get copyWith => _$ExamCourseInfoCopyWithImpl<ExamCourseInfo>(this as ExamCourseInfo, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as ExamCourseInfo;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ExamCourseInfo&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.code, _this.code) || other.code == _this.code));
}


@override
int get hashCode {
  final _this = this as ExamCourseInfo;
  return Object.hash(runtimeType,_this.id,_this.name,_this.code);
}

@override
String toString() {
  final _this = this as ExamCourseInfo;
  return 'ExamCourseInfo(id: ${_this.id}, name: ${_this.name}, code: ${_this.code})';
}


}

/// @nodoc
abstract mixin class $ExamCourseInfoCopyWith<$Res>  {
  factory $ExamCourseInfoCopyWith(ExamCourseInfo value, $Res Function(ExamCourseInfo) _then) = _$ExamCourseInfoCopyWithImpl;
@useResult
$Res call({
 String id, String name, String code
});




}
/// @nodoc
class _$ExamCourseInfoCopyWithImpl<$Res>
    implements $ExamCourseInfoCopyWith<$Res> {
  _$ExamCourseInfoCopyWithImpl(this._self, this._then);

  final ExamCourseInfo _self;
  final $Res Function(ExamCourseInfo) _then;

/// Create a copy of ExamCourseInfo
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? code = null,}) {
  return _then(ExamCourseInfo(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,code: null == code ? _self.code : code // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [ExamCourseInfo].
extension ExamCourseInfoPatterns on ExamCourseInfo {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ExamCourseInfo value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ExamCourseInfo() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ExamCourseInfo value)  $default,){
final _that = this;
switch (_that) {
case _ExamCourseInfo():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ExamCourseInfo value)?  $default,){
final _that = this;
switch (_that) {
case _ExamCourseInfo() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String name,  String code)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ExamCourseInfo() when $default != null:
return $default(_that.id,_that.name,_that.code);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String name,  String code)  $default,) {final _that = this;
switch (_that) {
case _ExamCourseInfo():
return $default(_that.id,_that.name,_that.code);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String name,  String code)?  $default,) {final _that = this;
switch (_that) {
case _ExamCourseInfo() when $default != null:
return $default(_that.id,_that.name,_that.code);case _:
  return null;

}
}

}

/// @nodoc


class _ExamCourseInfo implements ExamCourseInfo {
  const _ExamCourseInfo({required this.id, required this.name, required this.code});
  

@override final  String id;
@override final  String name;
@override final  String code;

/// Create a copy of ExamCourseInfo
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ExamCourseInfoCopyWith<_ExamCourseInfo> get copyWith => __$ExamCourseInfoCopyWithImpl<_ExamCourseInfo>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ExamCourseInfo&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.code, code) || other.code == code));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,name,code);
}

@override
String toString() {
    return 'ExamCourseInfo(id: $id, name: $name, code: $code)';
}


}

/// @nodoc
abstract mixin class _$ExamCourseInfoCopyWith<$Res> implements $ExamCourseInfoCopyWith<$Res> {
  factory _$ExamCourseInfoCopyWith(_ExamCourseInfo value, $Res Function(_ExamCourseInfo) _then) = __$ExamCourseInfoCopyWithImpl;
@override @useResult
$Res call({
 String id, String name, String code
});




}
/// @nodoc
class __$ExamCourseInfoCopyWithImpl<$Res>
    implements _$ExamCourseInfoCopyWith<$Res> {
  __$ExamCourseInfoCopyWithImpl(this._self, this._then);

  final _ExamCourseInfo _self;
  final $Res Function(_ExamCourseInfo) _then;

/// Create a copy of ExamCourseInfo
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? code = null,}) {
  return _then(_ExamCourseInfo(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,code: null == code ? _self.code : code // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}

/// @nodoc
mixin _$ExamCourseGroup {

 ExamCourseInfo get course; int get count;
/// Create a copy of ExamCourseGroup
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ExamCourseGroupCopyWith<ExamCourseGroup> get copyWith => _$ExamCourseGroupCopyWithImpl<ExamCourseGroup>(this as ExamCourseGroup, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as ExamCourseGroup;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ExamCourseGroup&&(identical(other.course, _this.course) || other.course == _this.course)&&(identical(other.count, _this.count) || other.count == _this.count));
}


@override
int get hashCode {
  final _this = this as ExamCourseGroup;
  return Object.hash(runtimeType,_this.course,_this.count);
}

@override
String toString() {
  final _this = this as ExamCourseGroup;
  return 'ExamCourseGroup(course: ${_this.course}, count: ${_this.count})';
}


}

/// @nodoc
abstract mixin class $ExamCourseGroupCopyWith<$Res>  {
  factory $ExamCourseGroupCopyWith(ExamCourseGroup value, $Res Function(ExamCourseGroup) _then) = _$ExamCourseGroupCopyWithImpl;
@useResult
$Res call({
 ExamCourseInfo course, int count
});


$ExamCourseInfoCopyWith<$Res> get course;

}
/// @nodoc
class _$ExamCourseGroupCopyWithImpl<$Res>
    implements $ExamCourseGroupCopyWith<$Res> {
  _$ExamCourseGroupCopyWithImpl(this._self, this._then);

  final ExamCourseGroup _self;
  final $Res Function(ExamCourseGroup) _then;

/// Create a copy of ExamCourseGroup
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? course = null,Object? count = null,}) {
  return _then(ExamCourseGroup(
course: null == course ? _self.course : course // ignore: cast_nullable_to_non_nullable
as ExamCourseInfo,count: null == count ? _self.count : count // ignore: cast_nullable_to_non_nullable
as int,
  ));
}
/// Create a copy of ExamCourseGroup
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ExamCourseInfoCopyWith<$Res> get course {
  
  return $ExamCourseInfoCopyWith<$Res>(_self.course, (value) {
    return _then(_self.copyWith(course: value));
  });
}
}


/// Adds pattern-matching-related methods to [ExamCourseGroup].
extension ExamCourseGroupPatterns on ExamCourseGroup {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ExamCourseGroup value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ExamCourseGroup() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ExamCourseGroup value)  $default,){
final _that = this;
switch (_that) {
case _ExamCourseGroup():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ExamCourseGroup value)?  $default,){
final _that = this;
switch (_that) {
case _ExamCourseGroup() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( ExamCourseInfo course,  int count)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ExamCourseGroup() when $default != null:
return $default(_that.course,_that.count);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( ExamCourseInfo course,  int count)  $default,) {final _that = this;
switch (_that) {
case _ExamCourseGroup():
return $default(_that.course,_that.count);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( ExamCourseInfo course,  int count)?  $default,) {final _that = this;
switch (_that) {
case _ExamCourseGroup() when $default != null:
return $default(_that.course,_that.count);case _:
  return null;

}
}

}

/// @nodoc


class _ExamCourseGroup implements ExamCourseGroup {
  const _ExamCourseGroup({required this.course, required this.count});
  

@override final  ExamCourseInfo course;
@override final  int count;

/// Create a copy of ExamCourseGroup
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ExamCourseGroupCopyWith<_ExamCourseGroup> get copyWith => __$ExamCourseGroupCopyWithImpl<_ExamCourseGroup>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ExamCourseGroup&&(identical(other.course, course) || other.course == course)&&(identical(other.count, count) || other.count == count));
}


@override
int get hashCode {
    return Object.hash(runtimeType,course,count);
}

@override
String toString() {
    return 'ExamCourseGroup(course: $course, count: $count)';
}


}

/// @nodoc
abstract mixin class _$ExamCourseGroupCopyWith<$Res> implements $ExamCourseGroupCopyWith<$Res> {
  factory _$ExamCourseGroupCopyWith(_ExamCourseGroup value, $Res Function(_ExamCourseGroup) _then) = __$ExamCourseGroupCopyWithImpl;
@override @useResult
$Res call({
 ExamCourseInfo course, int count
});


@override $ExamCourseInfoCopyWith<$Res> get course;

}
/// @nodoc
class __$ExamCourseGroupCopyWithImpl<$Res>
    implements _$ExamCourseGroupCopyWith<$Res> {
  __$ExamCourseGroupCopyWithImpl(this._self, this._then);

  final _ExamCourseGroup _self;
  final $Res Function(_ExamCourseGroup) _then;

/// Create a copy of ExamCourseGroup
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? course = null,Object? count = null,}) {
  return _then(_ExamCourseGroup(
course: null == course ? _self.course : course // ignore: cast_nullable_to_non_nullable
as ExamCourseInfo,count: null == count ? _self.count : count // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

/// Create a copy of ExamCourseGroup
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ExamCourseInfoCopyWith<$Res> get course {
  
  return $ExamCourseInfoCopyWith<$Res>(_self.course, (value) {
    return _then(_self.copyWith(course: value));
  });
}
}

/// @nodoc
mixin _$Examination {

 String get id; String get title; ExamCourseInfo get course; int get year; int? get semester; ExamType get type; String get fileKind; int? get sizeBytes; String? get viewMimeType; DateTime? get createdAt;
/// Create a copy of Examination
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ExaminationCopyWith<Examination> get copyWith => _$ExaminationCopyWithImpl<Examination>(this as Examination, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as Examination;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Examination&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.title, _this.title) || other.title == _this.title)&&(identical(other.course, _this.course) || other.course == _this.course)&&(identical(other.year, _this.year) || other.year == _this.year)&&(identical(other.semester, _this.semester) || other.semester == _this.semester)&&(identical(other.type, _this.type) || other.type == _this.type)&&(identical(other.fileKind, _this.fileKind) || other.fileKind == _this.fileKind)&&(identical(other.sizeBytes, _this.sizeBytes) || other.sizeBytes == _this.sizeBytes)&&(identical(other.viewMimeType, _this.viewMimeType) || other.viewMimeType == _this.viewMimeType)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt));
}


@override
int get hashCode {
  final _this = this as Examination;
  return Object.hash(runtimeType,_this.id,_this.title,_this.course,_this.year,_this.semester,_this.type,_this.fileKind,_this.sizeBytes,_this.viewMimeType,_this.createdAt);
}

@override
String toString() {
  final _this = this as Examination;
  return 'Examination(id: ${_this.id}, title: ${_this.title}, course: ${_this.course}, year: ${_this.year}, semester: ${_this.semester}, type: ${_this.type}, fileKind: ${_this.fileKind}, sizeBytes: ${_this.sizeBytes}, viewMimeType: ${_this.viewMimeType}, createdAt: ${_this.createdAt})';
}


}

/// @nodoc
abstract mixin class $ExaminationCopyWith<$Res>  {
  factory $ExaminationCopyWith(Examination value, $Res Function(Examination) _then) = _$ExaminationCopyWithImpl;
@useResult
$Res call({
 String id, String title, ExamCourseInfo course, int year, int? semester, ExamType type, String fileKind, int? sizeBytes, String? viewMimeType, DateTime? createdAt
});


$ExamCourseInfoCopyWith<$Res> get course;

}
/// @nodoc
class _$ExaminationCopyWithImpl<$Res>
    implements $ExaminationCopyWith<$Res> {
  _$ExaminationCopyWithImpl(this._self, this._then);

  final Examination _self;
  final $Res Function(Examination) _then;

/// Create a copy of Examination
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? title = null,Object? course = null,Object? year = null,Object? semester = freezed,Object? type = null,Object? fileKind = null,Object? sizeBytes = freezed,Object? viewMimeType = freezed,Object? createdAt = freezed,}) {
  return _then(Examination(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,course: null == course ? _self.course : course // ignore: cast_nullable_to_non_nullable
as ExamCourseInfo,year: null == year ? _self.year : year // ignore: cast_nullable_to_non_nullable
as int,semester: freezed == semester ? _self.semester : semester // ignore: cast_nullable_to_non_nullable
as int?,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as ExamType,fileKind: null == fileKind ? _self.fileKind : fileKind // ignore: cast_nullable_to_non_nullable
as String,sizeBytes: freezed == sizeBytes ? _self.sizeBytes : sizeBytes // ignore: cast_nullable_to_non_nullable
as int?,viewMimeType: freezed == viewMimeType ? _self.viewMimeType : viewMimeType // ignore: cast_nullable_to_non_nullable
as String?,createdAt: freezed == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}
/// Create a copy of Examination
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ExamCourseInfoCopyWith<$Res> get course {
  
  return $ExamCourseInfoCopyWith<$Res>(_self.course, (value) {
    return _then(_self.copyWith(course: value));
  });
}
}


/// Adds pattern-matching-related methods to [Examination].
extension ExaminationPatterns on Examination {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Examination value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Examination() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Examination value)  $default,){
final _that = this;
switch (_that) {
case _Examination():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Examination value)?  $default,){
final _that = this;
switch (_that) {
case _Examination() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String title,  ExamCourseInfo course,  int year,  int? semester,  ExamType type,  String fileKind,  int? sizeBytes,  String? viewMimeType,  DateTime? createdAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Examination() when $default != null:
return $default(_that.id,_that.title,_that.course,_that.year,_that.semester,_that.type,_that.fileKind,_that.sizeBytes,_that.viewMimeType,_that.createdAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String title,  ExamCourseInfo course,  int year,  int? semester,  ExamType type,  String fileKind,  int? sizeBytes,  String? viewMimeType,  DateTime? createdAt)  $default,) {final _that = this;
switch (_that) {
case _Examination():
return $default(_that.id,_that.title,_that.course,_that.year,_that.semester,_that.type,_that.fileKind,_that.sizeBytes,_that.viewMimeType,_that.createdAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String title,  ExamCourseInfo course,  int year,  int? semester,  ExamType type,  String fileKind,  int? sizeBytes,  String? viewMimeType,  DateTime? createdAt)?  $default,) {final _that = this;
switch (_that) {
case _Examination() when $default != null:
return $default(_that.id,_that.title,_that.course,_that.year,_that.semester,_that.type,_that.fileKind,_that.sizeBytes,_that.viewMimeType,_that.createdAt);case _:
  return null;

}
}

}

/// @nodoc


class _Examination extends Examination {
  const _Examination({required this.id, required this.title, required this.course, required this.year, this.semester, required this.type, required this.fileKind, this.sizeBytes, this.viewMimeType, this.createdAt}): super._();
  

@override final  String id;
@override final  String title;
@override final  ExamCourseInfo course;
@override final  int year;
@override final  int? semester;
@override final  ExamType type;
@override final  String fileKind;
@override final  int? sizeBytes;
@override final  String? viewMimeType;
@override final  DateTime? createdAt;

/// Create a copy of Examination
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ExaminationCopyWith<_Examination> get copyWith => __$ExaminationCopyWithImpl<_Examination>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Examination&&(identical(other.id, id) || other.id == id)&&(identical(other.title, title) || other.title == title)&&(identical(other.course, course) || other.course == course)&&(identical(other.year, year) || other.year == year)&&(identical(other.semester, semester) || other.semester == semester)&&(identical(other.type, type) || other.type == type)&&(identical(other.fileKind, fileKind) || other.fileKind == fileKind)&&(identical(other.sizeBytes, sizeBytes) || other.sizeBytes == sizeBytes)&&(identical(other.viewMimeType, viewMimeType) || other.viewMimeType == viewMimeType)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,title,course,year,semester,type,fileKind,sizeBytes,viewMimeType,createdAt);
}

@override
String toString() {
    return 'Examination(id: $id, title: $title, course: $course, year: $year, semester: $semester, type: $type, fileKind: $fileKind, sizeBytes: $sizeBytes, viewMimeType: $viewMimeType, createdAt: $createdAt)';
}


}

/// @nodoc
abstract mixin class _$ExaminationCopyWith<$Res> implements $ExaminationCopyWith<$Res> {
  factory _$ExaminationCopyWith(_Examination value, $Res Function(_Examination) _then) = __$ExaminationCopyWithImpl;
@override @useResult
$Res call({
 String id, String title, ExamCourseInfo course, int year, int? semester, ExamType type, String fileKind, int? sizeBytes, String? viewMimeType, DateTime? createdAt
});


@override $ExamCourseInfoCopyWith<$Res> get course;

}
/// @nodoc
class __$ExaminationCopyWithImpl<$Res>
    implements _$ExaminationCopyWith<$Res> {
  __$ExaminationCopyWithImpl(this._self, this._then);

  final _Examination _self;
  final $Res Function(_Examination) _then;

/// Create a copy of Examination
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? title = null,Object? course = null,Object? year = null,Object? semester = freezed,Object? type = null,Object? fileKind = null,Object? sizeBytes = freezed,Object? viewMimeType = freezed,Object? createdAt = freezed,}) {
  return _then(_Examination(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,course: null == course ? _self.course : course // ignore: cast_nullable_to_non_nullable
as ExamCourseInfo,year: null == year ? _self.year : year // ignore: cast_nullable_to_non_nullable
as int,semester: freezed == semester ? _self.semester : semester // ignore: cast_nullable_to_non_nullable
as int?,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as ExamType,fileKind: null == fileKind ? _self.fileKind : fileKind // ignore: cast_nullable_to_non_nullable
as String,sizeBytes: freezed == sizeBytes ? _self.sizeBytes : sizeBytes // ignore: cast_nullable_to_non_nullable
as int?,viewMimeType: freezed == viewMimeType ? _self.viewMimeType : viewMimeType // ignore: cast_nullable_to_non_nullable
as String?,createdAt: freezed == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}

/// Create a copy of Examination
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ExamCourseInfoCopyWith<$Res> get course {
  
  return $ExamCourseInfoCopyWith<$Res>(_self.course, (value) {
    return _then(_self.copyWith(course: value));
  });
}
}

// dart format on
