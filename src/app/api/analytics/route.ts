import { NextResponse } from 'next/server';
import { dbEnabled, tryDb } from '@/lib/db';
import { requireUserId } from '@/lib/session';
import { demoPomodoroSessions, demoTechLogs, demoTodos } from '@/lib/demo-data';

export async function GET(req: Request) {
  const userId = await requireUserId();
  const url = new URL(req.url);
  const days = Math.min(Number(url.searchParams.get('days') ?? 30), 365);
  const since = new Date(Date.now() - days * 86400e3);

  const sessions = await tryDb(
    (c) =>
      c.pomodoroSession.findMany({
        where: { userId, startedAt: { gte: since } },
        select: { duration: true, startedAt: true, kind: true },
      }),
    demoPomodoroSessions()
      .filter((s) => new Date(s.startedAt) >= since)
      .map((s) => ({ duration: s.duration, startedAt: new Date(s.startedAt), kind: s.kind })),
  );

  const techLogs = await tryDb(
    (c) =>
      c.techLog.findMany({
        where: { userId, loggedAt: { gte: since } },
        select: { tech: true, minutes: true, loggedAt: true },
      }),
    demoTechLogs()
      .filter((t) => new Date(t.loggedAt) >= since)
      .map((t) => ({ tech: t.tech, minutes: t.minutes, loggedAt: new Date(t.loggedAt) })),
  );

  const todos = await tryDb(
    (c) => c.todo.findMany({ where: { userId }, select: { status: true, priority: true, tags: true } }),
    demoTodos().map((t) => ({ status: t.status, priority: t.priority, tags: t.tags })),
  );

  const focusByDay = new Map<string, number>();
  for (const s of sessions) {
    if (s.kind !== 'work') continue;
    const key = (s.startedAt instanceof Date ? s.startedAt : new Date(s.startedAt)).toISOString().slice(0, 10);
    focusByDay.set(key, (focusByDay.get(key) ?? 0) + Math.round(s.duration / 60));
  }
  const focusSeries: { date: string; minutes: number }[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const dt = new Date(Date.now() - d * 86400e3);
    const key = dt.toISOString().slice(0, 10);
    focusSeries.push({ date: key, minutes: focusByDay.get(key) ?? 0 });
  }

  const techMap = new Map<string, number>();
  for (const t of techLogs) techMap.set(t.tech, (techMap.get(t.tech) ?? 0) + t.minutes);
  const techBreakdown = Array.from(techMap.entries())
    .map(([tech, minutes]) => ({ tech, minutes }))
    .sort((a, b) => b.minutes - a.minutes);

  const todoBuckets = todos.reduce<Record<string, number>>((acc, t) => {
    acc[t.status] = (acc[t.status] ?? 0) + 1;
    return acc;
  }, {});

  return NextResponse.json({
    focusSeries,
    techBreakdown,
    todoBuckets,
    totals: {
      focusMinutes: focusSeries.reduce((a, b) => a + b.minutes, 0),
      sessions: sessions.filter((s) => s.kind === 'work').length,
      tasksDone: todos.filter((t) => t.status === 'done').length,
    },
    demo: !dbEnabled,
  });
}
