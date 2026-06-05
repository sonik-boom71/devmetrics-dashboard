import type { NextAuthOptions } from 'next-auth';
import GitHubProvider from 'next-auth/providers/github';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { db } from './db';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID ?? '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? '',
      authorization: { params: { scope: 'read:user user:email repo notifications gist' } },
    }),
  ],
  session: { strategy: 'database' },
  callbacks: {
    async signIn({ user, profile, account }) {
      if (account?.provider === 'github' && profile && 'login' in profile) {
        try {
          await db.user.update({
            where: { id: user.id },
            data: { githubLogin: String((profile as { login: string }).login) },
          });
        } catch {
          // user может быть только что создан — adapter сам разрулит на следующем входе
        }
      }
      return true;
    },
    async session({ session, user }) {
      if (session.user) {
        (session.user as { id?: string }).id = user.id;
        const dbUser = await db.user.findUnique({
          where: { id: user.id },
          select: { githubLogin: true },
        });
        (session.user as { githubLogin?: string }).githubLogin = dbUser?.githubLogin ?? undefined;
      }
      return session;
    },
  },
  pages: { signIn: '/login' },
};

export const isAuthEnabled = Boolean(
  process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET,
);
