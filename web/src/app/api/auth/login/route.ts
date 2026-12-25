import { NextRequest, NextResponse } from 'next/server';
import { AuthUser } from '@/types/auth';
import {
  backendErrorResponse,
  forwardToBackend,
  setRefreshCookie,
} from '../_backend';

interface BackendAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const { status, data } = await forwardToBackend('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: body.email,
        password: body.password,
        deviceInfo: request.headers.get('user-agent') ?? 'Web Admin',
      }),
    });

    if (status < 200 || status >= 300) {
      return backendErrorResponse(status, data);
    }

    const authData = data as BackendAuthResponse;

    if (authData.user.role === 'STUDENT') {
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
