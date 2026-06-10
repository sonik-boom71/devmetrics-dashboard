'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  BookOpen,
  Braces,
  Code2,
  Github,
  LayoutDashboard,
  ListTodo,
  Settings,
  Timer,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string;
}

const NAV: NavItem[] = [
  { href: '/', label: 'Дашборд', icon: LayoutDashboard, shortcut: 'g d' },
  { href: '/github', label: 'GitHub', icon: Github, shortcut: 'g h' },
  { href: '/coding', label: 'Код-трекер', icon: Code2, shortcut: 'g c' },
  { href: '/todos', label: 'Задачи', icon: ListTodo, shortcut: 'g t' },
  { href: '/pomodoro', label: 'Pomodoro', icon: Timer, shortcut: 'g p' },
  { href: '/reading', label: 'Чтение', icon: BookOpen, shortcut: 'g r' },
  { href: '/analytics', label: 'Аналитика', icon: BarChart3, shortcut: 'g a' },
  { href: '/tools', label: 'Утилиты', icon: Braces, shortcut: 'g u' },
  { href: '/settings', label: 'Настройки', icon: Settings, shortcut: 'g s' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-border/60 bg-card/40 backdrop-blur-md lg:flex">
      <div className="flex h-14 items-center gap-2 border-b border-border/60 px-5">
        <div className="grid h-8 w-8 place-items-center rounded-md bg-gradient-to-br from-primary to-info text-primary-foreground">
          <Activity className="h-4 w-4" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold">DevMetrics</span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">dashboard</span>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2 scrollbar-thin">
        {NAV.map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <Icon className={cn('h-4 w-4', active && 'text-primary')} />
              <span className="flex-1">{item.label}</span>
              {item.shortcut && (
                <span className="kbd opacity-60 group-hover:opacity-100">{item.shortcut}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/60 p-3">
        <div className="rounded-md border border-border/60 bg-muted/40 p-3 text-xs text-muted-foreground">
          <div className="font-medium text-foreground">Нажмите <span className="kbd">⌘ K</span></div>
          <p className="mt-1 leading-snug">Откроет командную палитру: навигация, действия, поиск.</p>
        </div>
      </div>
    </aside>
  );
}
