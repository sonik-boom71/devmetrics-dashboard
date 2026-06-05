'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ListTodo } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { TodoBoard } from '@/features/todos/todo-board';

function TodosContent() {
  const params = useSearchParams();
  const newOpen = params.get('new') === '1';
  return <TodoBoard initialNewOpen={newOpen} />;
}

export default function TodosPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Задачи"
        icon={<ListTodo className="h-6 w-6 text-primary" />}
        description="Канбан с приоритетами, тегами и тайм-трекингом."
      />
      <Suspense fallback={<div className="text-sm text-muted-foreground">Загрузка…</div>}>
        <TodosContent />
      </Suspense>
    </div>
  );
}
