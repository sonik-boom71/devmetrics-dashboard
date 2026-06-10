import { NextResponse } from 'next/server';

// PageSpeed Insights API (без ключа доступно с ограничениями).
// Если PSI_API_KEY задан — больше квот.
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const target = url.searchParams.get('url');
  const strategy = (url.searchParams.get('strategy') ?? 'mobile') as 'mobile' | 'desktop';
  if (!target) return NextResponse.json({ error: 'url required' }, { status: 400 });
  try {
    new URL(target);
  } catch {
    return NextResponse.json({ error: 'invalid url' }, { status: 400 });
  }

  const psi = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  psi.searchParams.set('url', target);
  psi.searchParams.set('strategy', strategy);
  ['performance', 'accessibility', 'best-practices', 'seo', 'pwa'].forEach((c) =>
    psi.searchParams.append('category', c),
  );
  if (process.env.PSI_API_KEY) psi.searchParams.set('key', process.env.PSI_API_KEY);

  try {
    const res = await fetch(psi.toString(), { next: { revalidate: 600 } });
    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `PSI ${res.status}: ${text.slice(0, 200)}` }, { status: 502 });
    }
    const data = (await res.json()) as {
      lighthouseResult?: {
        categories: Record<string, { id: string; title: string; score: number | null }>;
        audits: Record<string, { id: string; title: string; displayValue?: string; numericValue?: number; score: number | null }>;
        finalUrl: string;
        fetchTime: string;
      };
    };
    const lr = data.lighthouseResult;
    if (!lr) return NextResponse.json({ error: 'no result' }, { status: 502 });

    const categories = Object.values(lr.categories).map((c) => ({
      id: c.id,
      title: c.title,
      score: c.score === null ? null : Math.round(c.score * 100),
    }));

    const metrics = [
      'first-contentful-paint',
      'largest-contentful-paint',
      'total-blocking-time',
      'cumulative-layout-shift',
      'speed-index',
      'interactive',
    ]
      .map((id) => lr.audits[id])
      .filter((a) => a)
      .map((a) => ({
        id: a!.id,
        title: a!.title,
        value: a!.displayValue ?? (a!.numericValue ? `${a!.numericValue.toFixed(0)}` : '—'),
        score: a!.score === null ? null : Math.round((a!.score ?? 0) * 100),
      }));

    return NextResponse.json({
      finalUrl: lr.finalUrl,
      fetchedAt: lr.fetchTime,
      strategy,
      categories,
      metrics,
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
