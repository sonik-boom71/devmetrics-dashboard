import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { db } from './db';

const DEMO_EMAIL = 'demo@devmetrics.local';

// В деморежиме мы возвращаем демо-юзера, чтобы UI был интерактивным без OAuth.
export async function requireUserId(): Promise<string> {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (userId) return userId;
  const demo = await db.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      email: DEMO_EMAIL,
      name: 'Demo Developer',
      githubLogin: 'octocat',
    },
  });
  return demo.id;
}
