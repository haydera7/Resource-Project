import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

@Injectable()
export class ReportsCacheService {
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly ttlMs: number;

  constructor(configService: ConfigService) {
    this.ttlMs = configService.get<number>('reports.cacheTtlMs', 30000);
  }

  async getOrSet<T>(key: string, loader: () => Promise<T>): Promise<T> {
    if (this.ttlMs <= 0) {
      return loader();
    }

    const now = Date.now();
    const existing = this.store.get(key) as CacheEntry<T> | undefined;
    if (existing && existing.expiresAt > now) {
      return existing.value;
    }

    const value = await loader();
    this.store.set(key, { value, expiresAt: now + this.ttlMs });
    return value;
  }

  clear(): void {
    this.store.clear();
  }
}
