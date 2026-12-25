export interface ApiErrorResponse {
    statusCode: number;
    error: string;
    code?: string;
    message: string | string[];
    details?: Record<string, unknown>;
    path: string;
    timestamp: string;
}
