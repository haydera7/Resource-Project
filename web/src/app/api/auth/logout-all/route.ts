import { NextRequest, NextResponse } from 'next/server';
import { clearRefreshCookie, forwardToBackend } from '../_backend';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');

  if (authHeader) {
    try {
      await forwardToBackend('/auth/logout-all', {
        method: 'POST',
        headers: { Authorization: authHeader },
      });
    } catch {
      // Best-effort revocation; always clear local cookie
    }
  }

  await clearRefreshCookie();
  return NextResponse.json({
    message: 'Logged out from all devices successfully',
  });
}
