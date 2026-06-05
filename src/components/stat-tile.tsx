import * as React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  delta?: string;
  hint?: string;
  trend?: 'up' | 'down' | 'flat';
  icon?: React.ReactNode;
  className?: string;
  accent?: 'primary' | 'success' | 'warning' | 'info' | 'destructive';
}

const accentMap: Record<NonNullable<StatTileProps['accent']>, string> = {
  primary: 'from-primary/20 to-primary/0',
  success: 'from-success/20 to-success/0',
  warning: 'from-warning/20 to-warning/0',
  info: 'from-info/20 to-info/0',
  destructive: 'from-destructive/20 to-destructive/0',
};

export function StatTile({ label, value, delta, hint, trend, icon, className, accent = 'primary' }: StatTileProps) {
  return (
    <Card className={cn('relative overflow-hidden', className)}>
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 opacity-60',
          'bg-gradient-to-br',
          accentMap[accent],
        )}
      />
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="space-y-1.5">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="text-2xl font-bold leading-none tracking-tight tabular-nums">{value}</div>
          {delta ? (
            <div
              className={cn(
                'flex items-center gap-1 text-xs font-medium',
                trend === 'up' && 'text-success',
                trend === 'down' && 'text-destructive',
                trend === 'flat' && 'text-muted-foreground',
              )}
            >
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {delta}
            </div>
          ) : null}
          {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
        </div>
        {icon ? <div className="text-muted-foreground">{icon}</div> : null}
      </CardContent>
    </Card>
  );
}
