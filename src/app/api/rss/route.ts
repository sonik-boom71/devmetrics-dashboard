import { NextResponse } from 'next/server';
import { XMLParser } from 'fast-xml-parser';
import { db, dbEnabled, tryDb } from '@/lib/db';
import { requireUserId } from '@/lib/session';
import { RssFeedSchema } from '@/lib/validation';
import { demoFeeds } from '@/lib/demo-data';
import type { RssItem } from '@/types';

export const dynamic = 'force-dynamic';

interface RssChannel {
  title?: string;
  item?: Array<{
    title?: string;
    link?: string | { '#text'?: string };
    guid?: string | { '#text'?: string };
    pubDate?: string;
    description?: string;
  }>;
}

interface AtomFeed {
  title?: string | { '#text'?: string };
  entry?: Array<{
    title?: string | { '#text'?: string };
    link?: { '@_href'?: string } | Array<{ '@_href'?: string }>;
    id?: string;
    updated?: string;
    summary?: string | { '#text'?: string };
  }>;
}

function pickText(v: unknown): string {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && '#text' in (v as Record<string, unknown>))
    return String((v as Record<string, unknown>)['#text'] ?? '');
  return '';
}

function pickLink(v: unknown): string {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return (v[0] as { '@_href'?: string })?.['@_href'] ?? '';
  if (typeof v === 'object') {
    const obj = v as { '@_href'?: string; '#text'?: string };
    return obj['@_href'] ?? obj['#text'] ?? '';
  }
  return '';
}

async function fetchFeed(url: string, title: string): Promise<RssItem[]> {
  try {
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) return [];
    const text = await res.text();
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
    const parsed = parser.parse(text) as { rss?: { channel?: RssChannel }; feed?: AtomFeed };
    const rssChannel = parsed.rss?.channel;
    if (rssChannel?.item) {
      return rssChannel.item.slice(0, 15).map((it) => ({
        guid: pickText(it.guid) || pickLink(it.link) || (it.title ?? ''),
        title: it.title ?? '',
        url: pickLink(it.link),
        source: rssChannel.title ?? title,
        publishedAt: it.pubDate ? new Date(it.pubDate).toISOString() : new Date().toISOString(),
        excerpt: (it.description ?? '').replace(/<[^>]+>/g, '').slice(0, 240),
      }));
    }
    const atom = parsed.feed;
    if (atom?.entry) {
      return atom.entry.slice(0, 15).map((entry) => ({
        guid: entry.id ?? '',
        title: pickText(entry.title),
        url: pickLink(entry.link),
        source: pickText(atom.title) || title,
        publishedAt: entry.updated ?? new Date().toISOString(),
        excerpt: pickText(entry.summary).replace(/<[^>]+>/g, '').slice(0, 240),
      }));
    }
    return [];
  } catch {
    return [];
  }
}

export async function GET() {
  const userId = await requireUserId();
  const feeds = await tryDb(
    (c) => c.rssFeed.findMany({ where: { userId, enabled: true } }),
    demoFeeds(),
  );
  const all = (await Promise.all(feeds.map((f) => fetchFeed(f.url, f.title)))).flat();
  all.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  return NextResponse.json({ items: all.slice(0, 60), feeds, demo: !dbEnabled });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = RssFeedSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  if (!dbEnabled) {
    return NextResponse.json({ feed: { id: `demo-${Date.now()}`, enabled: true, ...parsed.data }, demo: true });
  }
  const userId = await requireUserId();
  const feed = await db.rssFeed.upsert({
    where: { userId_url: { userId, url: parsed.data.url } },
    update: { title: parsed.data.title, enabled: true },
    create: { userId, ...parsed.data },
  });
  return NextResponse.json({ feed });
}

export async function DELETE(req: Request) {
  if (!dbEnabled) return NextResponse.json({ ok: true, demo: true });
  const userId = await requireUserId();
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const feed = await db.rssFeed.findFirst({ where: { id, userId } });
  if (!feed) return NextResponse.json({ error: 'not found' }, { status: 404 });
  await db.rssFeed.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
