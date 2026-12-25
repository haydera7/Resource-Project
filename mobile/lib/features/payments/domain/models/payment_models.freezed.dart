// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'payment_models.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$BankAccount {

 String get id; String get bankName; String get holderName; String get accountNumber; BankAccountType get type; String? get instructions;
/// Create a copy of BankAccount
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$BankAccountCopyWith<BankAccount> get copyWith => _$BankAccountCopyWithImpl<BankAccount>(this as BankAccount, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as BankAccount;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is BankAccount&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.bankName, _this.bankName) || other.bankName == _this.bankName)&&(identical(other.holderName, _this.holderName) || other.holderName == _this.holderName)&&(identical(other.accountNumber, _this.accountNumber) || other.accountNumber == _this.accountNumber)&&(identical(other.type, _this.type) || other.type == _this.type)&&(identical(other.instructions, _this.instructions) || other.instructions == _this.instructions));
}


@override
int get hashCode {
  final _this = this as BankAccount;
  return Object.hash(runtimeType,_this.id,_this.bankName,_this.holderName,_this.accountNumber,_this.type,_this.instructions);
}

@override
String toString() {
  final _this = this as BankAccount;
  return 'BankAccount(id: ${_this.id}, bankName: ${_this.bankName}, holderName: ${_this.holderName}, accountNumber: ${_this.accountNumber}, type: ${_this.type}, instructions: ${_this.instructions})';
}


}

/// @nodoc
abstract mixin class $BankAccountCopyWith<$Res>  {
  factory $BankAccountCopyWith(BankAccount value, $Res Function(BankAccount) _then) = _$BankAccountCopyWithImpl;
@useResult
$Res call({
 String id, String bankName, String holderName, String accountNumber, BankAccountType type, String? instructions
});




}
/// @nodoc
class _$BankAccountCopyWithImpl<$Res>
    implements $BankAccountCopyWith<$Res> {
  _$BankAccountCopyWithImpl(this._self, this._then);

  final BankAccount _self;
  final $Res Function(BankAccount) _then;

/// Create a copy of BankAccount
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? bankName = null,Object? holderName = null,Object? accountNumber = null,Object? type = null,Object? instructions = freezed,}) {
  return _then(BankAccount(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,bankName: null == bankName ? _self.bankName : bankName // ignore: cast_nullable_to_non_nullable
as String,holderName: null == holderName ? _self.holderName : holderName // ignore: cast_nullable_to_non_nullable
as String,accountNumber: null == accountNumber ? _self.accountNumber : accountNumber // ignore: cast_nullable_to_non_nullable
as String,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as BankAccountType,instructions: freezed == instructions ? _self.instructions : instructions // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [BankAccount].
extension BankAccountPatterns on BankAccount {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _BankAccount value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _BankAccount() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _BankAccount value)  $default,){
final _that = this;
switch (_that) {
case _BankAccount():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _BankAccount value)?  $default,){
final _that = this;
switch (_that) {
case _BankAccount() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String bankName,  String holderName,  String accountNumber,  BankAccountType type,  String? instructions)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _BankAccount() when $default != null:
return $default(_that.id,_that.bankName,_that.holderName,_that.accountNumber,_that.type,_that.instructions);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String bankName,  String holderName,  String accountNumber,  BankAccountType type,  String? instructions)  $default,) {final _that = this;
switch (_that) {
case _BankAccount():
return $default(_that.id,_that.bankName,_that.holderName,_that.accountNumber,_that.type,_that.instructions);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String bankName,  String holderName,  String accountNumber,  BankAccountType type,  String? instructions)?  $default,) {final _that = this;
switch (_that) {
case _BankAccount() when $default != null:
return $default(_that.id,_that.bankName,_that.holderName,_that.accountNumber,_that.type,_that.instructions);case _:
  return null;

}
}

}

/// @nodoc


