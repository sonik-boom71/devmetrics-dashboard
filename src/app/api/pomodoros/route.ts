import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUserId } from '@/lib/session';
import { PomodoroSchema } from '@/lib/validation';

export async function GET(req: Request) {
  const userId = await requireUserId();
  const url = new URL(req.url);
  const days = Math.min(Number(url.searchParams.get('days') ?? 30), 365);
  const since = new Date(Date.now() - days * 86400e3);
  const sessions = await db.pomodoroSession.findMany({
    where: { userId, startedAt: { gte: since } },
    orderBy: { startedAt: 'desc' },
    include: { todo: { select: { id: true, title: true } } },
    take: 500,
  });
  return NextResponse.json({ sessions });
}

export async function POST(req: Request) {
  const userId = await requireUserId();
  const body = await req.json().catch(() => ({}));
  const parsed = PomodoroSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const created = await db.pomodoroSession.create({
    data: {
      userId,
      todoId: parsed.data.todoId ?? null,
      kind: parsed.data.kind,
      duration: parsed.data.duration,
      planned: parsed.data.planned,
      endedAt: new Date(),
      tech: parsed.data.tech ?? null,
    },
  });
  if (parsed.data.tech) {
    for (const t of parsed.data.tech.split(',').map((s) => s.trim()).filter(Boolean)) {
      await db.techLog.create({
        data: { userId, tech: t, minutes: Math.round(parsed.data.duration / 60) },
      });
    }
  }
  return NextResponse.json({ session: created }, { status: 201 });
}
