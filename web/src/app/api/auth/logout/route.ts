import { NextRequest, NextResponse } from 'next/server';
import {
  clearRefreshCookie,
  forwardToBackend,
  getRefreshCookie,
} from '../_backend';

export async function POST(request: NextRequest) {
  const refreshToken = await getRefreshCookie();
  const authHeader = request.headers.get('authorization');

  if (refreshToken && authHeader) {
    try {
      await forwardToBackend('/auth/logout', {
        method: 'POST',
        headers: { Authorization: authHeader },
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Best-effort revocation; always clear local cookie
    }
  }

  await clearRefreshCookie();
  return NextResponse.json({ message: 'Logged out successfully' });
}
