'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookmarkPlus, BookOpen, ExternalLink, Plus, Rss, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { csvParseTags, relativeTime } from '@/lib/utils';
import type { RssItem } from '@/types';

interface Feed {
  id: string;
  url: string;
  title: string;
  enabled: boolean;
}
interface Article {
  id: string;
  url: string;
  title: string;
  source: string | null;
  excerpt: string | null;
  tags: string;
  read: boolean;
  savedAt: string;
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function ReadingView() {
  const qc = useQueryClient();
  const router = useRouter();
  const params = useSearchParams();
  const feedQ = useQuery<{ items: RssItem[]; feeds: Feed[] }>({
    queryKey: ['rss'],
    queryFn: () => api('/api/rss'),
  });
  const articlesQ = useQuery<{ articles: Article[] }>({
    queryKey: ['articles'],
    queryFn: () => api('/api/articles'),
  });

  const [search, setSearch] = React.useState('');
  const [addingFeed, setAddingFeed] = React.useState(false);

  // PWA Share Target: ?save=<url>&title=<...>
  React.useEffect(() => {
    const saveUrl = params.get('save');
    if (!saveUrl) return;
    const title = params.get('title') ?? saveUrl;
    const text = params.get('text') ?? '';
    api('/api/articles', {
      method: 'POST',
      body: JSON.stringify({ url: saveUrl, title, excerpt: text.slice(0, 240), tags: 'shared' }),
    })
      .then(() => {
        toast.success('Статья сохранена из Share Target');
        void qc.invalidateQueries({ queryKey: ['articles'] });
      })
      .catch(() => toast.error('Не удалось сохранить ссылку'))
      .finally(() => router.replace('/reading'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFeed = useMutation({
    mutationFn: (payload: { url: string; title: string }) =>
      api('/api/rss', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      toast.success('Источник добавлен');
      setAddingFeed(false);
      void qc.invalidateQueries({ queryKey: ['rss'] });
    },
  });

  const removeFeed = useMutation({
    mutationFn: (id: string) => api(`/api/rss?id=${id}`, { method: 'DELETE' }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['rss'] }),
  });

  const saveArticle = useMutation({
    mutationFn: (item: RssItem) =>
      api('/api/articles', {
        method: 'POST',
        body: JSON.stringify({
          url: item.url,
          title: item.title,
          source: item.source,
          excerpt: item.excerpt,
          tags: '',
        }),
      }),
    onSuccess: () => {
      toast.success('Сохранено в Read Later');
      void qc.invalidateQueries({ queryKey: ['articles'] });
    },
  });

  const toggleRead = useMutation({
    mutationFn: (a: Article) =>
      api('/api/articles', { method: 'PATCH', body: JSON.stringify({ id: a.id, read: !a.read }) }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['articles'] }),
  });

  const removeArticle = useMutation({
    mutationFn: (id: string) => api(`/api/articles?id=${id}`, { method: 'DELETE' }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['articles'] }),
  });

  const filteredArticles = (articlesQ.data?.articles ?? []).filter((a) =>
    `${a.title} ${a.excerpt ?? ''} ${a.source ?? ''} ${a.tags}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по сохранённым…"
            className="pl-9"
          />
        </div>
        <Button onClick={() => setAddingFeed(true)}>
          <Plus className="h-4 w-4" /> Добавить RSS-источник
        </Button>
      </div>

      <Tabs defaultValue="feed">
        <TabsList>
          <TabsTrigger value="feed">
            <Rss className="mr-1 h-3 w-3" /> Лента ({feedQ.data?.items.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="later">
            <BookOpen className="mr-1 h-3 w-3" /> Read Later ({filteredArticles.length})
          </TabsTrigger>
          <TabsTrigger value="feeds">
            <Rss className="mr-1 h-3 w-3" /> Источники ({feedQ.data?.feeds.length ?? 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="feed">
          <div className="grid gap-3 md:grid-cols-2">
            {feedQ.isLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
              : (feedQ.data?.items ?? []).map((item) => (
                  <Card key={item.guid + item.url} className="group transition-colors hover:border-primary/60">
                    <CardContent className="space-y-2 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="line-clamp-2 text-sm font-medium hover:text-primary"
                        >
                          {item.title}
                        </a>
                        <div className="flex shrink-0 gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="Сохранить в Read Later"
                            onClick={() => saveArticle.mutate(item)}
                          >
                            <BookmarkPlus className="h-3.5 w-3.5" />
                          </Button>
                          <a href={item.url} target="_blank" rel="noreferrer">
                            <Button variant="ghost" size="icon-sm" title="Открыть">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                          </a>
                        </div>
                      </div>
                      {item.excerpt ? (
                        <p className="line-clamp-2 text-xs text-muted-foreground">{item.excerpt}</p>
                      ) : null}
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Badge variant="outline">{item.source}</Badge>
                        <span>{relativeTime(item.publishedAt)}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            {!feedQ.isLoading && (feedQ.data?.items.length ?? 0) === 0 ? (
              <Card className="md:col-span-2">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  Лента пуста. Добавьте RSS-источник (например, <code>https://habr.com/ru/rss/best/</code>).
                </CardContent>
              </Card>
            ) : null}
          </div>
        </TabsContent>

        <TabsContent value="later">
          {articlesQ.isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : filteredArticles.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Список Read Later пуст. Сохраните что-нибудь из ленты.
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-2">
              {filteredArticles.map((a) => (
                <li key={a.id}>
                  <Card>
                    <CardContent className="flex items-start justify-between gap-2 p-3">
                      <div className="min-w-0 flex-1">
                        <a
                          href={a.url}
                          target="_blank"
                          rel="noreferrer"
                          className="line-clamp-1 text-sm font-medium hover:text-primary"
                        >
                          {a.title}
                        </a>
                        {a.excerpt ? (
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{a.excerpt}</p>
                        ) : null}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                          {a.source ? <Badge variant="outline">{a.source}</Badge> : null}
                          {csvParseTags(a.tags).map((t) => (
                            <Badge key={t} variant="muted">
                              #{t}
                            </Badge>
                          ))}
                          <span>· сохранено {relativeTime(a.savedAt)}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          size="sm"
                          variant={a.read ? 'subtle' : 'outline'}
                          onClick={() => toggleRead.mutate(a)}
                        >
                          {a.read ? '✓ прочитано' : 'отметить'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => removeArticle.mutate(a.id)}
                          title="Удалить"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="feeds">
          {(feedQ.data?.feeds ?? []).length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Источников нет. Добавьте RSS-ленту.
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-2">
              {(feedQ.data?.feeds ?? []).map((f) => (
                <li key={f.id}>
                  <Card>
                    <CardContent className="flex items-center justify-between gap-2 p-3">
                      <div>
                        <div className="font-medium">{f.title}</div>
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-muted-foreground hover:text-primary"
                        >
                          {f.url}
                        </a>
                      </div>
                      <Button variant="ghost" size="icon-sm" onClick={() => removeFeed.mutate(f.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <AddFeedDialog
        open={addingFeed}
        onOpenChange={setAddingFeed}
        onSubmit={(url, title) => addFeed.mutate({ url, title })}
      />
    </div>
  );
}

function AddFeedDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (url: string, title: string) => void;
}) {
  const [url, setUrl] = React.useState('');
  const [title, setTitle] = React.useState('');
  React.useEffect(() => {
    if (open) {
      setUrl('');
      setTitle('');
    }
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Добавить RSS-источник</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="rss-url">URL ленты</Label>
          <Input
            id="rss-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://habr.com/ru/rss/best/"
          />
          <Label htmlFor="rss-title">Заголовок</Label>
          <Input
            id="rss-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Habr — Лучшее"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Отмена
          </Button>
          <Button onClick={() => onSubmit(url, title)} disabled={!url || !title}>
            Добавить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
