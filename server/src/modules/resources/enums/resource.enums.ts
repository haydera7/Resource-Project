export enum FileKind {
  DOCUMENT = 'DOCUMENT',
  PRESENTATION = 'PRESENTATION',
  VIDEO = 'VIDEO',
  IMAGE = 'IMAGE',
}

export enum ConversionStatus {
  NOT_REQUIRED = 'NOT_REQUIRED',
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  FAILED = 'FAILED',
}

export enum ResourceStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}
