import { NextResponse } from 'next/server';
import { db, dbEnabled, tryDb } from '@/lib/db';
import { requireUserId } from '@/lib/session';
import { TodoCreateSchema } from '@/lib/validation';
import { demoTodos } from '@/lib/demo-data';

export async function GET() {
  const userId = await requireUserId();
  const todos = await tryDb(
    (c) =>
      c.todo.findMany({
        where: { userId },
        orderBy: [{ status: 'asc' }, { position: 'asc' }, { createdAt: 'desc' }],
      }),
    demoTodos(),
  );
  return NextResponse.json({ todos, demo: !dbEnabled });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = TodoCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (!dbEnabled) {
    // demo-режим: эхо без сохранения, чтобы оптимистичные обновления клиента отработали.
    return NextResponse.json(
      {
        todo: {
          id: `demo-${Date.now()}`,
          ...parsed.data,
          dueAt: parsed.data.dueAt ?? null,
          position: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        demo: true,
      },
      { status: 201 },
    );
  }
  const userId = await requireUserId();
  const created = await db.todo.create({
    data: {
      ...parsed.data,
      userId,
      dueAt: parsed.data.dueAt ? new Date(parsed.data.dueAt) : null,
    },
  });
  return NextResponse.json({ todo: created }, { status: 201 });
}
