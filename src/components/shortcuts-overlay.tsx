'use client';

import * as React from 'react';
import { Keyboard } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface Shortcut {
  keys: string[];
  desc: string;
}

interface Group {
  title: string;
  items: Shortcut[];
}

const GROUPS: Group[] = [
  {
    title: 'Глобально',
    items: [
      { keys: ['⌘', 'K'], desc: 'Командная палитра' },
      { keys: ['/'], desc: 'Открыть палитру в режиме поиска' },
      { keys: ['?'], desc: 'Эта подсказка' },
      { keys: ['Esc'], desc: 'Закрыть модалку / отменить ex-режим' },
    ],
  },
  {
    title: 'Навигация (vi-style)',
    items: [
      { keys: ['g', 'd'], desc: 'Дашборд' },
      { keys: ['g', 'h'], desc: 'GitHub' },
      { keys: ['g', 'c'], desc: 'Код-трекер' },
      { keys: ['g', 't'], desc: 'Задачи' },
      { keys: ['g', 'p'], desc: 'Pomodoro' },
      { keys: ['g', 'r'], desc: 'Чтение' },
      { keys: ['g', 'a'], desc: 'Аналитика' },
      { keys: ['g', 's'], desc: 'Настройки' },
      { keys: ['g', 'u'], desc: 'Утилиты разработчика' },
    ],
  },
  {
    title: 'Ex-команды',
    items: [
      { keys: [':w'], desc: 'Сохранить' },
      { keys: [':q'], desc: 'Закрыть' },
      { keys: [':wq'], desc: 'Сохранить и закрыть' },
      { keys: [':help'], desc: 'Подсказка' },
      { keys: [':open <раздел>'], desc: 'Открыть раздел по части пути' },
    ],
  },
  {
    title: 'Голос (Chrome/Edge, ru-RU)',
    items: [
      { keys: ['🎤 «дашборд»'], desc: 'На главную' },
      { keys: ['🎤 «гитхаб»'], desc: 'GitHub' },
      { keys: ['🎤 «задачи»'], desc: 'Задачи' },
      { keys: ['🎤 «помодоро»'], desc: 'Pomodoro' },
      { keys: ['🎤 «чтение»'], desc: 'Чтение' },
      { keys: ['🎤 «аналитика»'], desc: 'Аналитика' },
      { keys: ['🎤 «настройки»'], desc: 'Настройки' },
    ],
  },
];

export function ShortcutsOverlay() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const editable = (e.target as HTMLElement | null)?.isContentEditable;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || editable) return;
      // '?' это shift+/ — ловим оба варианта
      if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-primary" />
            Горячие клавиши
          </DialogTitle>
          <DialogDescription>Нажмите <span className="kbd">?</span> в любой момент, чтобы открыть это окно.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-5 md:grid-cols-2">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </h3>
              <ul className="space-y-1.5">
                {group.items.map((it) => (
                  <li key={it.desc} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-foreground">{it.desc}</span>
                    <span className="flex items-center gap-1">
                      {it.keys.map((k) => (
                        <span key={k} className="kbd">{k}</span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
