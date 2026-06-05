'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Eye, Flame, GitFork, GitPullRequest, Github, Sparkles, Star } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ContributionHeatmap } from '@/features/github/contribution-heatmap';
import { formatNumber, relativeTime } from '@/lib/utils';
import type {
  CommitActivityPoint,
  ContributionDay,
  GithubIssue,
  GithubPR,
  GithubRepoStat,
} from '@/types';

interface Summary {
  demo: boolean;
  login: string;
  prs: GithubPR[];
  reviewRequested: GithubPR[];
  issues: GithubIssue[];
  repos: GithubRepoStat[];
  commitActivity: CommitActivityPoint[];
  contributions: ContributionDay[];
}

const fetcher = async (url: string): Promise<Summary> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error('fetch failed');
  return res.json();
};

export default function GithubPage() {
  const { data, isLoading } = useQuery({ queryKey: ['github', 'summary'], queryFn: () => fetcher('/api/github/summary') });

  return (
    <div className="space-y-6">
      <PageHeader
        title="GitHub Dashboard"
        icon={<Github className="h-6 w-6" />}
        description={
          data?.demo
            ? 'Демо-режим. Задайте GITHUB_TOKEN и GITHUB_LOGIN в .env для реальных данных.'
            : `Профиль @${data?.login ?? ''}`
        }
        actions={data?.demo ? <Badge variant="muted">demo</Badge> : null}
      />

      <Card>
        <CardHeader>
          <CardTitle>Контрибуции</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <ContributionHeatmap days={data?.contributions ?? []} />
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Коммиты за 14 дней</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.commitActivity ?? []} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => v.slice(5)}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                  />
                  <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <RTooltip
                    contentStyle={{
                      background: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="commits" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Топ репозиториев</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
              : (data?.repos ?? []).map((r) => (
                  <a
                    key={r.fullName}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-md border border-border/60 p-3 transition-colors hover:bg-accent/50"
                  >
                    <div className="flex items-center justify-between text-sm font-medium">
                      <span className="truncate">{r.fullName}</span>
                      {r.language ? <Badge variant="outline">{r.language}</Badge> : null}
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3" /> {formatNumber(r.stars)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3 w-3" /> {formatNumber(r.forks)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3 w-3" /> {formatNumber(r.watchers)}
                      </span>
                    </div>
                  </a>
                ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>PRs и Issues</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="prs">
            <TabsList>
              <TabsTrigger value="prs">
                <GitPullRequest className="mr-1 h-3 w-3" /> Open PRs ({data?.prs.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="reviews">
                <Sparkles className="mr-1 h-3 w-3" /> Review requested ({data?.reviewRequested.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="issues">
                <Flame className="mr-1 h-3 w-3" /> Issues ({data?.issues.length ?? 0})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="prs">
              <PRTable items={data?.prs ?? []} loading={isLoading} />
            </TabsContent>
            <TabsContent value="reviews">
              <PRTable items={data?.reviewRequested ?? []} loading={isLoading} />
            </TabsContent>
            <TabsContent value="issues">
              <IssueTable items={data?.issues ?? []} loading={isLoading} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function PRTable({ items, loading }: { items: GithubPR[]; loading: boolean }) {
  if (loading) return <Skeleton className="h-32 w-full" />;
  if (!items.length) return <p className="py-6 text-center text-sm text-muted-foreground">Ничего.</p>;
  return (
    <ul className="divide-y divide-border/60">
      {items.map((p) => (
        <li key={p.id} className="py-2.5">
          <a href={p.url} target="_blank" rel="noreferrer" className="group flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">{p.repo}</span>
                <span>#{p.number}</span>
                {p.draft ? <Badge variant="muted">draft</Badge> : null}
                {p.reviewRequested ? <Badge variant="warning">review</Badge> : null}
              </div>
              <div className="mt-0.5 truncate text-sm font-medium group-hover:text-primary">{p.title}</div>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">{relativeTime(p.updatedAt)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function IssueTable({ items, loading }: { items: GithubIssue[]; loading: boolean }) {
  if (loading) return <Skeleton className="h-32 w-full" />;
  if (!items.length) return <p className="py-6 text-center text-sm text-muted-foreground">Ничего.</p>;
  return (
    <ul className="divide-y divide-border/60">
      {items.map((i) => (
        <li key={i.id} className="py-2.5">
          <a href={i.url} target="_blank" rel="noreferrer" className="group flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">{i.repo}</span>
                <span>#{i.number}</span>
                {i.labels.slice(0, 3).map((l) => (
                  <Badge key={l} variant="outline">
                    {l}
                  </Badge>
                ))}
              </div>
              <div className="mt-0.5 truncate text-sm font-medium group-hover:text-primary">{i.title}</div>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">{relativeTime(i.updatedAt)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
