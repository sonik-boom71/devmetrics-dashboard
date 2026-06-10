import { NextResponse } from 'next/server';

// Прокси для HTTP playground — нужен из-за CORS:
// браузер не может напрямую достучаться до большинства API с других origin.
// Принимает { url, method, headers, body, timeoutMs }, возвращает результат.

interface ProxyRequest {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: string | null;
  timeoutMs?: number;
}

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

export async function POST(req: Request) {
  const payload = (await req.json().catch(() => ({}))) as ProxyRequest;
  if (!payload.url) {
    return NextResponse.json({ error: 'url required' }, { status: 400 });
  }
  let target: URL;
  try {
    target = new URL(payload.url);
  } catch {
    return NextResponse.json({ error: 'invalid url' }, { status: 400 });
  }
  if (!ALLOWED_PROTOCOLS.has(target.protocol)) {
    return NextResponse.json({ error: 'only http/https allowed' }, { status: 400 });
  }

  // Блокируем приватные/локальные адреса в production
  if (process.env.NODE_ENV === 'production') {
    const host = target.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.startsWith('10.') ||
      host.startsWith('172.16.') ||
      host.startsWith('192.168.') ||
      host.includes('::1')
    ) {
      return NextResponse.json({ error: 'private hosts blocked' }, { status: 400 });
    }
  }

  const method = (payload.method ?? 'GET').toUpperCase();
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), Math.min(payload.timeoutMs ?? 15000, 30000));

  const startedAt = Date.now();
  try {
    const res = await fetch(target.toString(), {
      method,
      headers: payload.headers ?? {},
      body: ['GET', 'HEAD'].includes(method) ? undefined : payload.body ?? undefined,
      signal: controller.signal,
      redirect: 'follow',
    });
    const elapsed = Date.now() - startedAt;
    const respHeaders: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      respHeaders[k] = v;
    });
    // ограничим размер ответа 1MB
    const text = await res.text();
    const trimmed = text.length > 1_000_000 ? text.slice(0, 1_000_000) + '\n...[truncated]' : text;
    return NextResponse.json({
      status: res.status,
      statusText: res.statusText,
      headers: respHeaders,
      body: trimmed,
      elapsedMs: elapsed,
      bytes: text.length,
    });
  } catch (e) {
    const err = e as Error;
    return NextResponse.json(
      { error: err.name === 'AbortError' ? 'timeout' : err.message, elapsedMs: Date.now() - startedAt },
      { status: 502 },
    );
  } finally {
    clearTimeout(t);
  }
}
