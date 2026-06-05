'use client';

import { useQuery } from '@tanstack/react-query';
import { Code2, Flame, Trophy } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatTile } from '@/components/stat-tile';
import type { CodingStats } from '@/types';

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--info))',
  'hsl(var(--success))',
  'hsl(var(--warning))',
  'hsl(var(--destructive))',
];

export default function CodingPage() {
  const { data, isLoading } = useQuery<{ demo: boolean; stats: CodingStats[] }>({
    queryKey: ['coding'],
    queryFn: async () => {
      const r = await fetch('/api/coding');
      return r.json();
    },
  });

  const stats = data?.stats ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Код-трекер"
        icon={<Code2 className="h-6 w-6 text-primary" />}
        description="LeetCode и Codewars — rank, прогресс, статистика по языкам."
        actions={data?.demo ? <Badge variant="muted">demo</Badge> : null}
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {stats.map((s) => (
            <StatTile
              key={s.source}
              label={s.source === 'leetcode' ? 'LeetCode' : 'Codewars'}
              value={s.solved}
              hint={`@${s.username}`}
              delta={s.rank}
              icon={s.source === 'leetcode' ? <Flame className="h-5 w-5" /> : <Trophy className="h-5 w-5" />}
              accent={s.source === 'leetcode' ? 'warning' : 'info'}
            />
          ))}
          {stats.some((s) => s.streak > 0) ? (
            <StatTile
              label="Лучший стрик"
              value={`${Math.max(...stats.map((s) => s.streak))} дн.`}
              hint="ежедневная активность"
              icon={<Flame className="h-5 w-5" />}
              accent="destructive"
            />
          ) : null}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {stats.map((s) => (
          <Card key={`${s.source}-lang`}>
            <CardHeader>
              <CardTitle>{s.source === 'leetcode' ? 'LeetCode — по сложности' : 'Codewars — по языкам'}</CardTitle>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={s.byLanguage}
                    dataKey="solved"
                    nameKey="language"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {s.byLanguage.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <RTooltip
                    contentStyle={{
                      background: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        ))}
      </div>

      {stats.find((s) => s.weekly.length > 0) ? (
        <Card>
          <CardHeader>
            <CardTitle>Решено за неделю</CardTitle>
          </CardHeader>
          <CardContent className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.find((s) => s.weekly.length)?.weekly ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={(v) => v.slice(5)} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} allowDecimals={false} />
                <RTooltip
                  contentStyle={{
                    background: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="solved" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
