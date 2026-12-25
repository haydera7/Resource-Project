// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'plan_models.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$PlanLimit {

 LimitType get limitType; bool get canAccess; int? get maxItems;
/// Create a copy of PlanLimit
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PlanLimitCopyWith<PlanLimit> get copyWith => _$PlanLimitCopyWithImpl<PlanLimit>(this as PlanLimit, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as PlanLimit;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PlanLimit&&(identical(other.limitType, _this.limitType) || other.limitType == _this.limitType)&&(identical(other.canAccess, _this.canAccess) || other.canAccess == _this.canAccess)&&(identical(other.maxItems, _this.maxItems) || other.maxItems == _this.maxItems));
}


@override
int get hashCode {
  final _this = this as PlanLimit;
  return Object.hash(runtimeType,_this.limitType,_this.canAccess,_this.maxItems);
}

@override
String toString() {
  final _this = this as PlanLimit;
  return 'PlanLimit(limitType: ${_this.limitType}, canAccess: ${_this.canAccess}, maxItems: ${_this.maxItems})';
}


}

/// @nodoc
abstract mixin class $PlanLimitCopyWith<$Res>  {
  factory $PlanLimitCopyWith(PlanLimit value, $Res Function(PlanLimit) _then) = _$PlanLimitCopyWithImpl;
@useResult
$Res call({
 LimitType limitType, bool canAccess, int? maxItems
});




}
/// @nodoc
class _$PlanLimitCopyWithImpl<$Res>
    implements $PlanLimitCopyWith<$Res> {
  _$PlanLimitCopyWithImpl(this._self, this._then);

  final PlanLimit _self;
  final $Res Function(PlanLimit) _then;

/// Create a copy of PlanLimit
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? limitType = null,Object? canAccess = null,Object? maxItems = freezed,}) {
  return _then(PlanLimit(
limitType: null == limitType ? _self.limitType : limitType // ignore: cast_nullable_to_non_nullable
as LimitType,canAccess: null == canAccess ? _self.canAccess : canAccess // ignore: cast_nullable_to_non_nullable
as bool,maxItems: freezed == maxItems ? _self.maxItems : maxItems // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}

}


/// Adds pattern-matching-related methods to [PlanLimit].
extension PlanLimitPatterns on PlanLimit {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PlanLimit value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PlanLimit() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PlanLimit value)  $default,){
final _that = this;
switch (_that) {
case _PlanLimit():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PlanLimit value)?  $default,){
final _that = this;
switch (_that) {
case _PlanLimit() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( LimitType limitType,  bool canAccess,  int? maxItems)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PlanLimit() when $default != null:
return $default(_that.limitType,_that.canAccess,_that.maxItems);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( LimitType limitType,  bool canAccess,  int? maxItems)  $default,) {final _that = this;
switch (_that) {
case _PlanLimit():
return $default(_that.limitType,_that.canAccess,_that.maxItems);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( LimitType limitType,  bool canAccess,  int? maxItems)?  $default,) {final _that = this;
switch (_that) {
case _PlanLimit() when $default != null:
return $default(_that.limitType,_that.canAccess,_that.maxItems);case _:
  return null;

}
}

}

/// @nodoc


class _PlanLimit implements PlanLimit {
  const _PlanLimit({required this.limitType, required this.canAccess, this.maxItems});
  

@override final  LimitType limitType;
@override final  bool canAccess;
@override final  int? maxItems;

/// Create a copy of PlanLimit
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PlanLimitCopyWith<_PlanLimit> get copyWith => __$PlanLimitCopyWithImpl<_PlanLimit>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PlanLimit&&(identical(other.limitType, limitType) || other.limitType == limitType)&&(identical(other.canAccess, canAccess) || other.canAccess == canAccess)&&(identical(other.maxItems, maxItems) || other.maxItems == maxItems));
}


@override
int get hashCode {
    return Object.hash(runtimeType,limitType,canAccess,maxItems);
}

@override
String toString() {
    return 'PlanLimit(limitType: $limitType, canAccess: $canAccess, maxItems: $maxItems)';
}


}

