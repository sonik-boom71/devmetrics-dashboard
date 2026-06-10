'use client';

import * as React from 'react';
import * as Diff from 'diff';
import { FileJson, Minimize2, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { CopyButton, ToolCard, ToolShell, monoTextareaClass } from '@/features/tools/tool-shell';
import { cn } from '@/lib/utils';

const SAMPLE = `{
  "user": {
    "id": 42,
    "name": "Анна",
    "roles": ["admin", "editor"],
    "active": true
  },
  "createdAt": "2026-06-01T10:00:00Z"
}`;

function tryFormat(input: string, indent: number): { ok: true; value: string } | { ok: false; error: string } {
  try {
    const v = JSON.parse(input);
    return { ok: true, value: JSON.stringify(v, null, indent) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export default function JsonToolPage() {
  const [input, setInput] = React.useState(SAMPLE);
  const [indent, setIndent] = React.useState(2);

  const result = React.useMemo(() => tryFormat(input, indent), [input, indent]);

  return (
    <ToolShell
      title="JSON"
      icon={<FileJson className="h-6 w-6 text-primary" />}
      description="Форматирование, валидация, минификация, diff. Всё локально в браузере."
    >
      <Tabs defaultValue="format">
        <TabsList>
          <TabsTrigger value="format">Formatter</TabsTrigger>
          <TabsTrigger value="diff">Diff</TabsTrigger>
        </TabsList>

        <TabsContent value="format">
          <div className="grid gap-3 lg:grid-cols-2">
            <ToolCard>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase text-muted-foreground">Вход</span>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setInput(SAMPLE)}>
                    <RotateCcw className="h-3 w-3" /> Sample
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setInput('')}>
                    Очистить
                  </Button>
                </div>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className={cn(monoTextareaClass, 'h-[60vh]')}
                spellCheck={false}
              />
            </ToolCard>

            <ToolCard>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium uppercase text-muted-foreground">Вывод</span>
                  {result.ok ? (
                    <Badge variant="success">валидный</Badge>
                  ) : (
                    <Badge variant="destructive">{result.error.slice(0, 80)}</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <select
                    value={indent}
                    onChange={(e) => setIndent(Number(e.target.value))}
                    className="h-7 rounded-md border border-input bg-background px-2 text-xs"
                  >
                    <option value={2}>indent 2</option>
                    <option value={4}>indent 4</option>
                    <option value={0}>minify</option>
                  </select>
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Форматировать"
                    onClick={() => result.ok && setInput(result.value)}
                  >
                    <Wand2 className="h-3 w-3" /> Pretty
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Минифицировать"
                    onClick={() => {
                      const r = tryFormat(input, 0);
                      if (r.ok) setInput(r.value);
                    }}
                  >
                    <Minimize2 className="h-3 w-3" /> Mini
                  </Button>
                  <CopyButton text={result.ok ? result.value : ''} />
                </div>
              </div>
              <pre className={cn(monoTextareaClass, 'h-[60vh] overflow-auto whitespace-pre')}>
                {result.ok ? result.value : `// ${result.error}`}
              </pre>
              {result.ok ? (
                <div className="mt-2 text-xs text-muted-foreground">
                  <Sparkles className="mr-1 inline h-3 w-3" />
                  {result.value.length.toLocaleString('ru-RU')} символов ·{' '}
                  {(result.value.split('\n').length - 1).toLocaleString('ru-RU')} строк
                </div>
              ) : null}
            </ToolCard>
          </div>
        </TabsContent>

        <TabsContent value="diff">
          <JsonDiff />
        </TabsContent>
      </Tabs>
    </ToolShell>
  );
}

function JsonDiff() {
  const [left, setLeft] = React.useState('{"a":1,"b":2}');
  const [right, setRight] = React.useState('{"a":1,"b":3,"c":4}');

  const diff = React.useMemo(() => {
    try {
      const a = JSON.stringify(JSON.parse(left), null, 2);
      const b = JSON.stringify(JSON.parse(right), null, 2);
      return Diff.diffLines(a, b);
    } catch {
      return null;
    }
  }, [left, right]);

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <ToolCard>
        <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Слева</div>
        <textarea
          value={left}
          onChange={(e) => setLeft(e.target.value)}
          className={cn(monoTextareaClass, 'h-[35vh]')}
          spellCheck={false}
        />
      </ToolCard>
      <ToolCard>
        <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Справа</div>
        <textarea
          value={right}
          onChange={(e) => setRight(e.target.value)}
          className={cn(monoTextareaClass, 'h-[35vh]')}
          spellCheck={false}
        />
      </ToolCard>
      <ToolCard className="lg:col-span-2">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium uppercase text-muted-foreground">Diff</span>
          {!diff ? <Badge variant="destructive">Невалидный JSON</Badge> : null}
        </div>
        <pre className="max-h-[40vh] overflow-auto rounded-md border border-border bg-background p-3 font-mono text-xs scrollbar-thin">
          {diff?.map((part, i) => (
            <span
              key={i}
              className={cn(
                'block',
                part.added && 'bg-success/15 text-success',
                part.removed && 'bg-destructive/15 text-destructive',
              )}
            >
              {(part.added ? '+ ' : part.removed ? '- ' : '  ') + part.value.replace(/\n$/, '')}
            </span>
          ))}
        </pre>
      </ToolCard>
    </div>
  );
}
