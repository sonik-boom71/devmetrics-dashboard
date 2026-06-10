'use client';

import * as React from 'react';
import { toast } from 'sonner';

type Permission = 'default' | 'granted' | 'denied' | 'unsupported';

interface NotifPayload {
  title: string;
  body?: string;
  icon?: string;
  tag?: string;
  data?: Record<string, unknown>;
}

const STORAGE_KEY = 'devmetrics:notifications-enabled';

export function useNotifications() {
  const [permission, setPermission] = React.useState<Permission>('default');
  const [enabled, setEnabled] = React.useState<boolean>(true);

  React.useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return;
    }
    setPermission(Notification.permission as Permission);
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v !== null) setEnabled(v === '1');
    } catch {}
  }, []);

  const request = React.useCallback(async () => {
    if (permission === 'unsupported') {
      toast.error('Уведомления не поддерживаются этим браузером');
      return 'denied' as Permission;
    }
    const res = (await Notification.requestPermission()) as Permission;
    setPermission(res);
    if (res === 'granted') {
      toast.success('Уведомления включены');
      try {
        new Notification('DevMetrics', { body: 'Готово! Будем сообщать о важном.', icon: '/icon.svg' });
      } catch {}
    } else if (res === 'denied') {
      toast.error('Разрешение отклонено. Включите в настройках браузера.');
    }
    return res;
  }, [permission]);

  const notify = React.useCallback(
    (payload: NotifPayload) => {
      if (!enabled || permission !== 'granted') return null;
      try {
        return new Notification(payload.title, {
          body: payload.body,
          icon: payload.icon ?? '/icon.svg',
          tag: payload.tag,
          data: payload.data,
        });
      } catch (e) {
        console.warn('notify failed', e);
        return null;
      }
    },
    [enabled, permission],
  );

  const setEnabledPersist = React.useCallback((v: boolean) => {
    setEnabled(v);
    try {
      localStorage.setItem(STORAGE_KEY, v ? '1' : '0');
    } catch {}
  }, []);

  return { permission, enabled, setEnabled: setEnabledPersist, request, notify };
}