/// @nodoc
abstract mixin class _$PlanLimitCopyWith<$Res> implements $PlanLimitCopyWith<$Res> {
  factory _$PlanLimitCopyWith(_PlanLimit value, $Res Function(_PlanLimit) _then) = __$PlanLimitCopyWithImpl;
@override @useResult
$Res call({
 LimitType limitType, bool canAccess, int? maxItems
});




}
/// @nodoc
class __$PlanLimitCopyWithImpl<$Res>
    implements _$PlanLimitCopyWith<$Res> {
  __$PlanLimitCopyWithImpl(this._self, this._then);

  final _PlanLimit _self;
  final $Res Function(_PlanLimit) _then;

/// Create a copy of PlanLimit
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? limitType = null,Object? canAccess = null,Object? maxItems = freezed,}) {
  return _then(_PlanLimit(
limitType: null == limitType ? _self.limitType : limitType // ignore: cast_nullable_to_non_nullable
as LimitType,canAccess: null == canAccess ? _self.canAccess : canAccess // ignore: cast_nullable_to_non_nullable
as bool,maxItems: freezed == maxItems ? _self.maxItems : maxItems // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}


}

/// @nodoc
mixin _$Plan {

 String get id; String get name; String? get description; double get price; String get currency; int? get durationDays; bool get isDefault; List<PlanLimit> get limits;
/// Create a copy of Plan
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PlanCopyWith<Plan> get copyWith => _$PlanCopyWithImpl<Plan>(this as Plan, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as Plan;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Plan&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.description, _this.description) || other.description == _this.description)&&(identical(other.price, _this.price) || other.price == _this.price)&&(identical(other.currency, _this.currency) || other.currency == _this.currency)&&(identical(other.durationDays, _this.durationDays) || other.durationDays == _this.durationDays)&&(identical(other.isDefault, _this.isDefault) || other.isDefault == _this.isDefault)&&const DeepCollectionEquality().equals(other.limits, _this.limits));
}


@override
int get hashCode {
  final _this = this as Plan;
  return Object.hash(runtimeType,_this.id,_this.name,_this.description,_this.price,_this.currency,_this.durationDays,_this.isDefault,const DeepCollectionEquality().hash(_this.limits));
}

@override
String toString() {
  final _this = this as Plan;
  return 'Plan(id: ${_this.id}, name: ${_this.name}, description: ${_this.description}, price: ${_this.price}, currency: ${_this.currency}, durationDays: ${_this.durationDays}, isDefault: ${_this.isDefault}, limits: ${_this.limits})';
}


}

/// @nodoc
abstract mixin class $PlanCopyWith<$Res>  {
  factory $PlanCopyWith(Plan value, $Res Function(Plan) _then) = _$PlanCopyWithImpl;
@useResult
$Res call({
 String id, String name, String? description, double price, String currency, int? durationDays, bool isDefault, List<PlanLimit> limits
});




}
/// @nodoc
class _$PlanCopyWithImpl<$Res>
    implements $PlanCopyWith<$Res> {
  _$PlanCopyWithImpl(this._self, this._then);

  final Plan _self;
  final $Res Function(Plan) _then;

/// Create a copy of Plan
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? description = freezed,Object? price = null,Object? currency = null,Object? durationDays = freezed,Object? isDefault = null,Object? limits = null,}) {
  return _then(Plan(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,price: null == price ? _self.price : price // ignore: cast_nullable_to_non_nullable
as double,currency: null == currency ? _self.currency : currency // ignore: cast_nullable_to_non_nullable
as String,durationDays: freezed == durationDays ? _self.durationDays : durationDays // ignore: cast_nullable_to_non_nullable
as int?,isDefault: null == isDefault ? _self.isDefault : isDefault // ignore: cast_nullable_to_non_nullable
as bool,limits: null == limits ? _self.limits : limits // ignore: cast_nullable_to_non_nullable
as List<PlanLimit>,
  ));
}

}


