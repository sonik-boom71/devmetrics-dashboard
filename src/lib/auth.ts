import type { NextAuthOptions } from 'next-auth';
import GitHubProvider from 'next-auth/providers/github';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { db, dbEnabled } from './db';

export const isAuthEnabled = Boolean(
  process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET && process.env.NEXTAUTH_SECRET,
);

// Гарантируем валидный объект options, чтобы NextAuth не падал при инициализации.
// Если auth выключен, провайдеры пусты — попытка зайти редиректит на /login с подсказкой.
export const authOptions: NextAuthOptions = {
  adapter: dbEnabled ? PrismaAdapter(db) : undefined,
  secret: process.env.NEXTAUTH_SECRET ?? 'devmetrics-dev-only-secret-change-me',
  providers: isAuthEnabled
    ? [
        GitHubProvider({
          clientId: process.env.GITHUB_CLIENT_ID!,
          clientSecret: process.env.GITHUB_CLIENT_SECRET!,
          authorization: { params: { scope: 'read:user user:email repo notifications gist' } },
        }),
      ]
    : [],
  session: { strategy: dbEnabled ? 'database' : 'jwt' },
  callbacks: {
    async signIn({ user, profile, account }) {
      if (!dbEnabled) return true;
      if (account?.provider === 'github' && profile && 'login' in profile) {
        try {
          await db.user.update({
            where: { id: user.id },
            data: { githubLogin: String((profile as { login: string }).login) },
          });
        } catch {
          /* пользователь только что создан */
        }
      }
      return true;
    },
    async session({ session, user }) {
      if (session.user && user) {
        (session.user as { id?: string }).id = user.id;
        if (dbEnabled) {
          try {
            const dbUser = await db.user.findUnique({
              where: { id: user.id },
              select: { githubLogin: true },
            });
            (session.user as { githubLogin?: string }).githubLogin = dbUser?.githubLogin ?? undefined;
          } catch {
            /* ignore */
          }
        }
      }
      return session;
    },
  },
  pages: { signIn: '/login' },
};
