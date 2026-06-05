'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { BarChart3 } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { AnalyticsView } from '@/features/analytics/analytics-view';

function AnalyticsContent() {
  const params = useSearchParams();
  return <AnalyticsView exportFormat={params.get('export')} />;
}

export default function AnalyticsPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Аналитика"
        icon={<BarChart3 className="h-6 w-6 text-primary" />}
        description="Продуктивность, технологии, фриланс-калькулятор и экспорт."
      />
      <Suspense fallback={<div className="text-sm text-muted-foreground">Загрузка…</div>}>
        <AnalyticsContent />
      </Suspense>
    </div>
  );
}
