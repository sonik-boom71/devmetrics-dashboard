import { NextResponse } from 'next/server';
import { db, dbEnabled } from '@/lib/db';
import { requireUserId } from '@/lib/session';
import { TodoUpdateSchema } from '@/lib/validation';

interface Ctx {
  params: { id: string };
}

export async function PATCH(req: Request, { params }: Ctx) {
  const body = await req.json().catch(() => ({}));
  const parsed = TodoUpdateSchema.safeParse({ ...body, id: params.id });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (!dbEnabled) {
    return NextResponse.json({ todo: { ...parsed.data, updatedAt: new Date().toISOString() }, demo: true });
  }
  const userId = await requireUserId();
  const { id, ...rest } = parsed.data;
  const existing = await db.todo.findFirst({ where: { id, userId } });
  if (!existing) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const updated = await db.todo.update({
    where: { id },
    data: { ...rest, dueAt: rest.dueAt ? new Date(rest.dueAt) : rest.dueAt ?? undefined },
  });
  return NextResponse.json({ todo: updated });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!dbEnabled) return NextResponse.json({ ok: true, demo: true });
  const userId = await requireUserId();
  const existing = await db.todo.findFirst({ where: { id: params.id, userId } });
  if (!existing) return NextResponse.json({ error: 'not found' }, { status: 404 });
  await db.todo.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
