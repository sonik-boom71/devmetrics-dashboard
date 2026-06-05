import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUserId } from '@/lib/session';
import { TodoCreateSchema } from '@/lib/validation';

export async function GET() {
  const userId = await requireUserId();
  const todos = await db.todo.findMany({
    where: { userId },
    orderBy: [{ status: 'asc' }, { position: 'asc' }, { createdAt: 'desc' }],
  });
  return NextResponse.json({ todos });
}

export async function POST(req: Request) {
  const userId = await requireUserId();
  const body = await req.json().catch(() => ({}));
  const parsed = TodoCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const created = await db.todo.create({
    data: {
      ...parsed.data,
      userId,
      dueAt: parsed.data.dueAt ? new Date(parsed.data.dueAt) : null,
    },
  });
  return NextResponse.json({ todo: created }, { status: 201 });
}
