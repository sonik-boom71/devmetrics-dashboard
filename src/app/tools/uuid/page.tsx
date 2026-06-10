'use client';

import * as React from 'react';
import { nanoid } from 'nanoid';
import { ulid } from 'ulid';
import { Copy, Fingerprint, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToolCard, ToolShell, monoTextareaClass } from '@/features/tools/tool-shell';
import { cn } from '@/lib/utils';

type Kind = 'uuidv4' | 'uuidv7' | 'nanoid' | 'ulid' | 'short';

// UUID v4 — crypto.randomUUID (нативный)
function uuidv4(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : '00000000-0000-4000-8000-000000000000'.replace(/[018]/g, (c) =>
        (Number(c) ^ (Math.random() * 16) & (15 >> (Number(c) / 4))).toString(16),
      );
}

// UUID v7 (упрощённый: timestamp + random)
function uuidv7(): string {
  const ts = Date.now();
  const tsHex = ts.toString(16).padStart(12, '0');
  const rnd = crypto.getRandomValues(new Uint8Array(10));
  const rndHex = Array.from(rnd, (b) => b.toString(16).padStart(2, '0')).join('');
  // структура: tttttttt-tttt-7rrr-vrrr-rrrrrrrrrrrr
  const hex =
    tsHex.slice(0, 8) +
    '-' +
    tsHex.slice(8, 12) +
    '-7' +
    rndHex.slice(0, 3) +
    '-' +
    // variant 10xx
    ((parseInt(rndHex.slice(3, 4), 16) & 0x3) | 0x8).toString(16) +
    rndHex.slice(4, 7) +
    '-' +
    rndHex.slice(7, 19);
  return hex;
}

function generate(kind: Kind): string {
  switch (kind) {
    case 'uuidv4':
      return uuidv4();
    case 'uuidv7':
      return uuidv7();
    case 'nanoid':
      return nanoid();
    case 'ulid':
      return ulid();
    case 'short':
      return nanoid(8);
  }
}

const KIND_LABEL: Record<Kind, string> = {
  uuidv4: 'UUID v4',
  uuidv7: 'UUID v7',
  nanoid: 'nanoid',
  ulid: 'ULID',
  short: 'Short ID',
};

const KIND_DESC: Record<Kind, string> = {
  uuidv4: '128-битный, полностью случайный. Стандарт RFC 4122.',
  uuidv7: 'Timestamp в первых 48 битах — сортируется по времени.',
  nanoid: 'Короче UUID, URL-safe. 21 символ по умолчанию.',
  ulid: '128 бит, lexicographic-sortable, Crockford Base32.',
  short: 'nanoid(8) — короткий, для slug. Риск коллизий выше.',
};

export default function UuidToolPage() {
  return (
    <ToolShell
      title="ID generator"
      icon={<Fingerprint className="h-6 w-6 text-primary" />}
      description="UUID v4, UUID v7, nanoid, ULID. Одиночные и batch."
    >
      <Tabs defaultValue="single">
        <TabsList>
          <TabsTrigger value="single">Один за раз</TabsTrigger>
          <TabsTrigger value="batch">Batch</TabsTrigger>
        </TabsList>
        <TabsContent value="single">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
              <SingleCard key={k} kind={k} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="batch">
          <Batch />
        </TabsContent>
      </Tabs>
    </ToolShell>
  );
}

function SingleCard({ kind }: { kind: Kind }) {
  const [value, setValue] = React.useState('');
  React.useEffect(() => setValue(generate(kind)), [kind]);

  return (
    <ToolCard>
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold">{KIND_LABEL[kind]}</div>
          <p className="text-xs text-muted-foreground">{KIND_DESC[kind]}</p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => setValue(generate(kind))} title="Сгенерировать">
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="mt-3 flex items-center gap-1">
        <code className="flex-1 truncate rounded-md border border-border bg-muted/30 px-2 py-1 font-mono text-xs">
          {value}
        </code>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => navigator.clipboard.writeText(value)}
          title="Копировать"
        >
          <Copy className="h-3.5 w-3.5" />
        </Button>
      </div>
    </ToolCard>
  );
}

function Batch() {
  const [kind, setKind] = React.useState<Kind>('uuidv4');
  const [count, setCount] = React.useState(10);
  const [values, setValues] = React.useState<string[]>([]);

  const run = React.useCallback(() => {
    const c = Math.max(1, Math.min(count, 1000));
    const out: string[] = [];
    for (let i = 0; i < c; i++) out.push(generate(kind));
    setValues(out);
  }, [count, kind]);

  React.useEffect(() => {
    run();
  }, [run]);

  const text = values.join('\n');

  return (
    <ToolCard>
      <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
        <div>
          <Label>Тип</Label>
          <Select value={kind} onValueChange={(v) => setKind(v as Kind)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {KIND_LABEL[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Количество</Label>
          <Input type="number" min={1} max={1000} value={count} onChange={(e) => setCount(Number(e.target.value))} />
        </div>
        <Button onClick={run}>
          <RefreshCw className="h-4 w-4" /> Сгенерировать
        </Button>
      </div>
      <textarea
        value={text}
        readOnly
        className={cn(monoTextareaClass, 'mt-3 h-[50vh]')}
        spellCheck={false}
      />
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(text)}>
          <Copy className="h-3 w-3" /> Скопировать все
        </Button>
      </div>
    </ToolCard>
  );
}
