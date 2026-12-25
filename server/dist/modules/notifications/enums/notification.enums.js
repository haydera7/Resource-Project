"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationStatus = exports.NotificationType = exports.DevicePlatform = void 0;
var DevicePlatform;
(function (DevicePlatform) {
    DevicePlatform["ANDROID"] = "ANDROID";
})(DevicePlatform || (exports.DevicePlatform = DevicePlatform = {}));
var NotificationType;
(function (NotificationType) {
    NotificationType["PAYMENT_APPROVED"] = "PAYMENT_APPROVED";
    NotificationType["PAYMENT_REJECTED"] = "PAYMENT_REJECTED";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
var NotificationStatus;
(function (NotificationStatus) {
    NotificationStatus["PENDING"] = "PENDING";
    NotificationStatus["SENT"] = "SENT";
    NotificationStatus["FAILED"] = "FAILED";
    NotificationStatus["SKIPPED_NO_DEVICE"] = "SKIPPED_NO_DEVICE";
})(NotificationStatus || (exports.NotificationStatus = NotificationStatus = {}));
//# sourceMappingURL=notification.enums.js.map