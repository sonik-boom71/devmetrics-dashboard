'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useConfetti } from './use-confetti';

interface AnalyticsResp {
  focusSeries: { date: string; minutes: number }[];
}

const STORAGE_KEY = 'devmetrics:last-streak';

export interface StreakData {
  current: number;
  longest: number;
  daysActive: number;
  total: number;
}

function computeStreak(series: { date: string; minutes: number }[]): StreakData {
  const sorted = [...series].sort((a, b) => a.date.localeCompare(b.date));
  let current = 0;
  let longest = 0;
  let run = 0;
  let daysActive = 0;
  let total = 0;
  for (const d of sorted) {
    total += d.minutes;
    if (d.minutes > 0) {
      run++;
      daysActive++;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }
  // Текущий стрик: с конца идём назад, пока есть активность
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i]!.minutes > 0) current++;
    else break;
  }
  return { current, longest, daysActive, total };
}

export function useStreak() {
  const { data } = useQuery<AnalyticsResp>({
    queryKey: ['analytics', 30],
    queryFn: async () => {
      const r = await fetch('/api/analytics?days=30');
      return r.json();
    },
  });
  const { burst } = useConfetti();

  const streak = React.useMemo(() => computeStreak(data?.focusSeries ?? []), [data]);

  // При росте стрика — конфетти
  React.useEffect(() => {
    if (typeof window === 'undefined' || streak.current === 0) return;
    try {
      const prev = Number(localStorage.getItem(STORAGE_KEY) ?? '0');
      if (streak.current > prev) {
        localStorage.setItem(STORAGE_KEY, String(streak.current));
        if (prev > 0 && streak.current % 7 === 0) {
          // На каждой 7-дневной отметке — большие фейерверки
          burst('streak');
        } else if (prev > 0) {
          burst('small');
        } else {
          localStorage.setItem(STORAGE_KEY, String(streak.current));
        }
      }
    } catch {}
  }, [streak.current, burst]);

  return streak;
}