class _BankAccount implements BankAccount {
  const _BankAccount({required this.id, required this.bankName, required this.holderName, required this.accountNumber, required this.type, this.instructions});
  

@override final  String id;
@override final  String bankName;
@override final  String holderName;
@override final  String accountNumber;
@override final  BankAccountType type;
@override final  String? instructions;

/// Create a copy of BankAccount
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$BankAccountCopyWith<_BankAccount> get copyWith => __$BankAccountCopyWithImpl<_BankAccount>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _BankAccount&&(identical(other.id, id) || other.id == id)&&(identical(other.bankName, bankName) || other.bankName == bankName)&&(identical(other.holderName, holderName) || other.holderName == holderName)&&(identical(other.accountNumber, accountNumber) || other.accountNumber == accountNumber)&&(identical(other.type, type) || other.type == type)&&(identical(other.instructions, instructions) || other.instructions == instructions));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,bankName,holderName,accountNumber,type,instructions);
}

@override
String toString() {
    return 'BankAccount(id: $id, bankName: $bankName, holderName: $holderName, accountNumber: $accountNumber, type: $type, instructions: $instructions)';
}


}

/// @nodoc
abstract mixin class _$BankAccountCopyWith<$Res> implements $BankAccountCopyWith<$Res> {
  factory _$BankAccountCopyWith(_BankAccount value, $Res Function(_BankAccount) _then) = __$BankAccountCopyWithImpl;
@override @useResult
$Res call({
 String id, String bankName, String holderName, String accountNumber, BankAccountType type, String? instructions
});




}
/// @nodoc
class __$BankAccountCopyWithImpl<$Res>
    implements _$BankAccountCopyWith<$Res> {
  __$BankAccountCopyWithImpl(this._self, this._then);

  final _BankAccount _self;
  final $Res Function(_BankAccount) _then;

/// Create a copy of BankAccount
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? bankName = null,Object? holderName = null,Object? accountNumber = null,Object? type = null,Object? instructions = freezed,}) {
  return _then(_BankAccount(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,bankName: null == bankName ? _self.bankName : bankName // ignore: cast_nullable_to_non_nullable
as String,holderName: null == holderName ? _self.holderName : holderName // ignore: cast_nullable_to_non_nullable
as String,accountNumber: null == accountNumber ? _self.accountNumber : accountNumber // ignore: cast_nullable_to_non_nullable
as String,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as BankAccountType,instructions: freezed == instructions ? _self.instructions : instructions // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}

/// @nodoc
mixin _$Payment {

 String get id; String get planName; double get expectedAmount; String get currency; String get bankName; String get accountNumber; String? get transactionReference; bool get hasReceipt; PaymentStatus get status; String? get rejectionReason; DateTime get submittedAt; DateTime? get decidedAt;
/// Create a copy of Payment
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PaymentCopyWith<Payment> get copyWith => _$PaymentCopyWithImpl<Payment>(this as Payment, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as Payment;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Payment&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.planName, _this.planName) || other.planName == _this.planName)&&(identical(other.expectedAmount, _this.expectedAmount) || other.expectedAmount == _this.expectedAmount)&&(identical(other.currency, _this.currency) || other.currency == _this.currency)&&(identical(other.bankName, _this.bankName) || other.bankName == _this.bankName)&&(identical(other.accountNumber, _this.accountNumber) || other.accountNumber == _this.accountNumber)&&(identical(other.transactionReference, _this.transactionReference) || other.transactionReference == _this.transactionReference)&&(identical(other.hasReceipt, _this.hasReceipt) || other.hasReceipt == _this.hasReceipt)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.rejectionReason, _this.rejectionReason) || other.rejectionReason == _this.rejectionReason)&&(identical(other.submittedAt, _this.submittedAt) || other.submittedAt == _this.submittedAt)&&(identical(other.decidedAt, _this.decidedAt) || other.decidedAt == _this.decidedAt));
}


@override
int get hashCode {
  final _this = this as Payment;
  return Object.hash(runtimeType,_this.id,_this.planName,_this.expectedAmount,_this.currency,_this.bankName,_this.accountNumber,_this.transactionReference,_this.hasReceipt,_this.status,_this.rejectionReason,_this.submittedAt,_this.decidedAt);
}

@override
String toString() {
  final _this = this as Payment;
  return 'Payment(id: ${_this.id}, planName: ${_this.planName}, expectedAmount: ${_this.expectedAmount}, currency: ${_this.currency}, bankName: ${_this.bankName}, accountNumber: ${_this.accountNumber}, transactionReference: ${_this.transactionReference}, hasReceipt: ${_this.hasReceipt}, status: ${_this.status}, rejectionReason: ${_this.rejectionReason}, submittedAt: ${_this.submittedAt}, decidedAt: ${_this.decidedAt})';
}


}

