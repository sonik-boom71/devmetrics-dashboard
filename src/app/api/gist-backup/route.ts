import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions, isAuthEnabled } from '@/lib/auth';
import { db, dbEnabled } from '@/lib/db';
import { requireUserId } from '@/lib/session';

interface BackupPayload {
  todos: unknown[];
  articles: unknown[];
  pomodoros: unknown[];
}

async function getAccessToken(userId: string): Promise<string | null> {
  const account = await db.account.findFirst({
    where: { userId, provider: 'github' },
    select: { access_token: true },
  });
  return account?.access_token ?? null;
}

export async function POST() {
  if (!isAuthEnabled || !dbEnabled) {
    return NextResponse.json(
      { error: 'Backup requires GitHub OAuth + database. Configure GITHUB_CLIENT_ID/SECRET and DATABASE_URL.' },
      { status: 400 },
    );
  }
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'auth required' }, { status: 401 });
  }
  const userId = await requireUserId();
  const token = await getAccessToken(userId);
  if (!token) return NextResponse.json({ error: 'github token missing' }, { status: 400 });

  const [todos, articles, pomodoros] = await Promise.all([
    db.todo.findMany({ where: { userId } }),
    db.savedArticle.findMany({ where: { userId } }),
    db.pomodoroSession.findMany({ where: { userId } }),
  ]);
  const payload: BackupPayload = { todos, articles, pomodoros };
  const res = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      description: `DevMetrics backup ${new Date().toISOString()}`,
      public: false,
      files: { 'devmetrics-backup.json': { content: JSON.stringify(payload, null, 2) } },
    }),
  });
  if (!res.ok) {
    return NextResponse.json({ error: `gist create failed: ${res.status}` }, { status: 502 });
  }
  const gist = (await res.json()) as { html_url: string; id: string };
  return NextResponse.json({ url: gist.html_url, id: gist.id });
}
