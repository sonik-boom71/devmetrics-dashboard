import { NextResponse } from 'next/server';

// PWA Share Target API: получаем данные шеринга (title/text/url) и редиректим на
// /reading?save=... чтобы клиент сохранил статью в Read Later.
export async function POST(req: Request) {
  let url = '';
  let title = '';
  let text = '';

  const contentType = req.headers.get('content-type') ?? '';
  try {
    if (contentType.includes('multipart/form-data') || contentType.includes('application/x-www-form-urlencoded')) {
      const form = await req.formData();
      url = String(form.get('url') ?? '');
      title = String(form.get('title') ?? '');
      text = String(form.get('text') ?? '');
    } else {
      const body = (await req.json().catch(() => ({}))) as { url?: string; title?: string; text?: string };
      url = body.url ?? '';
      title = body.title ?? '';
      text = body.text ?? '';
    }
  } catch {
    /* ignore */
  }

  // text может содержать URL — пытаемся вытащить
  if (!url && text) {
    const m = text.match(/https?:\/\/\S+/);
    if (m) url = m[0];
  }

  const params = new URLSearchParams();
  if (url) params.set('save', url);
  if (title) params.set('title', title);
  if (text) params.set('text', text);

  const target = `/reading?${params.toString()}`;
  return NextResponse.redirect(new URL(target, req.url));
}

// На случай если браузер сделает GET (некоторые делают для preview)
export async function GET(req: Request) {
  const url = new URL(req.url);
  return NextResponse.redirect(new URL(`/reading?${url.searchParams.toString()}`, req.url));
}
