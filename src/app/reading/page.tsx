'use client';

import { Suspense } from 'react';
import { BookOpen } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { ReadingView } from '@/features/reading/reading-view';

export default function ReadingPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Чтение"
        icon={<BookOpen className="h-6 w-6 text-primary" />}
        description="RSS-агрегатор + Read Later + теги и поиск."
      />
      <Suspense fallback={<div className="text-sm text-muted-foreground">Загрузка…</div>}>
        <ReadingView />
      </Suspense>
    </div>
  );
}