/// @nodoc
abstract mixin class $PaymentCopyWith<$Res>  {
  factory $PaymentCopyWith(Payment value, $Res Function(Payment) _then) = _$PaymentCopyWithImpl;
@useResult
$Res call({
 String id, String planName, double expectedAmount, String currency, String bankName, String accountNumber, String? transactionReference, bool hasReceipt, PaymentStatus status, String? rejectionReason, DateTime submittedAt, DateTime? decidedAt
});




}
/// @nodoc
class _$PaymentCopyWithImpl<$Res>
    implements $PaymentCopyWith<$Res> {
  _$PaymentCopyWithImpl(this._self, this._then);

  final Payment _self;
  final $Res Function(Payment) _then;

/// Create a copy of Payment
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? planName = null,Object? expectedAmount = null,Object? currency = null,Object? bankName = null,Object? accountNumber = null,Object? transactionReference = freezed,Object? hasReceipt = null,Object? status = null,Object? rejectionReason = freezed,Object? submittedAt = null,Object? decidedAt = freezed,}) {
  return _then(Payment(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,planName: null == planName ? _self.planName : planName // ignore: cast_nullable_to_non_nullable
as String,expectedAmount: null == expectedAmount ? _self.expectedAmount : expectedAmount // ignore: cast_nullable_to_non_nullable
as double,currency: null == currency ? _self.currency : currency // ignore: cast_nullable_to_non_nullable
as String,bankName: null == bankName ? _self.bankName : bankName // ignore: cast_nullable_to_non_nullable
as String,accountNumber: null == accountNumber ? _self.accountNumber : accountNumber // ignore: cast_nullable_to_non_nullable
as String,transactionReference: freezed == transactionReference ? _self.transactionReference : transactionReference // ignore: cast_nullable_to_non_nullable
as String?,hasReceipt: null == hasReceipt ? _self.hasReceipt : hasReceipt // ignore: cast_nullable_to_non_nullable
as bool,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PaymentStatus,rejectionReason: freezed == rejectionReason ? _self.rejectionReason : rejectionReason // ignore: cast_nullable_to_non_nullable
as String?,submittedAt: null == submittedAt ? _self.submittedAt : submittedAt // ignore: cast_nullable_to_non_nullable
as DateTime,decidedAt: freezed == decidedAt ? _self.decidedAt : decidedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}

}


/// Adds pattern-matching-related methods to [Payment].
extension PaymentPatterns on Payment {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Payment value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Payment() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Payment value)  $default,){
final _that = this;
switch (_that) {
case _Payment():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Payment value)?  $default,){
final _that = this;
switch (_that) {
case _Payment() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String planName,  double expectedAmount,  String currency,  String bankName,  String accountNumber,  String? transactionReference,  bool hasReceipt,  PaymentStatus status,  String? rejectionReason,  DateTime submittedAt,  DateTime? decidedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Payment() when $default != null:
return $default(_that.id,_that.planName,_that.expectedAmount,_that.currency,_that.bankName,_that.accountNumber,_that.transactionReference,_that.hasReceipt,_that.status,_that.rejectionReason,_that.submittedAt,_that.decidedAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String planName,  double expectedAmount,  String currency,  String bankName,  String accountNumber,  String? transactionReference,  bool hasReceipt,  PaymentStatus status,  String? rejectionReason,  DateTime submittedAt,  DateTime? decidedAt)  $default,) {final _that = this;
switch (_that) {
case _Payment():
return $default(_that.id,_that.planName,_that.expectedAmount,_that.currency,_that.bankName,_that.accountNumber,_that.transactionReference,_that.hasReceipt,_that.status,_that.rejectionReason,_that.submittedAt,_that.decidedAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String planName,  double expectedAmount,  String currency,  String bankName,  String accountNumber,  String? transactionReference,  bool hasReceipt,  PaymentStatus status,  String? rejectionReason,  DateTime submittedAt,  DateTime? decidedAt)?  $default,) {final _that = this;
switch (_that) {
case _Payment() when $default != null:
return $default(_that.id,_that.planName,_that.expectedAmount,_that.currency,_that.bankName,_that.accountNumber,_that.transactionReference,_that.hasReceipt,_that.status,_that.rejectionReason,_that.submittedAt,_that.decidedAt);case _:
  return null;

}
}

}

/// @nodoc


class _Payment implements Payment {
  const _Payment({required this.id, required this.planName, required this.expectedAmount, this.currency = 'ETB', required this.bankName, required this.accountNumber, this.transactionReference, this.hasReceipt = false, required this.status, this.rejectionReason, required this.submittedAt, this.decidedAt});
  

@override final  String id;
@override final  String planName;
@override final  double expectedAmount;
@override@JsonKey() final  String currency;
@override final  String bankName;
@override final  String accountNumber;
@override final  String? transactionReference;
@override@JsonKey() final  bool hasReceipt;
@override final  PaymentStatus status;
@override final  String? rejectionReason;
@override final  DateTime submittedAt;
@override final  DateTime? decidedAt;

/// Create a copy of Payment
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PaymentCopyWith<_Payment> get copyWith => __$PaymentCopyWithImpl<_Payment>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Payment&&(identical(other.id, id) || other.id == id)&&(identical(other.planName, planName) || other.planName == planName)&&(identical(other.expectedAmount, expectedAmount) || other.expectedAmount == expectedAmount)&&(identical(other.currency, currency) || other.currency == currency)&&(identical(other.bankName, bankName) || other.bankName == bankName)&&(identical(other.accountNumber, accountNumber) || other.accountNumber == accountNumber)&&(identical(other.transactionReference, transactionReference) || other.transactionReference == transactionReference)&&(identical(other.hasReceipt, hasReceipt) || other.hasReceipt == hasReceipt)&&(identical(other.status, status) || other.status == status)&&(identical(other.rejectionReason, rejectionReason) || other.rejectionReason == rejectionReason)&&(identical(other.submittedAt, submittedAt) || other.submittedAt == submittedAt)&&(identical(other.decidedAt, decidedAt) || other.decidedAt == decidedAt));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,planName,expectedAmount,currency,bankName,accountNumber,transactionReference,hasReceipt,status,rejectionReason,submittedAt,decidedAt);
}

