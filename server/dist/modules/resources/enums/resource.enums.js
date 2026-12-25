"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceStatus = exports.ConversionStatus = exports.FileKind = void 0;
var FileKind;
(function (FileKind) {
    FileKind["DOCUMENT"] = "DOCUMENT";
    FileKind["PRESENTATION"] = "PRESENTATION";
    FileKind["VIDEO"] = "VIDEO";
    FileKind["IMAGE"] = "IMAGE";
})(FileKind || (exports.FileKind = FileKind = {}));
var ConversionStatus;
(function (ConversionStatus) {
    ConversionStatus["NOT_REQUIRED"] = "NOT_REQUIRED";
    ConversionStatus["PENDING"] = "PENDING";
    ConversionStatus["PROCESSING"] = "PROCESSING";
    ConversionStatus["READY"] = "READY";
    ConversionStatus["FAILED"] = "FAILED";
})(ConversionStatus || (exports.ConversionStatus = ConversionStatus = {}));
var ResourceStatus;
(function (ResourceStatus) {
    ResourceStatus["DRAFT"] = "DRAFT";
    ResourceStatus["PUBLISHED"] = "PUBLISHED";
})(ResourceStatus || (exports.ResourceStatus = ResourceStatus = {}));
//# sourceMappingURL=resource.enums.js.map