/// Adds pattern-matching-related methods to [Plan].
extension PlanPatterns on Plan {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Plan value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Plan() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Plan value)  $default,){
final _that = this;
switch (_that) {
case _Plan():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Plan value)?  $default,){
final _that = this;
switch (_that) {
case _Plan() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String name,  String? description,  double price,  String currency,  int? durationDays,  bool isDefault,  List<PlanLimit> limits)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Plan() when $default != null:
return $default(_that.id,_that.name,_that.description,_that.price,_that.currency,_that.durationDays,_that.isDefault,_that.limits);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String name,  String? description,  double price,  String currency,  int? durationDays,  bool isDefault,  List<PlanLimit> limits)  $default,) {final _that = this;
switch (_that) {
case _Plan():
return $default(_that.id,_that.name,_that.description,_that.price,_that.currency,_that.durationDays,_that.isDefault,_that.limits);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String name,  String? description,  double price,  String currency,  int? durationDays,  bool isDefault,  List<PlanLimit> limits)?  $default,) {final _that = this;
switch (_that) {
case _Plan() when $default != null:
return $default(_that.id,_that.name,_that.description,_that.price,_that.currency,_that.durationDays,_that.isDefault,_that.limits);case _:
  return null;

}
}

}

/// @nodoc


class _Plan implements Plan {
  const _Plan({required this.id, required this.name, this.description, required this.price, this.currency = 'ETB', this.durationDays, this.isDefault = false,  List<PlanLimit> limits = const <PlanLimit>[]}): _limits = limits;
  

@override final  String id;
@override final  String name;
@override final  String? description;
@override final  double price;
@override@JsonKey() final  String currency;
@override final  int? durationDays;
@override@JsonKey() final  bool isDefault;
 final  List<PlanLimit> _limits;
@override@JsonKey() List<PlanLimit> get limits {
  if (_limits is EqualUnmodifiableListView) return _limits;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_limits);
}


/// Create a copy of Plan
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PlanCopyWith<_Plan> get copyWith => __$PlanCopyWithImpl<_Plan>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Plan&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.description, description) || other.description == description)&&(identical(other.price, price) || other.price == price)&&(identical(other.currency, currency) || other.currency == currency)&&(identical(other.durationDays, durationDays) || other.durationDays == durationDays)&&(identical(other.isDefault, isDefault) || other.isDefault == isDefault)&&const DeepCollectionEquality().equals(other.limits, _limits));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,name,description,price,currency,durationDays,isDefault,const DeepCollectionEquality().hash(_limits));
}

@override
String toString() {
    return 'Plan(id: $id, name: $name, description: $description, price: $price, currency: $currency, durationDays: $durationDays, isDefault: $isDefault, limits: $limits)';
}


}

/// @nodoc
abstract mixin class _$PlanCopyWith<$Res> implements $PlanCopyWith<$Res> {
  factory _$PlanCopyWith(_Plan value, $Res Function(_Plan) _then) = __$PlanCopyWithImpl;
@override @useResult
$Res call({
 String id, String name, String? description, double price, String currency, int? durationDays, bool isDefault, List<PlanLimit> limits
});




}
/// @nodoc
class __$PlanCopyWithImpl<$Res>
    implements _$PlanCopyWith<$Res> {
  __$PlanCopyWithImpl(this._self, this._then);

  final _Plan _self;
  final $Res Function(_Plan) _then;

/// Create a copy of Plan
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? description = freezed,Object? price = null,Object? currency = null,Object? durationDays = freezed,Object? isDefault = null,Object? limits = null,}) {
  return _then(_Plan(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,description: freezed == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String?,price: null == price ? _self.price : price // ignore: cast_nullable_to_non_nullable
as double,currency: null == currency ? _self.currency : currency // ignore: cast_nullable_to_non_nullable
as String,durationDays: freezed == durationDays ? _self.durationDays : durationDays // ignore: cast_nullable_to_non_nullable
as int?,isDefault: null == isDefault ? _self.isDefault : isDefault // ignore: cast_nullable_to_non_nullable
as bool,limits: null == limits ? _self._limits : limits // ignore: cast_nullable_to_non_nullable
as List<PlanLimit>,
  ));
}


}

