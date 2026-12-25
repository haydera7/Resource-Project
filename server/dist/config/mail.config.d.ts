export declare const mailConfig: (() => {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
    from: string;
}) & import("@nestjs/config", { with: { "resolution-mode": "import" } }).ConfigFactoryKeyHost<{
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
    from: string;
}>;
