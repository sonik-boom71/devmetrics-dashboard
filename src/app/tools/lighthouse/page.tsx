'use client';

import * as React from 'react';
import { Activity, Loader2, Monitor, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToolCard, ToolShell } from '@/features/tools/tool-shell';
import { cn } from '@/lib/utils';

interface Result {
  finalUrl: string;
  fetchedAt: string;
  strategy: 'mobile' | 'desktop';
  categories: { id: string; title: string; score: number | null }[];
  metrics: { id: string; title: string; value: string; score: number | null }[];
}

function scoreColor(score: number | null) {
  if (score === null) return 'text-muted-foreground';
  if (score >= 90) return 'text-success';
  if (score >= 50) return 'text-warning';
  return 'text-destructive';
}

function ScoreRing({ score }: { score: number | null }) {
  const value = score ?? 0;
  const stroke = score === null ? 'hsl(var(--muted-foreground))' : score >= 90 ? 'hsl(var(--success))' : score >= 50 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))';
  const C = 2 * Math.PI * 36;
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20">
      <circle cx="40" cy="40" r="36" stroke="hsl(var(--muted))" strokeWidth="6" fill="none" />
      <circle
        cx="40"
        cy="40"
        r="36"
        stroke={stroke}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={C * (1 - value / 100)}
        transform="rotate(-90 40 40)"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
      <text x="40" y="46" textAnchor="middle" className="fill-foreground text-xl font-bold">
        {score ?? '—'}
      </text>
    </svg>
  );
}

export default function LighthouseToolPage() {
  const [url, setUrl] = React.useState('https://web.dev');
  const [strategy, setStrategy] = React.useState<'mobile' | 'desktop'>('mobile');
  const [result, setResult] = React.useState<Result | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const run = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/lighthouse?url=${encodeURIComponent(url)}&strategy=${strategy}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'fetch failed');
      } else {
        setResult(data);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [url, strategy]);

  return (
    <ToolShell
      title="Lighthouse"
      icon={<Activity className="h-6 w-6 text-primary" />}
      description="Аудит производительности через Google PageSpeed Insights. Без ключа работает с лимитами."
    >
      <ToolCard>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="text-xs font-medium uppercase text-muted-foreground">URL</label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-site.com"
              className="font-mono"
            />
          </div>
          <Tabs value={strategy} onValueChange={(v) => setStrategy(v as 'mobile' | 'desktop')}>
            <TabsList>
              <TabsTrigger value="mobile">
                <Smartphone className="mr-1 h-3 w-3" /> Mobile
              </TabsTrigger>
              <TabsTrigger value="desktop">
                <Monitor className="mr-1 h-3 w-3" /> Desktop
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button onClick={run} disabled={loading || !url}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />}
            Запустить
          </Button>
        </div>
        {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
        <p className="mt-2 text-xs text-muted-foreground">
          Аудит занимает 15-45 секунд. Это реальный запрос к Google PageSpeed, как у lighthouse в Chrome DevTools.
        </p>
      </ToolCard>

      {result ? (
        <>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {result.categories.map((c) => (
              <ToolCard key={c.id}>
                <div className="flex items-center gap-3">
                  <ScoreRing score={c.score} />
                  <div>
                    <div className="text-sm font-semibold">{c.title}</div>
                    <div className={cn('text-xs', scoreColor(c.score))}>
                      {c.score === null ? 'n/a' : c.score >= 90 ? 'отлично' : c.score >= 50 ? 'нужно улучшить' : 'плохо'}
                    </div>
                  </div>
                </div>
              </ToolCard>
            ))}
          </div>

          <ToolCard className="mt-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium uppercase text-muted-foreground">Core Web Vitals и метрики</span>
              <div className="flex gap-2 text-xs text-muted-foreground">
                <Badge variant="muted">{result.strategy}</Badge>
                <span>{new URL(result.finalUrl).hostname}</span>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {result.metrics.map((m) => (
                <div key={m.id} className="rounded-md border border-border/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{m.title}</span>
                    {m.score !== null ? (
                      <Badge
                        variant={m.score >= 90 ? 'success' : m.score >= 50 ? 'warning' : 'destructive'}
                      >
                        {m.score}
                      </Badge>
                    ) : null}
                  </div>
                  <div className="mt-1 text-lg font-semibold tabular-nums">{m.value}</div>
                </div>
              ))}
            </div>
          </ToolCard>
        </>
      ) : null}
    </ToolShell>
  );
}