/// @nodoc
mixin _$LimitUsage {

 LimitType get limitType; bool get canAccess; int? get maxItems; int get used;
/// Create a copy of LimitUsage
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$LimitUsageCopyWith<LimitUsage> get copyWith => _$LimitUsageCopyWithImpl<LimitUsage>(this as LimitUsage, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as LimitUsage;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is LimitUsage&&(identical(other.limitType, _this.limitType) || other.limitType == _this.limitType)&&(identical(other.canAccess, _this.canAccess) || other.canAccess == _this.canAccess)&&(identical(other.maxItems, _this.maxItems) || other.maxItems == _this.maxItems)&&(identical(other.used, _this.used) || other.used == _this.used));
}


@override
int get hashCode {
  final _this = this as LimitUsage;
  return Object.hash(runtimeType,_this.limitType,_this.canAccess,_this.maxItems,_this.used);
}

@override
String toString() {
  final _this = this as LimitUsage;
  return 'LimitUsage(limitType: ${_this.limitType}, canAccess: ${_this.canAccess}, maxItems: ${_this.maxItems}, used: ${_this.used})';
}


}

/// @nodoc
abstract mixin class $LimitUsageCopyWith<$Res>  {
  factory $LimitUsageCopyWith(LimitUsage value, $Res Function(LimitUsage) _then) = _$LimitUsageCopyWithImpl;
@useResult
$Res call({
 LimitType limitType, bool canAccess, int? maxItems, int used
});




}
/// @nodoc
class _$LimitUsageCopyWithImpl<$Res>
    implements $LimitUsageCopyWith<$Res> {
  _$LimitUsageCopyWithImpl(this._self, this._then);

  final LimitUsage _self;
  final $Res Function(LimitUsage) _then;

/// Create a copy of LimitUsage
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? limitType = null,Object? canAccess = null,Object? maxItems = freezed,Object? used = null,}) {
  return _then(LimitUsage(
limitType: null == limitType ? _self.limitType : limitType // ignore: cast_nullable_to_non_nullable
as LimitType,canAccess: null == canAccess ? _self.canAccess : canAccess // ignore: cast_nullable_to_non_nullable
as bool,maxItems: freezed == maxItems ? _self.maxItems : maxItems // ignore: cast_nullable_to_non_nullable
as int?,used: null == used ? _self.used : used // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [LimitUsage].
extension LimitUsagePatterns on LimitUsage {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _LimitUsage value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _LimitUsage() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _LimitUsage value)  $default,){
final _that = this;
switch (_that) {
case _LimitUsage():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _LimitUsage value)?  $default,){
final _that = this;
switch (_that) {
case _LimitUsage() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( LimitType limitType,  bool canAccess,  int? maxItems,  int used)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _LimitUsage() when $default != null:
return $default(_that.limitType,_that.canAccess,_that.maxItems,_that.used);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( LimitType limitType,  bool canAccess,  int? maxItems,  int used)  $default,) {final _that = this;
switch (_that) {
case _LimitUsage():
return $default(_that.limitType,_that.canAccess,_that.maxItems,_that.used);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( LimitType limitType,  bool canAccess,  int? maxItems,  int used)?  $default,) {final _that = this;
switch (_that) {
case _LimitUsage() when $default != null:
return $default(_that.limitType,_that.canAccess,_that.maxItems,_that.used);case _:
  return null;

}
}

}

/// @nodoc


class _LimitUsage implements LimitUsage {
  const _LimitUsage({required this.limitType, required this.canAccess, this.maxItems, required this.used});
  

@override final  LimitType limitType;
@override final  bool canAccess;
@override final  int? maxItems;
@override final  int used;

/// Create a copy of LimitUsage
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$LimitUsageCopyWith<_LimitUsage> get copyWith => __$LimitUsageCopyWithImpl<_LimitUsage>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _LimitUsage&&(identical(other.limitType, limitType) || other.limitType == limitType)&&(identical(other.canAccess, canAccess) || other.canAccess == canAccess)&&(identical(other.maxItems, maxItems) || other.maxItems == maxItems)&&(identical(other.used, used) || other.used == used));
}


@override
int get hashCode {
    return Object.hash(runtimeType,limitType,canAccess,maxItems,used);
}

@override
String toString() {
    return 'LimitUsage(limitType: $limitType, canAccess: $canAccess, maxItems: $maxItems, used: $used)';
}


}

/// @nodoc
abstract mixin class _$LimitUsageCopyWith<$Res> implements $LimitUsageCopyWith<$Res> {
  factory _$LimitUsageCopyWith(_LimitUsage value, $Res Function(_LimitUsage) _then) = __$LimitUsageCopyWithImpl;
@override @useResult
$Res call({
 LimitType limitType, bool canAccess, int? maxItems, int used
});




}
/// @nodoc
class __$LimitUsageCopyWithImpl<$Res>
    implements _$LimitUsageCopyWith<$Res> {
  __$LimitUsageCopyWithImpl(this._self, this._then);

  final _LimitUsage _self;
  final $Res Function(_LimitUsage) _then;

/// Create a copy of LimitUsage
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? limitType = null,Object? canAccess = null,Object? maxItems = freezed,Object? used = null,}) {
  return _then(_LimitUsage(
limitType: null == limitType ? _self.limitType : limitType // ignore: cast_nullable_to_non_nullable
as LimitType,canAccess: null == canAccess ? _self.canAccess : canAccess // ignore: cast_nullable_to_non_nullable
as bool,maxItems: freezed == maxItems ? _self.maxItems : maxItems // ignore: cast_nullable_to_non_nullable
as int?,used: null == used ? _self.used : used // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

/// @nodoc
mixin _$Subscription {

 String get id; String get planId; String get planName; bool get isFreePlan; SubscriptionStatus get status; DateTime get startsAt; DateTime? get expiresAt; int? get daysRemaining; bool get canPurchase; List<LimitUsage> get usage;
/// Create a copy of Subscription
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SubscriptionCopyWith<Subscription> get copyWith => _$SubscriptionCopyWithImpl<Subscription>(this as Subscription, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as Subscription;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Subscription&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.planId, _this.planId) || other.planId == _this.planId)&&(identical(other.planName, _this.planName) || other.planName == _this.planName)&&(identical(other.isFreePlan, _this.isFreePlan) || other.isFreePlan == _this.isFreePlan)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.startsAt, _this.startsAt) || other.startsAt == _this.startsAt)&&(identical(other.expiresAt, _this.expiresAt) || other.expiresAt == _this.expiresAt)&&(identical(other.daysRemaining, _this.daysRemaining) || other.daysRemaining == _this.daysRemaining)&&(identical(other.canPurchase, _this.canPurchase) || other.canPurchase == _this.canPurchase)&&const DeepCollectionEquality().equals(other.usage, _this.usage));
}