@override
String toString() {
    return 'Payment(id: $id, planName: $planName, expectedAmount: $expectedAmount, currency: $currency, bankName: $bankName, accountNumber: $accountNumber, transactionReference: $transactionReference, hasReceipt: $hasReceipt, status: $status, rejectionReason: $rejectionReason, submittedAt: $submittedAt, decidedAt: $decidedAt)';
}


}

/// @nodoc
abstract mixin class _$PaymentCopyWith<$Res> implements $PaymentCopyWith<$Res> {
  factory _$PaymentCopyWith(_Payment value, $Res Function(_Payment) _then) = __$PaymentCopyWithImpl;
@override @useResult
$Res call({
 String id, String planName, double expectedAmount, String currency, String bankName, String accountNumber, String? transactionReference, bool hasReceipt, PaymentStatus status, String? rejectionReason, DateTime submittedAt, DateTime? decidedAt
});




}
/// @nodoc
class __$PaymentCopyWithImpl<$Res>
    implements _$PaymentCopyWith<$Res> {
  __$PaymentCopyWithImpl(this._self, this._then);

  final _Payment _self;
  final $Res Function(_Payment) _then;

/// Create a copy of Payment
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? planName = null,Object? expectedAmount = null,Object? currency = null,Object? bankName = null,Object? accountNumber = null,Object? transactionReference = freezed,Object? hasReceipt = null,Object? status = null,Object? rejectionReason = freezed,Object? submittedAt = null,Object? decidedAt = freezed,}) {
  return _then(_Payment(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,planName: null == planName ? _self.planName : planName // ignore: cast_nullable_to_non_nullable
as String,expectedAmount: null == expectedAmount ? _self.expectedAmount : expectedAmount // ignore: cast_nullable_to_non_nullable
as double,currency: null == currency ? _self.currency : currency // ignore: cast_nullable_to_non_nullable
as String,bankName: null == bankName ? _self.bankName : bankName // ignore: cast_nullable_to_non_nullable
as String,accountNumber: null == accountNumber ? _self.accountNumber : accountNumber // ignore: cast_nullable_to_non_nullable
as String,transactionReference: freezed == transactionReference ? _self.transactionReference : transactionReference // ignore: cast_nullable_to_non_nullable
as String?,hasReceipt: null == hasReceipt ? _self.hasReceipt : hasReceipt // ignore: cast_nullable_to_non_nullable
as bool,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PaymentStatus,rejectionReason: freezed == rejectionReason ? _self.rejectionReason : rejectionReason // ignore: cast_nullable_to_non_nullable
as String?,submittedAt: null == submittedAt ? _self.submittedAt : submittedAt // ignore: cast_nullable_to_non_nullable
as DateTime,decidedAt: freezed == decidedAt ? _self.decidedAt : decidedAt // ignore: cast_nullable_to_non_nullable
as DateTime?,
  ));
}


}

