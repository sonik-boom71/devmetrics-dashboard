'use client';

import * as React from 'react';
import * as Diff from 'diff';
import { Diff as DiffIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToolCard, ToolShell, monoTextareaClass } from '@/features/tools/tool-shell';
import { cn } from '@/lib/utils';

const SAMPLE_LEFT = `function greet(name) {
  return "Hello, " + name + "!";
}

const user = { id: 1, name: "Anna" };
console.log(greet(user.name));`;

const SAMPLE_RIGHT = `function greet(name, lang = 'ru') {
  const hi = lang === 'ru' ? 'Привет' : 'Hello';
  return \`\${hi}, \${name}!\`;
}

const user = { id: 1, name: 'Anna', role: 'admin' };
console.log(greet(user.name, user.lang));`;

export default function DiffToolPage() {
  const [left, setLeft] = React.useState(SAMPLE_LEFT);
  const [right, setRight] = React.useState(SAMPLE_RIGHT);

  return (
    <ToolShell
      title="Diff viewer"
      icon={<DiffIcon className="h-6 w-6 text-primary" />}
      description="Сравнение двух текстов. Inline или word-level."
    >
      <div className="grid gap-3 lg:grid-cols-2">
        <ToolCard>
          <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Слева</div>
          <textarea
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            className={cn(monoTextareaClass, 'h-[30vh]')}
            spellCheck={false}
          />
        </ToolCard>
        <ToolCard>
          <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Справа</div>
          <textarea
            value={right}
            onChange={(e) => setRight(e.target.value)}
            className={cn(monoTextareaClass, 'h-[30vh]')}
            spellCheck={false}
          />
        </ToolCard>
      </div>

      <ToolCard className="mt-3">
        <Tabs defaultValue="lines">
          <TabsList>
            <TabsTrigger value="lines">По строкам</TabsTrigger>
            <TabsTrigger value="words">По словам</TabsTrigger>
            <TabsTrigger value="chars">По символам</TabsTrigger>
          </TabsList>
          <TabsContent value="lines">
            <LineDiff left={left} right={right} />
          </TabsContent>
          <TabsContent value="words">
            <InlineDiff parts={Diff.diffWords(left, right)} />
          </TabsContent>
          <TabsContent value="chars">
            <InlineDiff parts={Diff.diffChars(left, right)} />
          </TabsContent>
        </Tabs>
      </ToolCard>
    </ToolShell>
  );
}

function LineDiff({ left, right }: { left: string; right: string }) {
  const parts = React.useMemo(() => Diff.diffLines(left, right), [left, right]);
  const added = parts.filter((p) => p.added).reduce((n, p) => n + (p.count ?? 0), 0);
  const removed = parts.filter((p) => p.removed).reduce((n, p) => n + (p.count ?? 0), 0);

  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-xs">
        <Badge variant="success">+{added}</Badge>
        <Badge variant="destructive">-{removed}</Badge>
      </div>
      <pre className="max-h-[55vh] overflow-auto rounded-md border border-border bg-background p-3 font-mono text-xs scrollbar-thin">
        {parts.map((p, i) => (
          <span
            key={i}
            className={cn(
              'block',
              p.added && 'bg-success/15 text-success',
              p.removed && 'bg-destructive/15 text-destructive',
            )}
          >
            {(p.added ? '+ ' : p.removed ? '- ' : '  ') + p.value.replace(/\n$/, '')}
          </span>
        ))}
      </pre>
    </div>
  );
}

function InlineDiff({ parts }: { parts: Diff.Change[] }) {
  return (
    <pre className="max-h-[55vh] overflow-auto whitespace-pre-wrap rounded-md border border-border bg-background p-3 font-mono text-xs scrollbar-thin">
      {parts.map((p, i) =>
        p.added ? (
          <span key={i} className="rounded-sm bg-success/25 text-success">
            {p.value}
          </span>
        ) : p.removed ? (
          <span key={i} className="rounded-sm bg-destructive/25 text-destructive line-through">
            {p.value}
          </span>
        ) : (
          <span key={i}>{p.value}</span>
        ),
      )}
    </pre>
  );
}
