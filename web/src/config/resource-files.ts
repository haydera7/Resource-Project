export type FileKind = 'DOCUMENT' | 'PRESENTATION' | 'VIDEO' | 'IMAGE';

/**
 * Mirrors the backend allowed file types and size limits
 * (server/src/modules/resources/services/file-validation.service.ts & resources.config.ts).
 * Keep these values in sync with backend configuration.
 */
export const RESOURCE_SIZE_LIMITS_BYTES = {
  DOCUMENT: 50 * 1024 * 1024, // 50 MB
  PRESENTATION: 50 * 1024 * 1024, // 50 MB
  IMAGE: 10 * 1024 * 1024, // 10 MB
  VIDEO: 500 * 1024 * 1024, // 500 MB
} as const;

export interface AllowedResourceFileSpec {
  extension: string;
  mimeTypes: readonly string[];
  fileKind: FileKind;
  requiresConversion: boolean;
  maxBytes: number;
}

export const ALLOWED_RESOURCE_FILE_TYPES: Record<
  string,
  AllowedResourceFileSpec
> = {
  '.pdf': {
    extension: '.pdf',
    mimeTypes: ['application/pdf'],
    fileKind: 'DOCUMENT',
    requiresConversion: false,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.DOCUMENT,
  },
  '.doc': {
    extension: '.doc',
    mimeTypes: ['application/msword'],
    fileKind: 'DOCUMENT',
    requiresConversion: true,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.DOCUMENT,
  },
  '.docx': {
    extension: '.docx',
    mimeTypes: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    fileKind: 'DOCUMENT',
    requiresConversion: true,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.DOCUMENT,
  },
  '.ppt': {
    extension: '.ppt',
    mimeTypes: ['application/vnd.ms-powerpoint'],
    fileKind: 'PRESENTATION',
    requiresConversion: true,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.PRESENTATION,
  },
  '.pptx': {
    extension: '.pptx',
    mimeTypes: [
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ],
    fileKind: 'PRESENTATION',
    requiresConversion: true,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.PRESENTATION,
  },
  '.jpg': {
    extension: '.jpg',
    mimeTypes: ['image/jpeg'],
    fileKind: 'IMAGE',
    requiresConversion: false,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.IMAGE,
  },
  '.jpeg': {
    extension: '.jpeg',
    mimeTypes: ['image/jpeg'],
    fileKind: 'IMAGE',
    requiresConversion: false,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.IMAGE,
  },
  '.png': {
    extension: '.png',
    mimeTypes: ['image/png'],
    fileKind: 'IMAGE',
    requiresConversion: false,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.IMAGE,
  },
  '.webp': {
    extension: '.webp',
    mimeTypes: ['image/webp'],
    fileKind: 'IMAGE',
    requiresConversion: false,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.IMAGE,
  },
  '.mp4': {
    extension: '.mp4',
    mimeTypes: ['video/mp4'],
    fileKind: 'VIDEO',
    requiresConversion: false,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.VIDEO,
  },
  '.webm': {
    extension: '.webm',
    mimeTypes: ['video/webm'],
    fileKind: 'VIDEO',
    requiresConversion: false,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.VIDEO,
  },
  '.mov': {
    extension: '.mov',
    mimeTypes: ['video/quicktime'],
    fileKind: 'VIDEO',
    requiresConversion: false,
    maxBytes: RESOURCE_SIZE_LIMITS_BYTES.VIDEO,
  },
};

export const ACCEPTED_RESOURCE_EXTENSIONS = Object.keys(
  ALLOWED_RESOURCE_FILE_TYPES,
).join(',');

export const EXAM_ALLOWED_FILE_KINDS: readonly FileKind[] = [
  'DOCUMENT',
  'IMAGE',
];

export const ALLOWED_EXAM_FILE_TYPES: Record<string, AllowedResourceFileSpec> =
  Object.fromEntries(
    Object.entries(ALLOWED_RESOURCE_FILE_TYPES).filter(([, spec]) =>
      EXAM_ALLOWED_FILE_KINDS.includes(spec.fileKind),
    ),
  );

export const ACCEPTED_EXAM_EXTENSIONS = Object.keys(
  ALLOWED_EXAM_FILE_TYPES,
).join(',');

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  spec?: AllowedResourceFileSpec;
}

export interface ValidateFileOptions {
  allowedKinds?: readonly FileKind[];
}

export function validateResourceFile(
  file: Pick<File, 'name' | 'type' | 'size'>,
  options?: ValidateFileOptions,
): FileValidationResult {
  if (file.size <= 0) {
    return { valid: false, error: 'Selected file cannot be empty.' };
  }

  const dotIndex = file.name.lastIndexOf('.');
  const ext = dotIndex >= 0 ? file.name.slice(dotIndex).toLowerCase() : '';
  const spec = ALLOWED_RESOURCE_FILE_TYPES[ext];

  if (!spec) {
    return {
      valid: false,
      error: `Unsupported file type "${ext || 'unknown'}". Allowed: PDF, DOC, DOCX, PPT, PPTX, JPG, PNG, WEBP, MP4, WEBM, MOV.`,
    };
  }

  if (
    options?.allowedKinds &&
    !options.allowedKinds.includes(spec.fileKind)
  ) {
    return {
      valid: false,
      error: `File type "${ext}" is not allowed here. Allowed: PDF, DOC, DOCX, JPG, PNG, WEBP.`,
    };
  }

  const mime = file.type.toLowerCase();
  if (mime && !spec.mimeTypes.includes(mime)) {
    return {
      valid: false,
      error: `File MIME type (${mime}) does not match the ${ext} extension.`,
    };
  }

  if (file.size > spec.maxBytes) {
    const maxMb = Math.round(spec.maxBytes / (1024 * 1024));
    return {
      valid: false,
      error: `File is too large (${formatBytes(file.size)}). Maximum allowed for ${spec.fileKind.toLowerCase()} is ${maxMb} MB.`,
    };
  }

  return { valid: true, spec };
}

export function validateExamFile(
  file: Pick<File, 'name' | 'type' | 'size'>,
): FileValidationResult {
  return validateResourceFile(file, {
    allowedKinds: EXAM_ALLOWED_FILE_KINDS,
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}
