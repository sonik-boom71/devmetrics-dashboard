'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Cloud,
  CloudSun,
  Coffee,
  Flame,
  GitPullRequest,
  Github,
  Library,
  Sparkles,
  Sun,
  Timer,
  TrendingUp,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatTile } from '@/components/stat-tile';
import { formatMinutes, formatNumber, relativeTime } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import type {
  CommitActivityPoint,
  CurrencyRate,
  GithubIssue,
  GithubPR,
  GithubRepoStat,
  RssItem,
  WeatherSnapshot,
} from '@/types';
import Link from 'next/link';

const fetcher = async <T,>(url: string): Promise<T> => {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

interface GithubSummary {
  demo: boolean;
  login: string;
  prs: GithubPR[];
  reviewRequested: GithubPR[];
  issues: GithubIssue[];
  repos: GithubRepoStat[];
  commitActivity: CommitActivityPoint[];
}

interface AnalyticsSummary {
  focusSeries: { date: string; minutes: number }[];
  totals: { focusMinutes: number; sessions: number; tasksDone: number };
  todoBuckets: Record<string, number>;
}

export function GithubOverviewTiles() {
  const { data, isLoading } = useQuery<GithubSummary>({
    queryKey: ['github', 'summary'],
    queryFn: () => fetcher('/api/github/summary'),
  });

  const openPrs = data?.prs.length ?? 0;
  const reviews = data?.reviewRequested.length ?? 0;
  const issues = data?.issues.length ?? 0;
  const stars = data?.repos.reduce((a, r) => a + r.stars, 0) ?? 0;

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <StatTile
        label="Открытые PR"
        value={openPrs}
        hint="ваши открытые pull requests"
        icon={<GitPullRequest className="h-5 w-5" />}
        accent="primary"
      />
      <StatTile
        label="Review requested"
        value={reviews}
        hint="ждут вашего ревью"
        trend={reviews > 0 ? 'up' : 'flat'}
        delta={reviews > 0 ? 'требует внимания' : 'всё чисто'}
        icon={<Sparkles className="h-5 w-5" />}
        accent="warning"
      />
      <StatTile
        label="Открытые issues"
        value={issues}
        hint="назначены на вас"
        icon={<Flame className="h-5 w-5" />}
        accent="destructive"
      />
      <StatTile
        label="⭐ Звёзды (топ-репо)"
        value={formatNumber(stars)}
        hint="сумма по топ-8"
        icon={<Github className="h-5 w-5" />}
        accent="info"
      />
    </div>
  );
}

