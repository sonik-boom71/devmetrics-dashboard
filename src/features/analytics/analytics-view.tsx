'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calculator, Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { StatTile } from '@/components/stat-tile';
import { formatMinutes, formatNumber } from '@/lib/utils';

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--info))',
  'hsl(var(--success))',
  'hsl(var(--warning))',
  'hsl(var(--destructive))',
  'hsl(var(--accent-foreground))',
];

interface AnalyticsResp {
  focusSeries: { date: string; minutes: number }[];
  techBreakdown: { tech: string; minutes: number }[];
  todoBuckets: Record<string, number>;
  totals: { focusMinutes: number; sessions: number; tasksDone: number };
}

export function AnalyticsView({ exportFormat }: { exportFormat?: string | null }) {
  const { data, isLoading } = useQuery<AnalyticsResp>({
    queryKey: ['analytics', 30],
    queryFn: async () => {
      const r = await fetch('/api/analytics?days=30');
      return r.json();
    },
  });

  React.useEffect(() => {
    if (exportFormat === 'json' || exportFormat === 'csv') {
      window.location.href = `/api/export?format=${exportFormat}`;
    }
  }, [exportFormat]);

  const [hourlyRate, setHourlyRate] = React.useState(45);
  const [currency, setCurrency] = React.useState('USD');

  const focusMinutes = data?.totals.focusMinutes ?? 0;
  const hours = focusMinutes / 60;
  const projectedDay = (hours / 30) * hourlyRate;
  const projectedMonth = hours * hourlyRate;
  const projectedYear = projectedMonth * 12;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatTile
          label="Фокус за 30 дней"
          value={formatMinutes(focusMinutes)}
          hint={`${data?.totals.sessions ?? 0} сессий`}
          accent="primary"
        />
        <StatTile label="Задач выполнено" value={data?.totals.tasksDone ?? 0} accent="success" />
        <StatTile
          label="Технологий в работе"
          value={data?.techBreakdown.length ?? 0}
          hint="по логам Pomodoro"
          accent="info"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Фокус-время по дням (30д)</CardTitle>
        </CardHeader>
        <CardContent className="h-[260px]">
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.focusSeries ?? []} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(v: string) => v.slice(5)} stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <RTooltip
                  contentStyle={{
                    background: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`${v} мин`, 'фокус']}
                />
                <Area type="monotone" dataKey="minutes" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#ga)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Технологии (минуты)</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={(data?.techBreakdown ?? []).slice(0, 10)} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis dataKey="tech" type="category" stroke="hsl(var(--muted-foreground))" fontSize={11} width={90} />
                  <RTooltip
                    contentStyle={{
                      background: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="minutes" fill="hsl(var(--info))" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Распределение задач</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={Object.entries(data?.todoBuckets ?? {}).map(([k, v]) => ({ name: k, value: v }))}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={95}
                  paddingAngle={2}
                >
                  {Object.keys(data?.todoBuckets ?? {}).map((_, idx) => (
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
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-warning" /> Фриланс-калькулятор
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <div>
              <Label htmlFor="rate">Часовая ставка</Label>
              <div className="flex gap-2">
                <Input
                  id="rate"
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
                />
                <Input
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  className="w-20"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Расчёт на основе вашего фактического фокус-времени ({formatMinutes(focusMinutes)} за 30 дней).
            </p>
            <Badge variant="muted">
              Эффективное оплачиваемое время: {hours.toFixed(1)} ч
            </Badge>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Income label="В день" amount={projectedDay} currency={currency} />
            <Income label="В месяц" amount={projectedMonth} currency={currency} />
            <Income label="В год" amount={projectedYear} currency={currency} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-4 w-4 text-primary" /> Экспорт данных
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <a href="/api/export?format=json" download>
            <Button variant="outline">
              <FileJson className="h-4 w-4" /> JSON
            </Button>
          </a>
          <a href="/api/export?format=csv" download>
            <Button variant="outline">
              <FileSpreadsheet className="h-4 w-4" /> CSV
            </Button>
          </a>
          <p className="basis-full text-xs text-muted-foreground">
            Экспорт включает: задачи, помодоро-сессии, сохранённые статьи, технологии.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Income({ label, amount, currency }: { label: string; amount: number; currency: string }) {
  return (
    <Card className="bg-muted/40">
      <CardContent className="p-4">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-1 text-xl font-bold tabular-nums">
          {formatNumber(Math.round(amount))} <span className="text-xs text-muted-foreground">{currency}</span>
        </div>
      </CardContent>
    </Card>
  );
}
