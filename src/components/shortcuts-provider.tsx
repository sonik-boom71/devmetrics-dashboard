'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

// vi-подобные шорткаты: g d → дашборд, g h → github, и т.п.
// : открывает ex-режим (:wq сохранить и закрыть, :w сохранить, :q закрыть палитру/диалог)
// / фокус на поиск (command palette с режимом поиска)
const NAV_MAP: Record<string, string> = {
  'g d': '/',
  'g h': '/github',
  'g c': '/coding',
  'g t': '/todos',
  'g p': '/pomodoro',
  'g r': '/reading',
  'g a': '/analytics',
  'g s': '/settings',
  'g u': '/tools',
};

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function ShortcutsProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const bufferRef = React.useRef<string>('');
  const timerRef = React.useRef<number | null>(null);
  const [exMode, setExMode] = React.useState<string | null>(null);

  const reset = React.useCallback(() => {
    bufferRef.current = '';
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleEx = React.useCallback(
    (command: string) => {
      const cmd = command.trim();
      switch (cmd) {
        case 'w':
          window.dispatchEvent(new CustomEvent('devmetrics:save'));
          toast.success('Сохранено');
          break;
        case 'q':
          window.dispatchEvent(new CustomEvent('devmetrics:close'));
          break;
        case 'wq':
          window.dispatchEvent(new CustomEvent('devmetrics:save'));
          window.dispatchEvent(new CustomEvent('devmetrics:close'));
          toast.success('Сохранено и закрыто');
          break;
        case 'help':
        case 'h':
          toast.info('Хоткеи: ⌘K палитра · g d/h/t/p/r/a/s навигация · / поиск · :w сохранить · :q закрыть');
          break;
        default:
          if (cmd.startsWith('open ')) {
            const target = cmd.slice(5);
            const path = Object.entries(NAV_MAP).find(([, p]) => p.includes(target))?.[1];
            if (path) router.push(path);
            else toast.error(`Не нашёл маршрут "${target}"`);
          } else {
            toast.error(`Неизвестная :команда "${cmd}"`);
          }
      }
    },
    [router],
  );

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const typing = isTypingTarget(e.target);

      // ex-режим — печатает в инпут наверху
      if (exMode !== null) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleEx(exMode);
          setExMode(null);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          setExMode(null);
        } else if (e.key === 'Backspace') {
          setExMode((v) => (v ?? '').slice(0, -1));
        } else if (e.key.length === 1) {
          setExMode((v) => (v ?? '') + e.key);
        }
        return;
      }

      if (typing) return;

      // : — вход в ex-mode
      if (e.key === ':' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setExMode('');
        return;
      }

      // / — открывает командную палитру (как поиск)
      if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('devmetrics:open-palette'));
        return;
      }

      // буфер для составных шорткатов: g h, g d, ...
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (!/^[a-z]$/.test(key)) {
        reset();
        return;
      }
      bufferRef.current = (bufferRef.current + ' ' + key).trim();
      const match = Object.keys(NAV_MAP).find((k) => k === bufferRef.current);
      if (match) {
        e.preventDefault();
        router.push(NAV_MAP[match]);
        reset();
        return;
      }
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => reset(), 800);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [exMode, handleEx, reset, router]);

  // Слушаем событие /, чтобы открыть палитру
  React.useEffect(() => {
    const handler = () => {
      const ev = new KeyboardEvent('keydown', { key: 'k', metaKey: true });
      window.dispatchEvent(ev);
    };
    window.addEventListener('devmetrics:open-palette', handler);
    return () => window.removeEventListener('devmetrics:open-palette', handler);
  }, []);

  return (
    <>
      {children}
      {exMode !== null ? (
        <div className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-1.5 font-mono text-xs shadow-xl">
          <span className="text-primary">:</span>
          {exMode}
          <span className="ml-0.5 inline-block h-3 w-1 animate-pulse bg-primary align-middle" />
        </div>
      ) : null}
    </>
  );
}
