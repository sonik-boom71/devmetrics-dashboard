'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNotifications } from '@/hooks/use-notifications';
import type { GithubPR } from '@/types';

interface GithubSummary {
  reviewRequested: GithubPR[];
}

const LAST_KEY = 'devmetrics:last-notified-reviews';

// Фоновый компонент: каждые 2 минуты дёргает /api/github/summary,
// если появились новые review-requests, шлёт локальное уведомление.
export function NotificationsWatcher() {
  const { notify, permission, enabled } = useNotifications();
  const { data } = useQuery<GithubSummary>({
    queryKey: ['github', 'summary'],
    queryFn: async () => {
      const r = await fetch('/api/github/summary');
      return r.json();
    },
    refetchInterval: 120_000,
    enabled: permission === 'granted' && enabled,
  });

  React.useEffect(() => {
    if (!data?.reviewRequested?.length) return;
    let lastSet: string[] = [];
    try {
      lastSet = JSON.parse(localStorage.getItem(LAST_KEY) ?? '[]');
    } catch {}
    const current = data.reviewRequested.map((p) => String(p.id));
    const newOnes = data.reviewRequested.filter((p) => !lastSet.includes(String(p.id)));

    if (newOnes.length && lastSet.length > 0) {
      for (const pr of newOnes.slice(0, 3)) {
        notify({
          title: `Code review · ${pr.repo}#${pr.number}`,
          body: pr.title,
          tag: `review-${pr.id}`,
          data: { url: pr.url },
        });
      }
    }
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify(current));
    } catch {}
  }, [data, notify]);

  return null;
}