/// @nodoc
mixin _$PaymentSubmission {

 String get id; PaymentStatus get status; double get expectedAmount; String get currency; String get planName; String get bankName; DateTime get submittedAt;
/// Create a copy of PaymentSubmission
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PaymentSubmissionCopyWith<PaymentSubmission> get copyWith => _$PaymentSubmissionCopyWithImpl<PaymentSubmission>(this as PaymentSubmission, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as PaymentSubmission;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PaymentSubmission&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.expectedAmount, _this.expectedAmount) || other.expectedAmount == _this.expectedAmount)&&(identical(other.currency, _this.currency) || other.currency == _this.currency)&&(identical(other.planName, _this.planName) || other.planName == _this.planName)&&(identical(other.bankName, _this.bankName) || other.bankName == _this.bankName)&&(identical(other.submittedAt, _this.submittedAt) || other.submittedAt == _this.submittedAt));
}


@override
int get hashCode {
  final _this = this as PaymentSubmission;
  return Object.hash(runtimeType,_this.id,_this.status,_this.expectedAmount,_this.currency,_this.planName,_this.bankName,_this.submittedAt);
}

@override
String toString() {
  final _this = this as PaymentSubmission;
  return 'PaymentSubmission(id: ${_this.id}, status: ${_this.status}, expectedAmount: ${_this.expectedAmount}, currency: ${_this.currency}, planName: ${_this.planName}, bankName: ${_this.bankName}, submittedAt: ${_this.submittedAt})';
}


}

/// @nodoc
abstract mixin class $PaymentSubmissionCopyWith<$Res>  {
  factory $PaymentSubmissionCopyWith(PaymentSubmission value, $Res Function(PaymentSubmission) _then) = _$PaymentSubmissionCopyWithImpl;
@useResult
$Res call({
 String id, PaymentStatus status, double expectedAmount, String currency, String planName, String bankName, DateTime submittedAt
});




}
/// @nodoc
class _$PaymentSubmissionCopyWithImpl<$Res>
    implements $PaymentSubmissionCopyWith<$Res> {
  _$PaymentSubmissionCopyWithImpl(this._self, this._then);

  final PaymentSubmission _self;
  final $Res Function(PaymentSubmission) _then;

/// Create a copy of PaymentSubmission
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? status = null,Object? expectedAmount = null,Object? currency = null,Object? planName = null,Object? bankName = null,Object? submittedAt = null,}) {
  return _then(PaymentSubmission(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PaymentStatus,expectedAmount: null == expectedAmount ? _self.expectedAmount : expectedAmount // ignore: cast_nullable_to_non_nullable
as double,currency: null == currency ? _self.currency : currency // ignore: cast_nullable_to_non_nullable
as String,planName: null == planName ? _self.planName : planName // ignore: cast_nullable_to_non_nullable
as String,bankName: null == bankName ? _self.bankName : bankName // ignore: cast_nullable_to_non_nullable
as String,submittedAt: null == submittedAt ? _self.submittedAt : submittedAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}

}


/// Adds pattern-matching-related methods to [PaymentSubmission].
extension PaymentSubmissionPatterns on PaymentSubmission {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PaymentSubmission value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PaymentSubmission() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PaymentSubmission value)  $default,){
final _that = this;
switch (_that) {
case _PaymentSubmission():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PaymentSubmission value)?  $default,){
final _that = this;
switch (_that) {
case _PaymentSubmission() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  PaymentStatus status,  double expectedAmount,  String currency,  String planName,  String bankName,  DateTime submittedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PaymentSubmission() when $default != null:
return $default(_that.id,_that.status,_that.expectedAmount,_that.currency,_that.planName,_that.bankName,_that.submittedAt);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  PaymentStatus status,  double expectedAmount,  String currency,  String planName,  String bankName,  DateTime submittedAt)  $default,) {final _that = this;
switch (_that) {
case _PaymentSubmission():
return $default(_that.id,_that.status,_that.expectedAmount,_that.currency,_that.planName,_that.bankName,_that.submittedAt);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  PaymentStatus status,  double expectedAmount,  String currency,  String planName,  String bankName,  DateTime submittedAt)?  $default,) {final _that = this;
switch (_that) {
case _PaymentSubmission() when $default != null:
return $default(_that.id,_that.status,_that.expectedAmount,_that.currency,_that.planName,_that.bankName,_that.submittedAt);case _:
  return null;

}
}

}