@override
int get hashCode {
  final _this = this as Subscription;
  return Object.hash(runtimeType,_this.id,_this.planId,_this.planName,_this.isFreePlan,_this.status,_this.startsAt,_this.expiresAt,_this.daysRemaining,_this.canPurchase,const DeepCollectionEquality().hash(_this.usage));
}

@override
String toString() {
  final _this = this as Subscription;
  return 'Subscription(id: ${_this.id}, planId: ${_this.planId}, planName: ${_this.planName}, isFreePlan: ${_this.isFreePlan}, status: ${_this.status}, startsAt: ${_this.startsAt}, expiresAt: ${_this.expiresAt}, daysRemaining: ${_this.daysRemaining}, canPurchase: ${_this.canPurchase}, usage: ${_this.usage})';
}


}

/// @nodoc
abstract mixin class $SubscriptionCopyWith<$Res>  {
  factory $SubscriptionCopyWith(Subscription value, $Res Function(Subscription) _then) = _$SubscriptionCopyWithImpl;
@useResult
$Res call({
 String id, String planId, String planName, bool isFreePlan, SubscriptionStatus status, DateTime startsAt, DateTime? expiresAt, int? daysRemaining, bool canPurchase, List<LimitUsage> usage
});




}
/// @nodoc
class _$SubscriptionCopyWithImpl<$Res>
    implements $SubscriptionCopyWith<$Res> {
  _$SubscriptionCopyWithImpl(this._self, this._then);

  final Subscription _self;
  final $Res Function(Subscription) _then;

/// Create a copy of Subscription
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? planId = null,Object? planName = null,Object? isFreePlan = null,Object? status = null,Object? startsAt = null,Object? expiresAt = freezed,Object? daysRemaining = freezed,Object? canPurchase = null,Object? usage = null,}) {
  return _then(Subscription(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,planId: null == planId ? _self.planId : planId // ignore: cast_nullable_to_non_nullable
as String,planName: null == planName ? _self.planName : planName // ignore: cast_nullable_to_non_nullable
as String,isFreePlan: null == isFreePlan ? _self.isFreePlan : isFreePlan // ignore: cast_nullable_to_non_nullable
as bool,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as SubscriptionStatus,startsAt: null == startsAt ? _self.startsAt : startsAt // ignore: cast_nullable_to_non_nullable
as DateTime,expiresAt: freezed == expiresAt ? _self.expiresAt : expiresAt // ignore: cast_nullable_to_non_nullable
as DateTime?,daysRemaining: freezed == daysRemaining ? _self.daysRemaining : daysRemaining // ignore: cast_nullable_to_non_nullable
as int?,canPurchase: null == canPurchase ? _self.canPurchase : canPurchase // ignore: cast_nullable_to_non_nullable
as bool,usage: null == usage ? _self.usage : usage // ignore: cast_nullable_to_non_nullable
as List<LimitUsage>,
  ));
}

}


