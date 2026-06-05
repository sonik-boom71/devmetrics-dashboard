import { NextResponse } from 'next/server';
import { db, dbEnabled, tryDb } from '@/lib/db';
import { requireUserId } from '@/lib/session';
import { SavedArticleSchema } from '@/lib/validation';
import { demoArticles } from '@/lib/demo-data';

export async function GET(req: Request) {
  const userId = await requireUserId();
  const q = new URL(req.url).searchParams.get('q')?.toLowerCase() ?? '';
  const tag = new URL(req.url).searchParams.get('tag')?.toLowerCase() ?? '';
  const articles = await tryDb(
    (c) => c.savedArticle.findMany({ where: { userId }, orderBy: { savedAt: 'desc' }, take: 200 }),
    demoArticles(),
  );
  const filtered = articles.filter((a) => {
    if (q && !`${a.title} ${a.excerpt ?? ''} ${a.source ?? ''}`.toLowerCase().includes(q)) return false;
    if (tag && !a.tags.toLowerCase().split(',').includes(tag)) return false;
    return true;
  });
  return NextResponse.json({ articles: filtered, demo: !dbEnabled });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = SavedArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (!dbEnabled) {
    return NextResponse.json(
      {
        article: {
          id: `demo-${Date.now()}`,
          ...parsed.data,
          read: false,
          savedAt: new Date().toISOString(),
        },
        demo: true,
      },
      { status: 201 },
    );
  }
  const userId = await requireUserId();
  const saved = await db.savedArticle.upsert({
    where: { userId_url: { userId, url: parsed.data.url } },
    update: { title: parsed.data.title, excerpt: parsed.data.excerpt, tags: parsed.data.tags },
    create: { userId, ...parsed.data },
  });
  return NextResponse.json({ article: saved }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!dbEnabled) return NextResponse.json({ ok: true, demo: true });
  const userId = await requireUserId();
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const article = await db.savedArticle.findFirst({ where: { id, userId } });
  if (!article) return NextResponse.json({ error: 'not found' }, { status: 404 });
  await db.savedArticle.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = body.id as string | undefined;
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  if (!dbEnabled) {
    return NextResponse.json({ article: { id, read: body.read, tags: body.tags }, demo: true });
  }
  const userId = await requireUserId();
  const article = await db.savedArticle.findFirst({ where: { id, userId } });
  if (!article) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const updated = await db.savedArticle.update({
    where: { id },
    data: {
      read: typeof body.read === 'boolean' ? body.read : undefined,
      tags: typeof body.tags === 'string' ? body.tags : undefined,
    },
  });
  return NextResponse.json({ article: updated });
}
