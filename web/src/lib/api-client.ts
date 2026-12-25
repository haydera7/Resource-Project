import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios';
import { env } from '@/lib/env';
import { ApiError, BackendErrorPayload } from '@/types/api';

export interface ApiAuthHooks {
  getAccessToken?: () => string | null;
  /**
   * Called on 401 Unauthorized responses.
   * Return a new access token if refresh succeeded, or null to trigger logout/redirect.
   */
  onUnauthorized?: () => Promise<string | null> | void;
}

let authHooks: ApiAuthHooks = {};

export function registerApiAuthHooks(hooks: ApiAuthHooks): void {
  authHooks = { ...authHooks, ...hooks };
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<Partial<BackendErrorPayload>>;
    const statusCode = axiosError.response?.status ?? 0;
    const data = axiosError.response?.data;

    if (data && (data.message || data.error)) {
      return new ApiError({
        statusCode: data.statusCode ?? statusCode,
        error: data.error ?? 'Request Failed',
        code: data.code,
        message: data.message ?? axiosError.message,
        details: data.details,
        path: data.path,
        timestamp: data.timestamp,
      });
    }

    if (axiosError.code === 'ECONNABORTED') {
      return new ApiError({
        statusCode: 408,
        error: 'Request Timeout',
        message: 'The server took too long to respond. Please try again.',
      });
    }

    if (!axiosError.response) {
      return new ApiError({
        statusCode: 0,
        error: 'Network Error',
        message:
          'Unable to reach the server. Please check your internet connection.',
      });
    }

    return new ApiError({
      statusCode,
      error: axiosError.response.statusText || 'Request Failed',
      message: axiosError.message,
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      statusCode: 500,
      error: 'Unexpected Error',
      message: error.message,
    });
  }

  return new ApiError({
    statusCode: 500,
    error: 'Unexpected Error',
    message: 'An unexpected error occurred.',
  });
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
  timeout: 30_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authHooks.getAccessToken?.();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Let the browser set the multipart boundary when sending FormData
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      authHooks.onUnauthorized
    ) {
      originalRequest._retry = true;
      const newToken = await authHooks.onUnauthorized();
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(normalizeApiError(error));
  },
);

export async function apiGet<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.get<T>(url, config);
  return response.data;
}

export async function apiPost<TResponse, TBody = unknown>(
  url: string,
  body?: TBody,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const response = await apiClient.post<TResponse>(url, body, config);
  return response.data;
}

export async function apiPatch<TResponse, TBody = unknown>(
  url: string,
  body?: TBody,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const response = await apiClient.patch<TResponse>(url, body, config);
  return response.data;
}

export async function apiPut<TResponse, TBody = unknown>(
  url: string,
  body?: TBody,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const response = await apiClient.put<TResponse>(url, body, config);
  return response.data;
}

export async function apiDelete<TResponse = void>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const response = await apiClient.delete<TResponse>(url, config);
  return response.data;
}

export async function apiUpload<TResponse>(
  url: string,
  formData: FormData,
  config?: AxiosRequestConfig,
): Promise<TResponse> {
  const response = await apiClient.post<TResponse>(url, formData, config);
  return response.data;
}