/// Adds pattern-matching-related methods to [Subscription].
extension SubscriptionPatterns on Subscription {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Subscription value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Subscription() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Subscription value)  $default,){
final _that = this;
switch (_that) {
case _Subscription():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Subscription value)?  $default,){
final _that = this;
switch (_that) {
case _Subscription() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String planId,  String planName,  bool isFreePlan,  SubscriptionStatus status,  DateTime startsAt,  DateTime? expiresAt,  int? daysRemaining,  bool canPurchase,  List<LimitUsage> usage)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Subscription() when $default != null:
return $default(_that.id,_that.planId,_that.planName,_that.isFreePlan,_that.status,_that.startsAt,_that.expiresAt,_that.daysRemaining,_that.canPurchase,_that.usage);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String planId,  String planName,  bool isFreePlan,  SubscriptionStatus status,  DateTime startsAt,  DateTime? expiresAt,  int? daysRemaining,  bool canPurchase,  List<LimitUsage> usage)  $default,) {final _that = this;
switch (_that) {
case _Subscription():
return $default(_that.id,_that.planId,_that.planName,_that.isFreePlan,_that.status,_that.startsAt,_that.expiresAt,_that.daysRemaining,_that.canPurchase,_that.usage);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String planId,  String planName,  bool isFreePlan,  SubscriptionStatus status,  DateTime startsAt,  DateTime? expiresAt,  int? daysRemaining,  bool canPurchase,  List<LimitUsage> usage)?  $default,) {final _that = this;
switch (_that) {
case _Subscription() when $default != null:
return $default(_that.id,_that.planId,_that.planName,_that.isFreePlan,_that.status,_that.startsAt,_that.expiresAt,_that.daysRemaining,_that.canPurchase,_that.usage);case _:
  return null;

}
}

}

/// @nodoc


