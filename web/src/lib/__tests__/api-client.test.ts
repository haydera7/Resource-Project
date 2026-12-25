import { AxiosHeaders, AxiosResponse } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient, registerApiAuthHooks } from '@/lib/api-client';
import { ApiError } from '@/types/api';

describe('apiClient 401 refresh-and-retry', () => {
  let currentToken: string | null = 'expired-token';

  beforeEach(() => {
    currentToken = 'expired-token';
  });

  it('refreshes once on 401 and retries the original request', async () => {
    const onUnauthorized = vi.fn(async () => {
      currentToken = 'fresh-token';
      return currentToken;
    });

    registerApiAuthHooks({
      getAccessToken: () => currentToken,
      onUnauthorized,
    });

    let callCount = 0;
    apiClient.defaults.adapter = async (config) => {
      callCount += 1;
      if (config.headers.Authorization === 'Bearer expired-token') {
        throw {
          isAxiosError: true,
          config,
          response: {
            status: 401,
            statusText: 'Unauthorized',
            headers: new AxiosHeaders(),
            config,
            data: {
              statusCode: 401,
              error: 'Unauthorized',
              message: 'Token expired',
              path: '/api/v1/auth/me',
              timestamp: new Date().toISOString(),
            },
          },
        };
      }

      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: new AxiosHeaders(),
        config,
      } as AxiosResponse;
    };

    const res = await apiClient.get<{ ok: boolean }>('/auth/me');
    expect(res.data.ok).toBe(true);
    expect(callCount).toBe(2);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('rejects with normalized ApiError when refresh returns null', async () => {
    const onUnauthorized = vi.fn(async () => null);

    registerApiAuthHooks({
      getAccessToken: () => currentToken,
      onUnauthorized,
    });

    apiClient.defaults.adapter = async (config) => {
      throw {
        isAxiosError: true,
        config,
        response: {
          status: 401,
          statusText: 'Unauthorized',
          headers: new AxiosHeaders(),
          config,
          data: {
            statusCode: 401,
            error: 'Unauthorized',
            message: 'Session expired',
            path: '/api/v1/auth/me',
            timestamp: new Date().toISOString(),
          },
        },
      };
    };

    await expect(apiClient.get('/auth/me')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});
