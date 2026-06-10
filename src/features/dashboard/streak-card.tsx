'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Flame, Target, Trophy } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useStreak } from '@/hooks/use-streak';
import { formatMinutes, pluralize } from '@/lib/utils';

export function StreakCard() {
  const streak = useStreak();
  const flameSize = Math.min(1 + streak.current / 30, 2);

  return (
    <Card className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-warning/20 via-destructive/10 to-transparent opacity-80"
      />
      <CardContent className="flex items-center gap-5 p-5">
        <motion.div
          animate={{ scale: [1, 1.06, 1], rotate: [0, -3, 3, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-gradient-to-br from-warning to-destructive shadow-lg"
          style={{ transform: `scale(${flameSize})` }}
        >
          <Flame className="h-10 w-10 text-white" strokeWidth={2.5} />
        </motion.div>

        <div className="flex-1">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Серия активных дней
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <motion.span
              key={streak.current}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className="text-5xl font-extrabold tabular-nums"
            >
              {streak.current}
            </motion.span>
            <span className="text-sm text-muted-foreground">
              {pluralize(streak.current, ['день', 'дня', 'дней'])} подряд
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Trophy className="h-3 w-3 text-warning" /> рекорд: <b className="text-foreground">{streak.longest}</b>
            </span>
            <span className="inline-flex items-center gap-1">
              <Target className="h-3 w-3 text-info" /> активных дней: <b className="text-foreground">{streak.daysActive}/30</b>
            </span>
            <span>всего фокуса: <b className="text-foreground">{formatMinutes(streak.total)}</b></span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
