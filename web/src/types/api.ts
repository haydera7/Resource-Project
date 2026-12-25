export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface BackendErrorPayload {
  statusCode: number;
  error: string;
  code?: string;
  message: string | string[];
  details?: Record<string, unknown>;
  path: string;
  timestamp: string;
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly error: string;
  readonly code?: string;
  readonly messages: string[];
  readonly details?: Record<string, unknown>;
  readonly path?: string;
  readonly timestamp?: string;

  constructor(params: {
    statusCode: number;
    error: string;
    code?: string;
    message: string | string[];
    details?: Record<string, unknown>;
    path?: string;
    timestamp?: string;
  }) {
    const messages = Array.isArray(params.message)
      ? params.message
      : [params.message];
    super(messages[0] ?? params.error);
    this.name = 'ApiError';
    this.statusCode = params.statusCode;
    this.error = params.error;
    this.code = params.code;
    this.messages = messages;
    this.details = params.details;
    this.path = params.path;
    this.timestamp = params.timestamp;
  }
}
