'use client';

import * as React from 'react';
import { Regex } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ToolCard, ToolShell, monoTextareaClass } from '@/features/tools/tool-shell';
import { cn } from '@/lib/utils';

const SAMPLE_TEXT = `Контакт: anna@example.com, телефон +7 (905) 123-45-67.
Стоимость заказа: 1 234,50 ₽. Срок: 2026-06-15.
URL: https://example.com/path?query=42`;

const SAMPLE_PATTERN = '\\b[\\w.+-]+@[\\w.-]+\\.[a-z]{2,}\\b';

interface FlagsState {
  g: boolean;
  i: boolean;
  m: boolean;
  s: boolean;
  u: boolean;
}

export default function RegexToolPage() {
  const [pattern, setPattern] = React.useState(SAMPLE_PATTERN);
  const [text, setText] = React.useState(SAMPLE_TEXT);
  const [flags, setFlags] = React.useState<FlagsState>({ g: true, i: true, m: true, s: false, u: false });
  const [replacement, setReplacement] = React.useState('[$&]');

  const flagsStr = (Object.keys(flags) as (keyof FlagsState)[]).filter((k) => flags[k]).join('');

  const regex = React.useMemo(() => {
    if (!pattern) return null;
    try {
      return new RegExp(pattern, flagsStr);
    } catch {
      return null;
    }
  }, [pattern, flagsStr]);

  const error = pattern && !regex ? 'Невалидное регулярное выражение' : null;

  const matches = React.useMemo(() => {
    if (!regex) return [] as { match: string; index: number; groups: string[] }[];
    const out: { match: string; index: number; groups: string[] }[] = [];
    if (regex.global) {
      let m: RegExpExecArray | null;
      while ((m = regex.exec(text))) {
        out.push({ match: m[0], index: m.index, groups: m.slice(1) });
        if (m[0].length === 0) regex.lastIndex++;
      }
    } else {
      const m = regex.exec(text);
      if (m) out.push({ match: m[0], index: m.index, groups: m.slice(1) });
    }
    return out;
  }, [regex, text]);

  const highlighted = React.useMemo(() => {
    if (!regex || !matches.length) return [{ chunk: text, match: false }];
    const out: { chunk: string; match: boolean; idx?: number }[] = [];
    let cursor = 0;
    for (const m of matches) {
      if (m.index > cursor) out.push({ chunk: text.slice(cursor, m.index), match: false });
      out.push({ chunk: m.match, match: true, idx: m.index });
      cursor = m.index + m.match.length;
    }
    if (cursor < text.length) out.push({ chunk: text.slice(cursor), match: false });
    return out;
  }, [regex, matches, text]);

  const replaced = React.useMemo(() => {
    if (!regex) return '';
    try {
      return text.replace(regex, replacement);
    } catch {
      return '';
    }
  }, [regex, text, replacement]);

  return (
    <ToolShell
      title="Regex tester"
      icon={<Regex className="h-6 w-6 text-primary" />}
      description="Тестируйте регулярные выражения в реальном времени. Подсветка совпадений, группы, замена."
    >
      <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
        <ToolCard>
          <div className="space-y-3">
            <div>
              <Label htmlFor="re-pat">Pattern</Label>
              <div className="flex items-center gap-1">
                <span className="font-mono text-lg text-muted-foreground">/</span>
                <Input
                  id="re-pat"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  className={cn('font-mono', error && 'border-destructive')}
                  spellCheck={false}
                />
                <span className="font-mono text-lg text-muted-foreground">/</span>
                <Input value={flagsStr} readOnly className="w-20 font-mono" />
              </div>
              {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
            </div>

            <div>
              <Label>Текст</Label>
              <div className={cn(monoTextareaClass, 'min-h-[180px] whitespace-pre-wrap break-words')}>
                {highlighted.map((p, i) =>
                  p.match ? (
                    <mark key={i} className="rounded-sm bg-warning/40 px-0.5 text-foreground">
                      {p.chunk || '∅'}
                    </mark>
                  ) : (
                    <span key={i}>{p.chunk}</span>
                  ),
                )}
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className={cn(monoTextareaClass, 'mt-2 h-32')}
                spellCheck={false}
              />
            </div>

            <div>
              <Label htmlFor="re-rep">Замена ($1, $2, $&)</Label>
              <Input
                id="re-rep"
                value={replacement}
                onChange={(e) => setReplacement(e.target.value)}
                className="font-mono"
              />
              <pre className={cn(monoTextareaClass, 'mt-2 max-h-32 overflow-auto whitespace-pre-wrap')}>
                {replaced || '// результат замены появится здесь'}
              </pre>
            </div>
          </div>
        </ToolCard>

        <div className="space-y-3">
          <ToolCard>
            <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Флаги</div>
            <div className="grid gap-2">
              {(
                [
                  ['g', 'global — все совпадения'],
                  ['i', 'case-insensitive'],
                  ['m', 'multiline ^ $'],
                  ['s', 'dotall . matches \\n'],
                  ['u', 'unicode'],
                ] as [keyof FlagsState, string][]
              ).map(([f, desc]) => (
                <label key={f} className="flex cursor-pointer items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="kbd">{f}</span>
                    <span className="text-muted-foreground">{desc}</span>
                  </div>
                  <Switch checked={flags[f]} onCheckedChange={(v) => setFlags((s) => ({ ...s, [f]: v }))} />
                </label>
              ))}
            </div>
          </ToolCard>

          <ToolCard>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase text-muted-foreground">Совпадения</span>
              <Badge variant={matches.length ? 'success' : 'muted'}>{matches.length}</Badge>
            </div>
            <ol className="mt-2 max-h-[40vh] space-y-1 overflow-y-auto pr-1 text-xs scrollbar-thin">
              {matches.map((m, i) => (
                <li key={i} className="rounded-md border border-border/60 p-2 font-mono">
                  <div className="text-foreground">
                    <span className="text-muted-foreground">#{i + 1}@{m.index}: </span>
                    {m.match}
                  </div>
                  {m.groups.length ? (
                    <div className="mt-1 space-y-0.5 text-muted-foreground">
                      {m.groups.map((g, j) => (
                        <div key={j}>
                          <span className="text-info">${j + 1}</span> = {g ?? '(undefined)'}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
              {!matches.length ? <li className="text-muted-foreground">Нет совпадений</li> : null}
            </ol>
          </ToolCard>
        </div>
      </div>
    </ToolShell>
  );
}