export function CommitActivityCard() {
  const { data, isLoading } = useQuery<GithubSummary>({
    queryKey: ['github', 'summary'],
    queryFn: () => fetcher('/api/github/summary'),
  });
  const series = data?.commitActivity ?? [];
  const total = series.reduce((a, b) => a + b.commits, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" /> Коммиты за 14 дней
          </span>
          <span className="text-xs font-normal text-muted-foreground">всего {total}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[180px]">
        {isLoading ? (
          <Skeleton className="h-full w-full" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                tickFormatter={(v: string) => v.slice(5)}
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
              />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} width={28} allowDecimals={false} />
              <RTooltip
                contentStyle={{
                  background: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="commits"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#g1)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

export function FocusTodayCard() {
  const { data, isLoading } = useQuery<AnalyticsSummary>({
    queryKey: ['analytics', 'summary'],
    queryFn: () => fetcher('/api/analytics?days=14'),
  });
  const today = data?.focusSeries.at(-1);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-primary" />
          Фокус сегодня
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-14 w-32" />
        ) : (
          <>
            <div className="text-3xl font-bold tabular-nums">{formatMinutes(today?.minutes ?? 0)}</div>
            <p className="mt-1 text-xs text-muted-foreground">
              За неделю: {formatMinutes((data?.focusSeries ?? []).reduce((a, b) => a + b.minutes, 0))} · сессий{' '}
              {data?.totals.sessions ?? 0}
            </p>
            <Link
              href="/pomodoro"
              className="mt-3 inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              Запустить Pomodoro →
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function WeatherCard() {
  const { data, isLoading } = useQuery<{ snapshot: WeatherSnapshot; demo: boolean }>({
    queryKey: ['weather'],
    queryFn: () => fetcher('/api/weather'),
  });
  const s = data?.snapshot;
  const Icon = (s?.tempC ?? 0) > 20 ? Sun : (s?.tempC ?? 0) > 5 ? CloudSun : Cloud;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-info" />
          Погода
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-14 w-32" />
        ) : s ? (
          <>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums">{s.tempC}°</span>
              <span className="text-xs text-muted-foreground">{s.city}</span>
            </div>
            <p className="mt-1 text-xs capitalize text-muted-foreground">{s.description}</p>
            {data?.demo ? (
              <Badge variant="muted" className="mt-2">
                demo
              </Badge>
            ) : null}
          </>
        ) : (
          <p className="text-xs text-muted-foreground">Не удалось загрузить</p>
        )}
      </CardContent>
    </Card>
  );
}

export function FxCard() {
  const { data, isLoading } = useQuery<{ rates: CurrencyRate[]; demo: boolean }>({
    queryKey: ['fx'],
    queryFn: () => fetcher('/api/fx'),
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coffee className="h-4 w-4 text-warning" />
          Курсы валют
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-20 w-full" />
        ) : (
          <ul className="space-y-1.5 text-sm">
            {data?.rates.map((r) => (
              <li key={r.code} className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  1 {r.base} = <span className="font-medium text-foreground">{r.rate.toFixed(2)}</span>
                </span>
                <Badge variant="outline">{r.code}</Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function ReadingFeedPreview() {
  const { data, isLoading } = useQuery<{ items: RssItem[] }>({
    queryKey: ['rss'],
    queryFn: () => fetcher('/api/rss'),
  });
  const items = (data?.items ?? []).slice(0, 5);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Library className="h-4 w-4 text-info" />
          Свежее в ленте
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : items.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Лента пуста. Добавьте RSS-источники в{' '}
            <Link className="text-primary hover:underline" href="/reading">
              разделе Чтение
            </Link>
            .
          </p>
        ) : (
          items.map((it) => (
            <a
              key={it.guid + it.url}
              href={it.url}
              target="_blank"
              rel="noreferrer"
              className="group block rounded-md border border-transparent p-2 transition-colors hover:border-border/60 hover:bg-accent/50"
            >
              <div className="line-clamp-2 text-sm font-medium group-hover:text-primary">{it.title}</div>
              <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                <span>{it.source}</span>
                <span>·</span>
                <span>{relativeTime(it.publishedAt)}</span>
              </div>
            </a>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function PRsPreview() {
  const { data } = useQuery<GithubSummary>({
    queryKey: ['github', 'summary'],
    queryFn: () => fetcher('/api/github/summary'),
  });
  const prs = (data?.prs ?? []).slice(0, 5);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitPullRequest className="h-4 w-4 text-primary" /> Мои открытые PR
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {prs.length === 0 ? (
          <p className="text-xs text-muted-foreground">Открытых PR нет.</p>
        ) : (
          prs.map((p) => (
            <a
              key={p.id}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="group block rounded-md border border-transparent p-2 transition-colors hover:border-border/60 hover:bg-accent/50"
            >
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">{p.repo}</span>
                <span>#{p.number}</span>
                {p.draft ? <Badge variant="muted">draft</Badge> : null}
              </div>
              <div className="mt-0.5 line-clamp-1 text-sm font-medium group-hover:text-primary">
                {p.title}
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">обновлён {relativeTime(p.updatedAt)}</div>
            </a>
          ))
        )}
      </CardContent>
    </Card>
  );
}
