'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Coffee, Pause, Play, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { formatDuration, formatMinutes, relativeTime, cn } from '@/lib/utils';
import { useConfetti } from '@/hooks/use-confetti';
import { useSound } from '@/hooks/use-sound';

type Kind = 'work' | 'short' | 'long';

interface Todo {
  id: string;
  title: string;
  status: string;
}

interface Session {
  id: string;
  kind: Kind;
  duration: number;
  planned: number;
  startedAt: string;
  todo: { id: string; title: string } | null;
  tech: string | null;
}

const PRESETS: Record<Kind, { minutes: number; label: string; accent: string }> = {
  work: { minutes: 25, label: 'Фокус', accent: 'text-primary' },
  short: { minutes: 5, label: 'Короткий перерыв', accent: 'text-info' },
  long: { minutes: 15, label: 'Длинный перерыв', accent: 'text-success' },
};

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json' } });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function PomodoroTimer({ autoStart = false }: { autoStart?: boolean }) {
  const qc = useQueryClient();
  const todosQ = useQuery<{ todos: Todo[] }>({ queryKey: ['todos'], queryFn: () => jsonFetch('/api/todos') });
  const sessionsQ = useQuery<{ sessions: Session[] }>({ queryKey: ['pomodoros'], queryFn: () => jsonFetch('/api/pomodoros?days=7') });

  const [kind, setKind] = React.useState<Kind>('work');
  const [todoId, setTodoId] = React.useState<string>('');
  const [tech, setTech] = React.useState<string>('');
  const [planned, setPlanned] = React.useState<number>(PRESETS.work.minutes * 60);
  const [remaining, setRemaining] = React.useState<number>(planned);
  const [running, setRunning] = React.useState<boolean>(false);
  const intervalRef = React.useRef<number | null>(null);
  const { burst } = useConfetti();
  const { play } = useSound();

  React.useEffect(() => {
    const p = PRESETS[kind].minutes * 60;
    setPlanned(p);
    if (!running) setRemaining(p);
  }, [kind, running]);

  React.useEffect(() => {
    if (autoStart) {
      setRunning(true);
    }
  }, [autoStart]);

  const completeMutation = useMutation({
    mutationFn: (payload: { duration: number }) =>
      jsonFetch<{ session: Session }>('/api/pomodoros', {
        method: 'POST',
        body: JSON.stringify({
          kind,
          duration: payload.duration,
          planned,
          todoId: todoId || null,
          tech: tech || null,
        }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['pomodoros'] });
      void qc.invalidateQueries({ queryKey: ['analytics'] });
    },
  });

  const stop = React.useCallback(
    (completedAuto: boolean) => {
      setRunning(false);
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      const duration = planned - remaining;
      if (duration > 5) {
        completeMutation.mutate({ duration });
        toast.success(completedAuto ? '🎉 Pomodoro завершён!' : 'Сессия сохранена');
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('DevMetrics', {
            body: `Сессия ${PRESETS[kind].label} закончилась (${formatDuration(duration)})`,
            icon: '/icon.svg',
            tag: 'pomodoro-end',
          });
        }
        if (completedAuto && kind === 'work') {
          burst('celebrate');
          play('pomodoro-end');
        } else {
          play('ding');
        }
      }
      setRemaining(planned);
    },
    [planned, remaining, kind, completeMutation],
  );

  React.useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          stop(true);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running, stop]);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  const progress = ((planned - remaining) / planned) * 100;
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  const totalSecondsToday = (sessionsQ.data?.sessions ?? [])
    .filter((s) => s.kind === 'work' && s.startedAt.slice(0, 10) === new Date().toISOString().slice(0, 10))
    .reduce((a, b) => a + b.duration, 0);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-primary" /> Pomodoro
            </span>
            <Badge variant={running ? 'success' : 'muted'}>{running ? 'идёт' : 'на паузе'}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <Select value={kind} onValueChange={(v) => setKind(v as Kind)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(PRESETS) as Kind[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {PRESETS[k].label} · {PRESETS[k].minutes}м
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={todoId || '__none__'} onValueChange={(v) => setTodoId(v === '__none__' ? '' : v)}>
              <SelectTrigger>
                <SelectValue placeholder="Привязать задачу" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Без задачи</SelectItem>
                {(todosQ.data?.todos ?? [])
                  .filter((t) => t.status !== 'done')
                  .map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.title.slice(0, 60)}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <input
              value={tech}
              onChange={(e) => setTech(e.target.value)}
              placeholder="Технологии: TypeScript, React"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-ring"
            />
          </div>

          <div className="relative mx-auto flex h-[260px] w-[260px] items-center justify-center">
            <svg className="absolute inset-0" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" stroke="hsl(var(--muted))" strokeWidth="4" fill="none" />
              <motion.circle
                cx="50"
                cy="50"
                r="46"
                stroke="hsl(var(--primary))"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 46}`}
                animate={{ strokeDashoffset: 2 * Math.PI * 46 * (1 - progress / 100) }}
                transition={{ duration: 0.3 }}
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="text-center">
              <div className={cn('font-mono text-5xl font-bold tabular-nums', PRESETS[kind].accent)}>
                {mm}:{ss}
              </div>
              <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                {PRESETS[kind].label}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            {!running ? (
              <Button size="lg" onClick={() => setRunning(true)}>
                <Play className="h-4 w-4" /> Старт
              </Button>
            ) : (
              <Button size="lg" variant="secondary" onClick={() => setRunning(false)}>
                <Pause className="h-4 w-4" /> Пауза
              </Button>
            )}
            <Button size="lg" variant="outline" onClick={() => stop(false)}>
              <RotateCcw className="h-4 w-4" /> Стоп
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Сегодня в фокусе</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold tabular-nums">{formatDuration(totalSecondsToday)}</div>
            <Progress value={Math.min(100, (totalSecondsToday / (4 * 25 * 60)) * 100)} />
            <p className="text-xs text-muted-foreground">Цель: 4 помидора (1ч 40м)</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-sm">
              История <Coffee className="h-3.5 w-3.5" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(sessionsQ.data?.sessions ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">Пока пусто. Запустите первый помидор.</p>
            ) : (
              <ul className="max-h-[280px] space-y-2 overflow-y-auto pr-1 scrollbar-thin">
                {(sessionsQ.data?.sessions ?? []).slice(0, 20).map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="truncate font-medium">
                        {s.todo?.title ?? (s.kind === 'work' ? 'Фокус' : 'Перерыв')}
                      </div>
                      <div className="text-muted-foreground">{relativeTime(s.startedAt)}</div>
                    </div>
                    <Badge variant={s.kind === 'work' ? 'success' : 'info'}>
                      {formatMinutes(Math.round(s.duration / 60))}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function WeeklyReviewCard() {
  const { data } = useQuery<{ sessions: Session[] }>({
    queryKey: ['pomodoros'],
    queryFn: () => jsonFetch('/api/pomodoros?days=7'),
  });
  const sessions = data?.sessions ?? [];
  const focusMinutes = Math.round(
    sessions.filter((s) => s.kind === 'work').reduce((a, b) => a + b.duration, 0) / 60,
  );
  const byTech = new Map<string, number>();
  for (const s of sessions) {
    if (!s.tech) continue;
    for (const t of s.tech.split(',').map((x) => x.trim()).filter(Boolean)) {
      byTech.set(t, (byTech.get(t) ?? 0) + Math.round(s.duration / 60));
    }
  }
  const topTech = Array.from(byTech.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const byTodo = new Map<string, number>();
  for (const s of sessions) {
    if (!s.todo) continue;
    byTodo.set(s.todo.title, (byTodo.get(s.todo.title) ?? 0) + Math.round(s.duration / 60));
  }
  const topTodos = Array.from(byTodo.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Sparkles className="h-4 w-4 text-warning" /> Weekly review (последние 7 дней)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div>
          <span className="text-muted-foreground">Всего фокус-времени:</span>{' '}
          <span className="font-semibold">{formatMinutes(focusMinutes)}</span> в{' '}
          <span className="font-semibold">{sessions.filter((s) => s.kind === 'work').length}</span> сессиях.
        </div>
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Топ технологий
          </div>
          {topTech.length === 0 ? (
            <p className="text-xs text-muted-foreground">Технологии не указывались — заполняйте поле «Технологии».</p>
          ) : (
            <ul className="mt-1 space-y-0.5">
              {topTech.map(([t, m]) => (
                <li key={t} className="flex justify-between">
                  <span>{t}</span>
                  <span className="tabular-nums text-muted-foreground">{formatMinutes(m)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Топ задач
          </div>
          {topTodos.length === 0 ? (
            <p className="text-xs text-muted-foreground">Нет привязок к задачам.</p>
          ) : (
            <ul className="mt-1 space-y-0.5">
              {topTodos.map(([t, m]) => (
                <li key={t} className="flex justify-between gap-2">
                  <span className="truncate">{t}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">{formatMinutes(m)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
