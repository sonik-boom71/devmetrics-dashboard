import { NextResponse } from 'next/server';
import NextAuth from 'next-auth';
import { authOptions, isAuthEnabled } from '@/lib/auth';

// Если OAuth не настроен — отвечаем понятно вместо краша инициализации NextAuth.
if (!isAuthEnabled) {
  console.warn('[next-auth] GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET / NEXTAUTH_SECRET not set — auth disabled.');
}

const handler = isAuthEnabled
  ? NextAuth(authOptions)
  : async () =>
      NextResponse.json(
        {
          error: 'Auth disabled',
          hint: 'Set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET and NEXTAUTH_SECRET in env to enable.',
        },
        { status: 503 },
      );

export { handler as GET, handler as POST };
