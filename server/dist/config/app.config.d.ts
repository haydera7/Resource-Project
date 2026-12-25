export declare const appConfig: (() => {
    nodeEnv: string;
    port: number;
    corsOrigins: string[];
    throttleTtlMs: number;
    throttleLimit: number;
}) & import("@nestjs/config", { with: { "resolution-mode": "import" } }).ConfigFactoryKeyHost<{
    nodeEnv: string;
    port: number;
    corsOrigins: string[];
    throttleTtlMs: number;
    throttleLimit: number;
}>;
