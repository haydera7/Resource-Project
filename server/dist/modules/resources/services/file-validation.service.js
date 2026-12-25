"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileValidationService = exports.ALLOWED_FILE_TYPES = void 0;
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const resource_enums_1 = require("../enums/resource.enums");
exports.ALLOWED_FILE_TYPES = {
    '.pdf': {
        extension: '.pdf',
        mimeTypes: ['application/pdf'],
        fileKind: resource_enums_1.FileKind.DOCUMENT,
        magicFamily: 'pdf',
        sizeLimitKey: 'maxDocBytes',
        requiresConversion: false,
    },
    '.doc': {
        extension: '.doc',
        mimeTypes: ['application/msword'],
        fileKind: resource_enums_1.FileKind.DOCUMENT,
        magicFamily: 'ole2',
        sizeLimitKey: 'maxDocBytes',
        requiresConversion: true,
    },
    '.docx': {
        extension: '.docx',
        mimeTypes: [
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        fileKind: resource_enums_1.FileKind.DOCUMENT,
        magicFamily: 'zip',
        sizeLimitKey: 'maxDocBytes',
        requiresConversion: true,
    },
    '.ppt': {
        extension: '.ppt',
        mimeTypes: ['application/vnd.ms-powerpoint'],
        fileKind: resource_enums_1.FileKind.PRESENTATION,
        magicFamily: 'ole2',
        sizeLimitKey: 'maxDocBytes',
        requiresConversion: true,
    },
    '.pptx': {
        extension: '.pptx',
        mimeTypes: [
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        ],
        fileKind: resource_enums_1.FileKind.PRESENTATION,
        magicFamily: 'zip',
        sizeLimitKey: 'maxDocBytes',
        requiresConversion: true,
    },
    '.jpg': {
        extension: '.jpg',
        mimeTypes: ['image/jpeg'],
        fileKind: resource_enums_1.FileKind.IMAGE,
        magicFamily: 'jpg',
        sizeLimitKey: 'maxImageBytes',
        requiresConversion: false,
    },
    '.jpeg': {
        extension: '.jpeg',
        mimeTypes: ['image/jpeg'],
        fileKind: resource_enums_1.FileKind.IMAGE,
        magicFamily: 'jpg',
        sizeLimitKey: 'maxImageBytes',
        requiresConversion: false,
    },
    '.png': {
        extension: '.png',
        mimeTypes: ['image/png'],
        fileKind: resource_enums_1.FileKind.IMAGE,
        magicFamily: 'png',
        sizeLimitKey: 'maxImageBytes',
        requiresConversion: false,
    },
    '.webp': {
        extension: '.webp',
        mimeTypes: ['image/webp'],
        fileKind: resource_enums_1.FileKind.IMAGE,
        magicFamily: 'webp',
        sizeLimitKey: 'maxImageBytes',
        requiresConversion: false,
    },
    '.mp4': {
        extension: '.mp4',
        mimeTypes: ['video/mp4'],
        fileKind: resource_enums_1.FileKind.VIDEO,
        magicFamily: 'mp4',
        sizeLimitKey: 'maxVideoBytes',
        requiresConversion: false,
    },
    '.webm': {
        extension: '.webm',
        mimeTypes: ['video/webm'],
        fileKind: resource_enums_1.FileKind.VIDEO,
        magicFamily: 'webm',
        sizeLimitKey: 'maxVideoBytes',
        requiresConversion: false,
    },
};
let FileValidationService = class FileValidationService {
    configService;
    constructor(configService) {
        this.configService = configService;
    }
    sanitizeDisplayFilename(originalName) {
        const base = (0, node_path_1.basename)(originalName || 'file');
        const cleaned = base.replace(/[^\w.\- ()]/g, '_').trim();
        return (cleaned || 'file').slice(0, 255);
    }
    async validateTempFile(file, allowedKinds) {
        if (!file || !file.path) {
            throw new common_1.BadRequestException('File is required');
        }
        if (file.size <= 0) {
            throw new common_1.BadRequestException('Uploaded file cannot be empty');
        }
        const ext = (0, node_path_1.extname)(file.originalname || '').toLowerCase();
        const spec = exports.ALLOWED_FILE_TYPES[ext];
        if (!spec || (allowedKinds && !allowedKinds.includes(spec.fileKind))) {
            throw new common_1.BadRequestException(`Unsupported file extension "${ext || 'none'}"`);
        }
        const declaredMime = (file.mimetype || '').toLowerCase();
        if (!spec.mimeTypes.includes(declaredMime)) {
            throw new common_1.BadRequestException(`MIME type "${declaredMime}" does not match extension "${ext}"`);
        }
        const maxBytes = this.getMaxBytes(spec.sizeLimitKey);
        if (file.size > maxBytes) {
            const maxMb = Math.round(maxBytes / (1024 * 1024));
            throw new common_1.PayloadTooLargeException(`File exceeds maximum allowed size of ${maxMb} MB for ${spec.fileKind}`);
        }
        const header = await this.readMagicBytes(file.path, 16);
        if (!this.matchesMagicFamily(header, spec.magicFamily)) {
            throw new common_1.BadRequestException(`File content does not match declared ${ext} format`);
        }
        return {
            spec,
            sanitizedOriginalName: this.sanitizeDisplayFilename(file.originalname),
            extension: ext,
            mimeType: declaredMime,
            sizeBytes: file.size,
        };
    }
    getMaxBytes(key) {
        const configVal = this.configService.get(`resources.${key}`);
        if (configVal && configVal > 0) {
            return configVal;
        }
        switch (key) {
            case 'maxImageBytes':
                return 10 * 1024 * 1024;
            case 'maxVideoBytes':
                return 500 * 1024 * 1024;
            case 'maxDocBytes':
            default:
                return 50 * 1024 * 1024;
        }
    }
    async readMagicBytes(filePath, length) {
        const handle = await (0, promises_1.open)(filePath, 'r');
        try {
            const buffer = Buffer.alloc(length);
            const { bytesRead } = await handle.read(buffer, 0, length, 0);
            return buffer.subarray(0, bytesRead);
        }
        finally {
            await handle.close();
        }
    }
    matchesMagicFamily(buf, family) {
        switch (family) {
            case 'pdf':
                return (buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-');
            case 'png':
                return (buf.length >= 8 &&
                    buf[0] === 0x89 &&
                    buf[1] === 0x50 &&
                    buf[2] === 0x4e &&
                    buf[3] === 0x47 &&
                    buf[4] === 0x0d &&
                    buf[5] === 0x0a &&
                    buf[6] === 0x1a &&
                    buf[7] === 0x0a);
            case 'jpg':
                return (buf.length >= 3 &&
                    buf[0] === 0xff &&
                    buf[1] === 0xd8 &&
                    buf[2] === 0xff);
            case 'webp':
                return (buf.length >= 12 &&
                    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
                    buf.subarray(8, 12).toString('ascii') === 'WEBP');
            case 'ole2':
                return (buf.length >= 8 &&
                    buf[0] === 0xd0 &&
                    buf[1] === 0xcf &&
                    buf[2] === 0x11 &&
                    buf[3] === 0xe0 &&
                    buf[4] === 0xa1 &&
                    buf[5] === 0xb1 &&
                    buf[6] === 0x1a &&
                    buf[7] === 0xe1);
            case 'zip':
                return (buf.length >= 4 &&
                    buf[0] === 0x50 &&
                    buf[1] === 0x4b &&
                    ((buf[2] === 0x03 && buf[3] === 0x04) ||
                        (buf[2] === 0x05 && buf[3] === 0x06)));
            case 'mp4':
                return (buf.length >= 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp');
            case 'webm':
                return (buf.length >= 4 &&
                    buf[0] === 0x1a &&
                    buf[1] === 0x45 &&
                    buf[2] === 0xdf &&
                    buf[3] === 0xa3);
        }
    }
};
exports.FileValidationService = FileValidationService;
exports.FileValidationService = FileValidationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FileValidationService);
//# sourceMappingURL=file-validation.service.js.map