class _Subscription implements Subscription {
  const _Subscription({required this.id, required this.planId, required this.planName, required this.isFreePlan, required this.status, required this.startsAt, this.expiresAt, this.daysRemaining, required this.canPurchase,  List<LimitUsage> usage = const <LimitUsage>[]}): _usage = usage;
  

@override final  String id;
@override final  String planId;
@override final  String planName;
@override final  bool isFreePlan;
@override final  SubscriptionStatus status;
@override final  DateTime startsAt;
@override final  DateTime? expiresAt;
@override final  int? daysRemaining;
@override final  bool canPurchase;
 final  List<LimitUsage> _usage;
@override@JsonKey() List<LimitUsage> get usage {
  if (_usage is EqualUnmodifiableListView) return _usage;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_usage);
}


/// Create a copy of Subscription
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SubscriptionCopyWith<_Subscription> get copyWith => __$SubscriptionCopyWithImpl<_Subscription>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Subscription&&(identical(other.id, id) || other.id == id)&&(identical(other.planId, planId) || other.planId == planId)&&(identical(other.planName, planName) || other.planName == planName)&&(identical(other.isFreePlan, isFreePlan) || other.isFreePlan == isFreePlan)&&(identical(other.status, status) || other.status == status)&&(identical(other.startsAt, startsAt) || other.startsAt == startsAt)&&(identical(other.expiresAt, expiresAt) || other.expiresAt == expiresAt)&&(identical(other.daysRemaining, daysRemaining) || other.daysRemaining == daysRemaining)&&(identical(other.canPurchase, canPurchase) || other.canPurchase == canPurchase)&&const DeepCollectionEquality().equals(other.usage, _usage));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,planId,planName,isFreePlan,status,startsAt,expiresAt,daysRemaining,canPurchase,const DeepCollectionEquality().hash(_usage));
}

@override
String toString() {
    return 'Subscription(id: $id, planId: $planId, planName: $planName, isFreePlan: $isFreePlan, status: $status, startsAt: $startsAt, expiresAt: $expiresAt, daysRemaining: $daysRemaining, canPurchase: $canPurchase, usage: $usage)';
}


}

/// @nodoc
abstract mixin class _$SubscriptionCopyWith<$Res> implements $SubscriptionCopyWith<$Res> {
  factory _$SubscriptionCopyWith(_Subscription value, $Res Function(_Subscription) _then) = __$SubscriptionCopyWithImpl;
@override @useResult
$Res call({
 String id, String planId, String planName, bool isFreePlan, SubscriptionStatus status, DateTime startsAt, DateTime? expiresAt, int? daysRemaining, bool canPurchase, List<LimitUsage> usage
});




}
/// @nodoc
class __$SubscriptionCopyWithImpl<$Res>
    implements _$SubscriptionCopyWith<$Res> {
  __$SubscriptionCopyWithImpl(this._self, this._then);

  final _Subscription _self;
  final $Res Function(_Subscription) _then;

/// Create a copy of Subscription
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? planId = null,Object? planName = null,Object? isFreePlan = null,Object? status = null,Object? startsAt = null,Object? expiresAt = freezed,Object? daysRemaining = freezed,Object? canPurchase = null,Object? usage = null,}) {
  return _then(_Subscription(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,planId: null == planId ? _self.planId : planId // ignore: cast_nullable_to_non_nullable
as String,planName: null == planName ? _self.planName : planName // ignore: cast_nullable_to_non_nullable
as String,isFreePlan: null == isFreePlan ? _self.isFreePlan : isFreePlan // ignore: cast_nullable_to_non_nullable
as bool,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as SubscriptionStatus,startsAt: null == startsAt ? _self.startsAt : startsAt // ignore: cast_nullable_to_non_nullable
as DateTime,expiresAt: freezed == expiresAt ? _self.expiresAt : expiresAt // ignore: cast_nullable_to_non_nullable
as DateTime?,daysRemaining: freezed == daysRemaining ? _self.daysRemaining : daysRemaining // ignore: cast_nullable_to_non_nullable
as int?,canPurchase: null == canPurchase ? _self.canPurchase : canPurchase // ignore: cast_nullable_to_non_nullable
as bool,usage: null == usage ? _self._usage : usage // ignore: cast_nullable_to_non_nullable
as List<LimitUsage>,
  ));
}


}

// dart format on
