export declare const resourcesConfig: (() => {
    maxDocBytes: number;
    maxImageBytes: number;
    maxVideoBytes: number;
    conversionConcurrency: number;
    conversionTimeoutMs: number;
    conversionMaxRetries: number;
    conversionPollIntervalMs: number;
    sofficePath: string;
}) & import("@nestjs/config", { with: { "resolution-mode": "import" } }).ConfigFactoryKeyHost<{
    maxDocBytes: number;
    maxImageBytes: number;
    maxVideoBytes: number;
    conversionConcurrency: number;
    conversionTimeoutMs: number;
    conversionMaxRetries: number;
    conversionPollIntervalMs: number;
    sofficePath: string;
}>;
