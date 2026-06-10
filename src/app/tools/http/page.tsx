'use client';

import * as React from 'react';
import { Loader2, Play, Save, Send, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToolCard, ToolShell, monoTextareaClass } from '@/features/tools/tool-shell';
import { cn, formatDuration } from '@/lib/utils';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

interface SavedRequest {
  id: string;
  name: string;
  method: Method;
  url: string;
  headers: { key: string; value: string }[];
  body: string;
}

interface Response {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  elapsedMs: number;
  bytes: number;
}

const STORAGE_KEY = 'devmetrics:http-history';

function loadHistory(): SavedRequest[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveHistory(items: SavedRequest[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {}
}

export default function HttpToolPage() {
  const [method, setMethod] = React.useState<Method>('GET');
  const [url, setUrl] = React.useState('https://api.github.com/users/octocat');
  const [headers, setHeaders] = React.useState<{ key: string; value: string }[]>([
    { key: 'Accept', value: 'application/json' },
  ]);
  const [body, setBody] = React.useState('');
  const [response, setResponse] = React.useState<Response | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [history, setHistory] = React.useState<SavedRequest[]>([]);

  React.useEffect(() => setHistory(loadHistory()), []);

  const send = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    setResponse(null);
    try {
      const hdrs: Record<string, string> = {};
      for (const h of headers) if (h.key.trim()) hdrs[h.key.trim()] = h.value;
      const res = await fetch('/api/http-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, method, headers: hdrs, body: body || null }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error ?? `Status ${res.status}`);
      } else {
        setResponse(data);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [url, method, headers, body]);

  const save = () => {
    const item: SavedRequest = {
      id: `req-${Date.now()}`,
      name: `${method} ${new URL(url).pathname.slice(0, 30)}`,
      method,
      url,
      headers,
      body,
    };
    const next = [item, ...history];
    setHistory(next);
    saveHistory(next);
  };

  const restore = (item: SavedRequest) => {
    setMethod(item.method);
    setUrl(item.url);
    setHeaders(item.headers);
    setBody(item.body);
  };

  const removeHistory = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    saveHistory(next);
  };

  let prettyBody = response?.body ?? '';
  if (response && /application\/json/.test(response.headers['content-type'] ?? '')) {
    try {
      prettyBody = JSON.stringify(JSON.parse(response.body), null, 2);
    } catch {}
  }

  return (
    <ToolShell
      title="HTTP playground"
      icon={<Send className="h-6 w-6 text-primary" />}
      description="Мини-Postman. Запрос идёт через серверный proxy чтобы обойти CORS."
    >
      <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          <ToolCard>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Select value={method} onValueChange={(v) => setMethod(v as Method)}>
                <SelectTrigger className="sm:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as Method[]).map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://api.example.com/path"
                className="flex-1 font-mono text-sm"
              />
              <Button onClick={send} disabled={loading || !url}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                Send
              </Button>
              <Button variant="outline" onClick={save} disabled={!url}>
                <Save className="h-4 w-4" /> Save
              </Button>
            </div>

            <Tabs defaultValue="headers" className="mt-3">
              <TabsList>
                <TabsTrigger value="headers">Headers ({headers.length})</TabsTrigger>
                <TabsTrigger value="body">Body</TabsTrigger>
              </TabsList>
              <TabsContent value="headers">
                <div className="space-y-2">
                  {headers.map((h, i) => (
                    <div key={i} className="flex gap-2">
                      <Input
                        value={h.key}
                        onChange={(e) =>
                          setHeaders((arr) => arr.map((x, j) => (i === j ? { ...x, key: e.target.value } : x)))
                        }
                        placeholder="Header name"
                        className="font-mono"
                      />
                      <Input
                        value={h.value}
                        onChange={(e) =>
                          setHeaders((arr) => arr.map((x, j) => (i === j ? { ...x, value: e.target.value } : x)))
                        }
                        placeholder="Value"
                        className="font-mono"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setHeaders((arr) => arr.filter((_, j) => j !== i))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setHeaders((arr) => [...arr, { key: '', value: '' }])}
                  >
                    + Заголовок
                  </Button>
                </div>
              </TabsContent>
              <TabsContent value="body">
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className={cn(monoTextareaClass, 'h-40')}
                  placeholder='{"hello": "world"}'
                  spellCheck={false}
                />
              </TabsContent>
            </Tabs>
          </ToolCard>

          {(response || error || loading) && (
            <ToolCard>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Label>Ответ</Label>
                {loading ? (
                  <Badge variant="muted">
                    <Loader2 className="mr-1 h-3 w-3 animate-spin" /> отправляем…
                  </Badge>
                ) : error ? (
                  <Badge variant="destructive">{error}</Badge>
                ) : response ? (
                  <>
                    <Badge
                      variant={
                        response.status < 300 ? 'success' : response.status < 400 ? 'info' : response.status < 500 ? 'warning' : 'destructive'
                      }
                    >
                      {response.status} {response.statusText}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDuration(Math.round(response.elapsedMs / 1000))} · {response.bytes.toLocaleString('ru-RU')} байт
                    </span>
                  </>
                ) : null}
              </div>
              {response ? (
                <Tabs defaultValue="body">
                  <TabsList>
                    <TabsTrigger value="body">Body</TabsTrigger>
                    <TabsTrigger value="headers">Headers ({Object.keys(response.headers).length})</TabsTrigger>
                  </TabsList>
                  <TabsContent value="body">
                    <pre className={cn(monoTextareaClass, 'h-[50vh] overflow-auto whitespace-pre-wrap')}>
                      {prettyBody}
                    </pre>
                  </TabsContent>
                  <TabsContent value="headers">
                    <pre className={cn(monoTextareaClass, 'h-[50vh] overflow-auto')}>
                      {Object.entries(response.headers).map(([k, v]) => `${k}: ${v}`).join('\n')}
                    </pre>
                  </TabsContent>
                </Tabs>
              ) : null}
            </ToolCard>
          )}
        </div>

        <ToolCard>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium uppercase text-muted-foreground">История</span>
            <Badge variant="muted">{history.length}</Badge>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-muted-foreground">Нет сохранённых запросов. Жмите Save после удачного запроса.</p>
          ) : (
            <ul className="space-y-1.5">
              {history.map((h) => (
                <li key={h.id}>
                  <div className="group flex items-center gap-2 rounded-md border border-border/60 p-2 text-xs">
                    <button onClick={() => restore(h)} className="flex flex-1 items-start gap-2 text-left">
                      <Badge variant="outline">{h.method}</Badge>
                      <span className="truncate font-mono">{h.url}</span>
                    </button>
                    <button
                      onClick={() => removeHistory(h.id)}
                      className="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </ToolCard>
      </div>
    </ToolShell>
  );
}
