import axios from 'axios';
import {
  apiGet,
  apiPatch,
  apiPost,
  normalizeApiError,
} from '@/lib/api-client';
import {
  ChangePasswordFormValues,
  ForgotPasswordFormValues,
  LoginFormValues,
  ResetPasswordFormValues,
  UpdateProfileFormValues,
} from '@/lib/auth-schemas';
import { PaginatedResponse } from '@/types/api';
import { AuthTokensResponse, AuthUser, Faculty } from '@/types/auth';

export const authService = {
  async login(values: LoginFormValues): Promise<AuthTokensResponse> {
    try {
      const response = await axios.post<AuthTokensResponse>(
        '/api/auth/login',
        values,
        { withCredentials: true },
      );
      return response.data;
    } catch (error) {
      throw normalizeApiError(error);
    }
  },

  async refresh(): Promise<AuthTokensResponse> {
    try {
      const response = await axios.post<AuthTokensResponse>(
        '/api/auth/refresh',
        {},
        { withCredentials: true },
      );
      return response.data;
    } catch (error) {
      throw normalizeApiError(error);
    }
  },

  async logout(accessToken: string | null): Promise<void> {
    try {
      await axios.post(
        '/api/auth/logout',
        {},
        {
          withCredentials: true,
          headers: accessToken
            ? { Authorization: `Bearer ${accessToken}` }
            : undefined,
        },
      );
    } catch {
      // Best-effort logout
    }
  },

  async logoutAll(accessToken: string | null): Promise<void> {
    try {
      await axios.post(
        '/api/auth/logout-all',
        {},
        {
          withCredentials: true,
          headers: accessToken
            ? { Authorization: `Bearer ${accessToken}` }
            : undefined,
        },
      );
    } catch {
      // Best-effort logout
    }
  },

  forgotPassword(values: ForgotPasswordFormValues): Promise<{ message: string }> {
    return apiPost<{ message: string }>('/auth/forgot-password', values);
  },

  resetPassword(values: ResetPasswordFormValues): Promise<{ message: string }> {
    return apiPost<{ message: string }>('/auth/reset-password', values);
  },

  changePassword(
    values: Pick<ChangePasswordFormValues, 'currentPassword' | 'newPassword'>,
  ): Promise<{ message: string }> {
    return apiPost<{ message: string }>('/auth/change-password', values);
  },

  getMe(): Promise<AuthUser> {
    return apiGet<AuthUser>('/auth/me');
  },

  updateMe(values: UpdateProfileFormValues): Promise<AuthUser> {
    return apiPatch<AuthUser>('/auth/me', {
      fullName: values.fullName,
      phone: values.phone ? values.phone : null,
    });
  },

  listFaculties(): Promise<PaginatedResponse<Faculty>> {
    return apiGet<PaginatedResponse<Faculty>>('/academic/faculties', {
      params: { page: 1, limit: 100 },
    });
  },
};
