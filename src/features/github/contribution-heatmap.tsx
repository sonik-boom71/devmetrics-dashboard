'use client';

import * as React from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { ContributionDay } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  days: ContributionDay[];
}

const LEVEL_COLORS = [
  'bg-contrib-0',
  'bg-contrib-1',
  'bg-contrib-2',
  'bg-contrib-3',
  'bg-contrib-4',
];

const MONTH_LABELS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const WEEKDAY_LABELS = ['Пн', 'Ср', 'Пт'];

export function ContributionHeatmap({ days }: Props) {
  // Группируем в столбцы (недели). Понедельник = 0.
  const weeks = React.useMemo(() => {
    const cols: ContributionDay[][] = [];
    let current: ContributionDay[] = [];
    let lastWeekday = -1;
    for (const d of days) {
      const wd = (new Date(d.date).getDay() + 6) % 7;
      if (wd <= lastWeekday) {
        cols.push(current);
        current = [];
      }
      current.push(d);
      lastWeekday = wd;
    }
    if (current.length) cols.push(current);
    return cols;
  }, [days]);

  const total = days.reduce((a, b) => a + b.count, 0);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>Контрибуции за год · всего {total}</span>
        <div className="flex items-center gap-1">
          <span>меньше</span>
          {LEVEL_COLORS.map((c, i) => (
            <span key={i} className={cn('h-2.5 w-2.5 rounded-sm', c)} />
          ))}
          <span>больше</span>
        </div>
      </div>
      <div className="flex gap-1.5 overflow-x-auto scrollbar-thin">
        <div className="flex flex-col gap-[3px] pr-1 pt-3 text-[10px] text-muted-foreground">
          {WEEKDAY_LABELS.map((w, i) => (
            <span key={w} className="h-[11px] leading-[11px]" style={{ marginTop: i === 0 ? 0 : 9 }}>
              {w}
            </span>
          ))}
        </div>
        <div className="flex gap-[3px]">
          {weeks.map((week, wi) => {
            const firstDate = week[0]?.date ?? '';
            const month = firstDate ? new Date(firstDate).getMonth() : 0;
            const prev = wi > 0 ? new Date(weeks[wi - 1]![0]!.date).getMonth() : -1;
            const showLabel = month !== prev;
            return (
              <div key={wi} className="flex flex-col gap-[3px]">
                <span className="h-[10px] text-[10px] text-muted-foreground">
                  {showLabel ? MONTH_LABELS[month] : ''}
                </span>
                {week.map((d) => (
                  <Tooltip key={d.date}>
                    <TooltipTrigger asChild>
                      <span
                        className={cn(
                          'h-[11px] w-[11px] rounded-sm transition-transform hover:scale-150',
                          LEVEL_COLORS[d.level],
                        )}
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="font-medium">{d.count} событий</div>
                      <div className="text-muted-foreground">{d.date}</div>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