/// @nodoc


class _PaymentSubmission implements PaymentSubmission {
  const _PaymentSubmission({required this.id, required this.status, required this.expectedAmount, this.currency = 'ETB', required this.planName, required this.bankName, required this.submittedAt});
  

@override final  String id;
@override final  PaymentStatus status;
@override final  double expectedAmount;
@override@JsonKey() final  String currency;
@override final  String planName;
@override final  String bankName;
@override final  DateTime submittedAt;

/// Create a copy of PaymentSubmission
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PaymentSubmissionCopyWith<_PaymentSubmission> get copyWith => __$PaymentSubmissionCopyWithImpl<_PaymentSubmission>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PaymentSubmission&&(identical(other.id, id) || other.id == id)&&(identical(other.status, status) || other.status == status)&&(identical(other.expectedAmount, expectedAmount) || other.expectedAmount == expectedAmount)&&(identical(other.currency, currency) || other.currency == currency)&&(identical(other.planName, planName) || other.planName == planName)&&(identical(other.bankName, bankName) || other.bankName == bankName)&&(identical(other.submittedAt, submittedAt) || other.submittedAt == submittedAt));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,status,expectedAmount,currency,planName,bankName,submittedAt);
}

@override
String toString() {
    return 'PaymentSubmission(id: $id, status: $status, expectedAmount: $expectedAmount, currency: $currency, planName: $planName, bankName: $bankName, submittedAt: $submittedAt)';
}


}

/// @nodoc
abstract mixin class _$PaymentSubmissionCopyWith<$Res> implements $PaymentSubmissionCopyWith<$Res> {
  factory _$PaymentSubmissionCopyWith(_PaymentSubmission value, $Res Function(_PaymentSubmission) _then) = __$PaymentSubmissionCopyWithImpl;
@override @useResult
$Res call({
 String id, PaymentStatus status, double expectedAmount, String currency, String planName, String bankName, DateTime submittedAt
});




}
/// @nodoc
class __$PaymentSubmissionCopyWithImpl<$Res>
    implements _$PaymentSubmissionCopyWith<$Res> {
  __$PaymentSubmissionCopyWithImpl(this._self, this._then);

  final _PaymentSubmission _self;
  final $Res Function(_PaymentSubmission) _then;

/// Create a copy of PaymentSubmission
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? status = null,Object? expectedAmount = null,Object? currency = null,Object? planName = null,Object? bankName = null,Object? submittedAt = null,}) {
  return _then(_PaymentSubmission(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as PaymentStatus,expectedAmount: null == expectedAmount ? _self.expectedAmount : expectedAmount // ignore: cast_nullable_to_non_nullable
as double,currency: null == currency ? _self.currency : currency // ignore: cast_nullable_to_non_nullable
as String,planName: null == planName ? _self.planName : planName // ignore: cast_nullable_to_non_nullable
as String,bankName: null == bankName ? _self.bankName : bankName // ignore: cast_nullable_to_non_nullable
as String,submittedAt: null == submittedAt ? _self.submittedAt : submittedAt // ignore: cast_nullable_to_non_nullable
as DateTime,
  ));
}


}

// dart format on
