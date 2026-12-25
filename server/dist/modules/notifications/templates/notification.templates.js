"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildNotificationTemplate = buildNotificationTemplate;
const notification_enums_1 = require("../enums/notification.enums");
const TEMPLATE_BUILDERS = {
    [notification_enums_1.NotificationType.PAYMENT_APPROVED]: (paymentId) => ({
        title: 'Payment Approved',
        body: 'Your payment was approved. Your plan is now active.',
        data: {
            type: notification_enums_1.NotificationType.PAYMENT_APPROVED,
            paymentId,
        },
    }),
    [notification_enums_1.NotificationType.PAYMENT_REJECTED]: (paymentId) => ({
        title: 'Payment Not Approved',
        body: 'Your payment was not approved. Tap to see the reason.',
        data: {
            type: notification_enums_1.NotificationType.PAYMENT_REJECTED,
            paymentId,
        },
    }),
};
function buildNotificationTemplate(type, paymentId) {
    return TEMPLATE_BUILDERS[type](paymentId);
}
//# sourceMappingURL=notification.templates.js.map