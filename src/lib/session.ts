import { getServerSession } from 'next-auth';
import { authOptions, isAuthEnabled } from './auth';
import { db, dbEnabled } from './db';
import { DEMO_USER_ID } from './demo-data';

const DEMO_EMAIL = 'demo@devmetrics.local';

// В деморежиме (БД не настроена ИЛИ нет OAuth) — возвращаем фиксированный ID demo-юзера,
// чтобы UI был интерактивным без OAuth и без подключения к БД.
export async function requireUserId(): Promise<string> {
  if (!dbEnabled) return DEMO_USER_ID;

  if (isAuthEnabled) {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (userId) return userId;
  }

  try {
    const demo = await db.user.upsert({
      where: { email: DEMO_EMAIL },
      update: {},
      create: { email: DEMO_EMAIL, name: 'Demo Developer', githubLogin: 'octocat' },
    });
    return demo.id;
  } catch {
    return DEMO_USER_ID;
  }
}
