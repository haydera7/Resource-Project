import { ConfigService } from '@nestjs/config';
export declare class ReportsCacheService {
    private readonly store;
    private readonly ttlMs;
    constructor(configService: ConfigService);
    getOrSet<T>(key: string, loader: () => Promise<T>): Promise<T>;
    clear(): void;
}
