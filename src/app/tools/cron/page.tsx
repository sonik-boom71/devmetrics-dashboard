'use client';

import * as React from 'react';
import cronstrue from 'cronstrue/i18n';
import { Clock, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CopyButton, ToolCard, ToolShell } from '@/features/tools/tool-shell';

interface Preset {
  name: string;
  expr: string;
}
const PRESETS: Preset[] = [
  { name: 'Каждую минуту', expr: '* * * * *' },
  { name: 'Каждые 5 минут', expr: '*/5 * * * *' },
  { name: 'Каждый час', expr: '0 * * * *' },
  { name: 'Каждый день в 9:00', expr: '0 9 * * *' },
  { name: 'Каждый понедельник в 9:00', expr: '0 9 * * 1' },
  { name: 'Первое число месяца', expr: '0 0 1 * *' },
  { name: 'Только в будни в 18:30', expr: '30 18 * * 1-5' },
];

const FIELD_LABELS = ['Минута', 'Час', 'День месяца', 'Месяц', 'День недели'];
const FIELD_HINTS = ['0-59', '0-23', '1-31', '1-12', '0-6 (0=вс)'];

function describe(expr: string): { ok: true; text: string } | { ok: false; error: string } {
  try {
    const text = cronstrue.toString(expr, { locale: 'ru', use24HourTimeFormat: true });
    return { ok: true, text };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

function nextRuns(expr: string, count = 5): Date[] {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return [];
  const [mPart, hPart, dPart, monPart, dowPart] = parts as [string, string, string, string, string];

  function parseField(field: string, min: number, max: number): Set<number> | null {
    const out = new Set<number>();
    for (const piece of field.split(',')) {
      const step = piece.includes('/') ? Number(piece.split('/')[1]) : 1;
      const range = piece.split('/')[0]!;
      let start = min;
      let end = max;
      if (range === '*') {
        // оставляем min..max
      } else if (range.includes('-')) {
        const [a, b] = range.split('-').map(Number);
        if (Number.isNaN(a) || Number.isNaN(b!)) return null;
        start = a!;
        end = b!;
      } else {
        const v = Number(range);
        if (Number.isNaN(v)) return null;
        start = v;
        end = v;
      }
      for (let i = start; i <= end; i += step) out.add(i);
    }
    return out;
  }

  const M = parseField(mPart, 0, 59);
  const H = parseField(hPart, 0, 23);
  const D = parseField(dPart, 1, 31);
  const MON = parseField(monPart, 1, 12);
  const DOW = parseField(dowPart, 0, 6);
  if (!M || !H || !D || !MON || !DOW) return [];

  const out: Date[] = [];
  const dt = new Date();
  dt.setSeconds(0, 0);
  dt.setMinutes(dt.getMinutes() + 1);
  const limit = new Date(Date.now() + 366 * 86400e3);
  while (out.length < count && dt < limit) {
    if (
      M.has(dt.getMinutes()) &&
      H.has(dt.getHours()) &&
      D.has(dt.getDate()) &&
      MON.has(dt.getMonth() + 1) &&
      DOW.has(dt.getDay())
    ) {
      out.push(new Date(dt));
    }
    dt.setMinutes(dt.getMinutes() + 1);
  }
  return out;
}

export default function CronToolPage() {
  const [fields, setFields] = React.useState<string[]>(['0', '9', '*', '*', '1-5']);
  const expr = fields.join(' ');
  const setField = (idx: number, value: string) =>
    setFields((f) => f.map((v, i) => (i === idx ? value : v)));

  const description = describe(expr);
  const next = React.useMemo(() => nextRuns(expr, 5), [expr]);

  return (
    <ToolShell
      title="Cron builder"
      icon={<Clock className="h-6 w-6 text-primary" />}
      description="Конструктор cron-выражений с человеко-читаемым описанием и предсказанием следующих запусков."
    >
      <div className="grid gap-3 lg:grid-cols-3">
        <ToolCard className="lg:col-span-2">
          <div className="space-y-4">
            <div className="grid grid-cols-5 gap-2">
              {FIELD_LABELS.map((lbl, i) => (
                <div key={lbl}>
                  <Label className="text-[10px] uppercase">{lbl}</Label>
                  <Input
                    value={fields[i]}
                    onChange={(e) => setField(i, e.target.value)}
                    className="font-mono"
                  />
                  <div className="mt-1 text-[10px] text-muted-foreground">{FIELD_HINTS[i]}</div>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-4 text-center">
              <div className="font-mono text-xl tracking-wider">{expr}</div>
              <div className="mt-2 text-sm">
                {description.ok ? (
                  <span className="inline-flex items-center gap-1 text-success">
                    <Sparkles className="h-4 w-4" /> {description.text}
                  </span>
                ) : (
                  <Badge variant="destructive">{description.error.slice(0, 100)}</Badge>
                )}
              </div>
              <CopyButton text={expr} className="mt-3" />
            </div>

            <div>
              <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Шпаргалка</div>
              <ul className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                <li><code className="text-foreground">*</code> — любое значение</li>
                <li><code className="text-foreground">5</code> — конкретное значение</li>
                <li><code className="text-foreground">1-5</code> — диапазон</li>
                <li><code className="text-foreground">*/15</code> — каждые 15</li>
                <li><code className="text-foreground">1,3,5</code> — список</li>
                <li><code className="text-foreground">10-20/2</code> — каждые 2 в диапазоне</li>
              </ul>
            </div>
          </div>
        </ToolCard>

        <div className="space-y-3">
          <ToolCard>
            <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Пресеты</div>
            <div className="space-y-1">
              {PRESETS.map((p) => (
                <Button
                  key={p.expr}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between font-mono text-xs"
                  onClick={() => setFields(p.expr.split(' '))}
                >
                  <span className="text-foreground">{p.name}</span>
                  <span className="text-muted-foreground">{p.expr}</span>
                </Button>
              ))}
            </div>
          </ToolCard>

          <ToolCard>
            <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Следующие запуски</div>
            {next.length === 0 ? (
              <p className="text-xs text-muted-foreground">Невалидное выражение</p>
            ) : (
              <ol className="space-y-1 text-xs">
                {next.map((d, i) => (
                  <li key={i} className="flex justify-between font-mono">
                    <span className="text-muted-foreground">#{i + 1}</span>
                    <span>{d.toLocaleString('ru-RU')}</span>
                  </li>
                ))}
              </ol>
            )}
          </ToolCard>
        </div>
      </div>
    </ToolShell>
  );
}
