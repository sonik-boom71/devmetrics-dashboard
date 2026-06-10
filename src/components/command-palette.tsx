'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  BarChart3,
  Binary,
  BookOpen,
  Braces,
  Clock,
  Code2,
  Diff,
  DownloadCloud,
  FileCode,
  FileJson,
  Fingerprint,
  Github,
  KeyRound,
  LayoutDashboard,
  ListTodo,
  Palette,
  Plus,
  QrCode,
  Regex,
  Send,
  Settings,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

type Action = {
  id: string;
  label: string;
  group: string;
  icon?: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  keywords?: string;
  run: () => void;
};

interface PaletteState {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: boolean;
  registerAction: (action: Action) => () => void;
}

const PaletteContext = React.createContext<PaletteState | null>(null);

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { setTheme, themes } = useTheme();
  const [isOpen, setOpen] = React.useState(false);
  const [dynamicActions, setDynamicActions] = React.useState<Action[]>([]);

  const close = React.useCallback(() => setOpen(false), []);
  const openFn = React.useCallback(() => setOpen(true), []);
  const toggle = React.useCallback(() => setOpen((v) => !v), []);

  const registerAction = React.useCallback((action: Action) => {
    setDynamicActions((prev) => [...prev.filter((a) => a.id !== action.id), action]);
    return () => setDynamicActions((prev) => prev.filter((a) => a.id !== action.id));
  }, []);

  // Глобальный Cmd+K / Ctrl+K
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggle();
      }
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, toggle, close]);

  const navActions: Action[] = React.useMemo(
    () => [
      { id: 'nav:home', label: 'Открыть Дашборд', group: 'Навигация', icon: LayoutDashboard, shortcut: 'g d', run: () => router.push('/') },
      { id: 'nav:github', label: 'Открыть GitHub', group: 'Навигация', icon: Github, shortcut: 'g h', run: () => router.push('/github') },
      { id: 'nav:coding', label: 'Открыть Код-трекер', group: 'Навигация', icon: Code2, shortcut: 'g c', run: () => router.push('/coding') },
      { id: 'nav:todos', label: 'Открыть Задачи', group: 'Навигация', icon: ListTodo, shortcut: 'g t', run: () => router.push('/todos') },
      { id: 'nav:pomodoro', label: 'Открыть Pomodoro', group: 'Навигация', icon: Timer, shortcut: 'g p', run: () => router.push('/pomodoro') },
      { id: 'nav:reading', label: 'Открыть Чтение', group: 'Навигация', icon: BookOpen, shortcut: 'g r', run: () => router.push('/reading') },
      { id: 'nav:analytics', label: 'Открыть Аналитику', group: 'Навигация', icon: BarChart3, shortcut: 'g a', run: () => router.push('/analytics') },
      { id: 'nav:tools', label: 'Открыть Утилиты разработчика', group: 'Навигация', icon: Braces, shortcut: 'g u', run: () => router.push('/tools') },
      { id: 'nav:settings', label: 'Открыть Настройки', group: 'Навигация', icon: Settings, shortcut: 'g s', run: () => router.push('/settings') },
    ],
    [router],
  );

  const toolActions: Action[] = React.useMemo(
    () => [
      { id: 'tool:json', label: 'Tool: JSON formatter / diff', group: 'Утилиты', icon: FileJson, run: () => router.push('/tools/json') },
      { id: 'tool:regex', label: 'Tool: Regex tester', group: 'Утилиты', icon: Regex, run: () => router.push('/tools/regex') },
      { id: 'tool:jwt', label: 'Tool: JWT decoder', group: 'Утилиты', icon: KeyRound, run: () => router.push('/tools/jwt') },
      { id: 'tool:encode', label: 'Tool: Base64 / URL / HTML', group: 'Утилиты', icon: Binary, run: () => router.push('/tools/encode') },
      { id: 'tool:cron', label: 'Tool: Cron builder', group: 'Утилиты', icon: Clock, run: () => router.push('/tools/cron') },
      { id: 'tool:uuid', label: 'Tool: UUID / nanoid / ULID', group: 'Утилиты', icon: Fingerprint, run: () => router.push('/tools/uuid') },
      { id: 'tool:http', label: 'Tool: HTTP playground', group: 'Утилиты', icon: Send, run: () => router.push('/tools/http') },
      { id: 'tool:markdown', label: 'Tool: Markdown viewer', group: 'Утилиты', icon: FileCode, run: () => router.push('/tools/markdown') },
      { id: 'tool:diff', label: 'Tool: Diff viewer', group: 'Утилиты', icon: Diff, run: () => router.push('/tools/diff') },
      { id: 'tool:color', label: 'Tool: Color palette + contrast', group: 'Утилиты', icon: Palette, run: () => router.push('/tools/color') },
      { id: 'tool:qr', label: 'Tool: QR generator', group: 'Утилиты', icon: QrCode, run: () => router.push('/tools/qr') },
      { id: 'tool:lighthouse', label: 'Tool: Lighthouse', group: 'Утилиты', icon: Sparkles, run: () => router.push('/tools/lighthouse') },
    ],
    [router],
  );

  const themeActions: Action[] = React.useMemo(
    () =>
      themes.map((t) => ({
        id: `theme:${t}`,
        label: `Тема: ${t}`,
        group: 'Внешний вид',
        icon: t === 'light' ? Sun : Palette,
        keywords: `theme color ${t}`,
        run: () => setTheme(t),
      })),
    [themes, setTheme],
  );

  const systemActions: Action[] = React.useMemo(
    () => [
      {
        id: 'sys:export',
        label: 'Экспорт данных в JSON',
        group: 'Система',
        icon: DownloadCloud,
        run: () => router.push('/analytics?export=json'),
      },
      {
        id: 'sys:export-csv',
        label: 'Экспорт данных в CSV',
        group: 'Система',
        icon: DownloadCloud,
        run: () => router.push('/analytics?export=csv'),
      },
      {
        id: 'sys:backup',
        label: 'Бэкап в GitHub Gist',
        group: 'Система',
        icon: UploadCloud,
        run: () => router.push('/settings#backup'),
      },
      {
        id: 'sys:clear-cache',
        label: 'Сбросить локальный кэш',
        group: 'Система',
        icon: Trash2,
        run: () => {
          if (typeof window === 'undefined') return;
          window.localStorage.clear();
          window.location.reload();
        },
      },
    ],
    [router],
  );

  const quickActions: Action[] = React.useMemo(
    () => [
      {
        id: 'quick:new-todo',
        label: 'Новая задача',
        group: 'Быстрые действия',
        icon: Plus,
        shortcut: 'n t',
        run: () => router.push('/todos?new=1'),
      },
      {
        id: 'quick:start-pomodoro',
        label: 'Запустить Pomodoro 25м',
        group: 'Быстрые действия',
        icon: Timer,
        shortcut: 'n p',
        run: () => router.push('/pomodoro?start=1'),
      },
    ],
    [router],
  );

  const allActions = React.useMemo(
    () => [...navActions, ...toolActions, ...quickActions, ...themeActions, ...systemActions, ...dynamicActions],
    [navActions, toolActions, quickActions, themeActions, systemActions, dynamicActions],
  );

  const value = React.useMemo<PaletteState>(
    () => ({ open: openFn, close, toggle, isOpen, registerAction }),
    [openFn, close, toggle, isOpen, registerAction],
  );

  const runAndClose = (action: Action) => {
    action.run();
    close();
  };

  const grouped = React.useMemo(() => {
    const map = new Map<string, Action[]>();
    for (const a of allActions) {
      const arr = map.get(a.group) ?? [];
      arr.push(a);
      map.set(a.group, arr);
    }
    return Array.from(map.entries());
  }, [allActions]);

  return (
    <PaletteContext.Provider value={value}>
      {children}
      <Dialog open={isOpen} onOpenChange={(v) => (v ? openFn() : close())}>
        <DialogContent className="overflow-hidden p-0">
          <Command label="Command palette" className="flex flex-col">
            <div className="border-b border-border px-3 py-2">
              <Command.Input
                placeholder="Введите команду или цель…"
                className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                autoFocus
              />
            </div>
            <Command.List className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin">
              <Command.Empty className="px-3 py-6 text-center text-sm text-muted-foreground">
                Ничего не нашлось. Попробуйте по-другому.
              </Command.Empty>
              {grouped.map(([group, items]) => (
                <Command.Group key={group} heading={group} className="px-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Command.Item
                        key={item.id}
                        value={`${item.label} ${item.keywords ?? ''}`}
                        onSelect={() => runAndClose(item)}
                        className={cn(
                          'flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm',
                          'data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground',
                        )}
                      >
                        {Icon ? <Icon className="h-4 w-4 text-muted-foreground" /> : null}
                        <span className="flex-1">{item.label}</span>
                        {item.shortcut ? <span className="kbd">{item.shortcut}</span> : null}
                      </Command.Item>
                    );
                  })}
                </Command.Group>
              ))}
            </Command.List>
            <div className="border-t border-border px-3 py-2 text-[10px] text-muted-foreground">
              <span className="kbd">↑↓</span> навигация · <span className="kbd">↵</span> выбрать ·{' '}
              <span className="kbd">esc</span> закрыть
            </div>
          </Command>
        </DialogContent>
      </Dialog>
    </PaletteContext.Provider>
  );
}

export function useCommandPalette() {
  const ctx = React.useContext(PaletteContext);
  if (!ctx) throw new Error('useCommandPalette must be used within CommandPaletteProvider');
  return ctx;
}
