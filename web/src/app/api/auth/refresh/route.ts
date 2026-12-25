import { NextRequest, NextResponse } from 'next/server';
import { AuthUser } from '@/types/auth';
import {
  backendErrorResponse,
  clearRefreshCookie,
  forwardToBackend,
  getRefreshCookie,
  setRefreshCookie,
} from '../_backend';

interface BackendAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export async function POST(request: NextRequest) {
  try {
    const refreshToken = await getRefreshCookie();
    if (!refreshToken) {
      return NextResponse.json(
        {
          statusCode: 401,
          error: 'Unauthorized',
          message: 'No active session',
        },
        { status: 401 },
      );
    }

    const { status, data } = await forwardToBackend('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refreshToken,
        deviceInfo: request.headers.get('user-agent') ?? 'Web Admin',
      }),
    });

    if (status < 200 || status >= 300) {
      await clearRefreshCookie();
      return backendErrorResponse(status, data);
    }

    const authData = data as BackendAuthResponse;

    if (authData.user.role === 'STUDENT') {
      await clearRefreshCookie();
      return NextResponse.json(
        {
          statusCode: 403,
          error: 'Forbidden',
          message: 'Students use the mobile app',
        },
        { status: 403 },
      );
    }

    await setRefreshCookie(authData.refreshToken);

    return NextResponse.json({
      accessToken: authData.accessToken,
      user: authData.user,
    });
  } catch {
    return NextResponse.json(
      {
        statusCode: 502,
        error: 'Bad Gateway',
        message: 'Unable to reach the authentication server.',
      },
      { status: 502 },
    );
  }
}
