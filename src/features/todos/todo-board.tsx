'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, GripVertical, Plus, Tag, Timer, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { PRIORITY_LABELS, STATUS_LABELS, cn, csvParseTags, relativeTime } from '@/lib/utils';
import type { Priority, TodoStatus } from '@/types';
import { useConfetti } from '@/hooks/use-confetti';
import { useSound } from '@/hooks/use-sound';

interface Todo {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: TodoStatus;
  tags: string;
  position: number;
  dueAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const STATUSES: TodoStatus[] = ['todo', 'in_progress', 'done', 'blocked'];
const PRIORITY_VARIANT: Record<Priority, 'destructive' | 'warning' | 'info' | 'muted'> = {
  P0: 'destructive',
  P1: 'warning',
  P2: 'info',
  P3: 'muted',
};

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function TodoBoard({ initialNewOpen = false }: { initialNewOpen?: boolean }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery<{ todos: Todo[] }>({
    queryKey: ['todos'],
    queryFn: () => api('/api/todos'),
  });

  const [editing, setEditing] = React.useState<Todo | null>(null);
  const [creating, setCreating] = React.useState<boolean>(initialNewOpen);
  const { burst } = useConfetti();
  const { play } = useSound();

  const create = useMutation({
    mutationFn: (payload: Partial<Todo>) => api<{ todo: Todo }>('/api/todos', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['todos'] });
      toast.success('Задача создана');
      setCreating(false);
    },
  });

  const update = useMutation({
    mutationFn: (payload: Partial<Todo> & { id: string }) =>
      api<{ todo: Todo }>(`/api/todos/${payload.id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    onMutate: async (payload) => {
      await qc.cancelQueries({ queryKey: ['todos'] });
      const prev = qc.getQueryData<{ todos: Todo[] }>(['todos']);
      if (prev) {
        qc.setQueryData<{ todos: Todo[] }>(['todos'], {
          todos: prev.todos.map((t) => (t.id === payload.id ? { ...t, ...payload } as Todo : t)),
        });
      }
      return { prev };
    },
    onError: (_e, _p, ctx) => {
      if (ctx?.prev) qc.setQueryData(['todos'], ctx.prev);
      toast.error('Не удалось обновить задачу');
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['todos'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/api/todos/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['todos'] });
      toast.success('Задача удалена');
      setEditing(null);
    },
  });

  const todosByStatus = React.useMemo(() => {
    const map: Record<TodoStatus, Todo[]> = { todo: [], in_progress: [], done: [], blocked: [] };
    for (const t of data?.todos ?? []) map[t.status].push(t);
    for (const s of STATUSES) map[s].sort((a, b) => a.position - b.position);
    return map;
  }, [data]);

  const onDrop = (status: TodoStatus, id: string) => {
    const prev = data?.todos.find((t) => t.id === id);
    update.mutate({ id, status, position: (todosByStatus[status].length ?? 0) + 1 });
    if (status === 'done' && prev && prev.status !== 'done') {
      burst('side-cannons');
      play('success');
    } else {
      play('pop');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Перетаскивайте задачи между колонками. Приоритеты: <span className="kbd">P0</span> — критично,{' '}
          <span className="kbd">P3</span> — низко.
        </p>
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> Новая задача
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STATUSES.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            todos={todosByStatus[status]}
            loading={isLoading}
            onDrop={onDrop}
            onEdit={setEditing}
          />
        ))}
      </div>

      <TodoDialog
        open={creating}
        onOpenChange={setCreating}
        onSubmit={(payload) => create.mutate(payload)}
        title="Новая задача"
      />
      <TodoDialog
        open={Boolean(editing)}
        onOpenChange={(v) => !v && setEditing(null)}
        initial={editing ?? undefined}
        onSubmit={(payload) => editing && update.mutate({ id: editing.id, ...payload })}
        onDelete={editing ? () => remove.mutate(editing.id) : undefined}
        title="Редактировать"
      />
    </div>
  );
}

interface ColumnProps {
  status: TodoStatus;
  todos: Todo[];
  loading: boolean;
  onDrop: (status: TodoStatus, id: string) => void;
  onEdit: (t: Todo) => void;
}

function BoardColumn({ status, todos, loading, onDrop, onEdit }: ColumnProps) {
  const [over, setOver] = React.useState(false);

  return (
    <Card
      className={cn('flex h-full flex-col transition-colors', over && 'border-primary/60 bg-primary/5')}
      onDragOver={(e) => {
        e.preventDefault();
        if (!over) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData('text/plain');
        if (id) onDrop(status, id);
      }}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm">{STATUS_LABELS[status]}</CardTitle>
        <Badge variant="muted">{todos.length}</Badge>
      </CardHeader>
      <CardContent className="flex-1 space-y-2">
        {loading ? <Skeleton className="h-24 w-full" /> : null}
        <AnimatePresence initial={false}>
          {todos.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.16 }}
            >
              <TodoCard todo={t} onEdit={() => onEdit(t)} />
            </motion.div>
          ))}
        </AnimatePresence>
        {!loading && todos.length === 0 ? (
          <p className="rounded-md border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
            Перетащите задачу сюда
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function TodoCard({ todo, onEdit }: { todo: Todo; onEdit: () => void }) {
  const tags = csvParseTags(todo.tags);
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', todo.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={onEdit}
      className="group cursor-grab rounded-md border border-border/60 bg-card p-3 text-sm shadow-sm transition-colors hover:border-primary/50 active:cursor-grabbing"
    >
      <div className="flex items-start gap-2">
        <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-50 group-hover:opacity-100" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Badge variant={PRIORITY_VARIANT[todo.priority]}>
              {todo.priority} · {PRIORITY_LABELS[todo.priority]}
            </Badge>
            {todo.dueAt ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge variant="outline" className="gap-1">
                    <CalendarClock className="h-3 w-3" /> {new Date(todo.dueAt).toLocaleDateString('ru-RU')}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>Срок: {new Date(todo.dueAt).toLocaleString('ru-RU')}</TooltipContent>
              </Tooltip>
            ) : null}
          </div>
          <div className="mt-1.5 line-clamp-2 font-medium">{todo.title}</div>
          {tags.length ? (
            <div className="mt-2 flex flex-wrap gap-1">
              {tags.map((tag) => (
                <span key={tag} className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground">
                  <Tag className="h-2.5 w-2.5" /> {tag}
                </span>
              ))}
            </div>
          ) : null}
          <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
            <Timer className="h-3 w-3" /> обновлено {relativeTime(todo.updatedAt)}
          </div>
        </div>
      </div>
    </div>
  );
}

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: Partial<Todo>) => void;
  onDelete?: () => void;
  initial?: Partial<Todo>;
  title: string;
}

function TodoDialog({ open, onOpenChange, onSubmit, onDelete, initial, title }: DialogProps) {
  const [form, setForm] = React.useState<Partial<Todo>>({
    title: '',
    description: '',
    priority: 'P2',
    status: 'todo',
    tags: '',
  });
  React.useEffect(() => {
    if (open) {
      setForm({
        title: initial?.title ?? '',
        description: initial?.description ?? '',
        priority: (initial?.priority as Priority) ?? 'P2',
        status: (initial?.status as TodoStatus) ?? 'todo',
        tags: initial?.tags ?? '',
        dueAt: initial?.dueAt ?? null,
      });
    }
  }, [open, initial]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <div>
            <Label htmlFor="title">Заголовок</Label>
            <Input
              id="title"
              value={form.title ?? ''}
              autoFocus
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Что нужно сделать?"
            />
          </div>
          <div>
            <Label htmlFor="desc">Описание</Label>
            <Textarea
              id="desc"
              value={form.description ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Контекст, ссылки, критерии готовности"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label>Приоритет</Label>
              <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v as Priority }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(['P0', 'P1', 'P2', 'P3'] as Priority[]).map((p) => (
                    <SelectItem key={p} value={p}>
                      {p} — {PRIORITY_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Статус</Label>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as TodoStatus }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Срок</Label>
              <Input
                type="date"
                value={form.dueAt ? form.dueAt.slice(0, 10) : ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    dueAt: e.target.value ? new Date(e.target.value).toISOString() : null,
                  }))
                }
              />
            </div>
          </div>
          <div>
            <Label htmlFor="tags">Теги (через запятую)</Label>
            <Input
              id="tags"
              value={form.tags ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
              placeholder="feature, refactor, learning"
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          {onDelete ? (
            <Button variant="destructive" onClick={onDelete} className="mr-auto">
              <Trash2 className="h-4 w-4" /> Удалить
            </Button>
          ) : null}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Отмена
          </Button>
          <Button onClick={() => onSubmit(form)} disabled={!form.title?.trim()}>
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
