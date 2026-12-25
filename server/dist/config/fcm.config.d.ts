export declare const fcmConfig: (() => {
    serviceAccountPath: string;
    serviceAccountBase64: string;
    projectId: string;
    clientEmail: string;
    privateKey: string;
    workerConcurrency: number;
    maxAttempts: number;
    pollIntervalMs: number;
}) & import("@nestjs/config", { with: { "resolution-mode": "import" } }).ConfigFactoryKeyHost<{
    serviceAccountPath: string;
    serviceAccountBase64: string;
    projectId: string;
    clientEmail: string;
    privateKey: string;
    workerConcurrency: number;
    maxAttempts: number;
    pollIntervalMs: number;
}>;
