'use client';

import { Suspense } from 'react';
import { Timer } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { PomodoroTimer, WeeklyReviewCard } from '@/features/pomodoro/pomodoro-timer';

function PomodoroContent() {
  const params = useSearchParams();
  const autoStart = params.get('start') === '1';
  return (
    <>
      <PomodoroTimer autoStart={autoStart} />
      <WeeklyReviewCard />
    </>
  );
}

export default function PomodoroPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Pomodoro"
        icon={<Timer className="h-6 w-6 text-primary" />}
        description="Фокус-сессии с привязкой к задаче. История и weekly review."
      />
      <Suspense fallback={<div className="text-sm text-muted-foreground">Загрузка…</div>}>
        <PomodoroContent />
      </Suspense>
    </div>
  );
}
