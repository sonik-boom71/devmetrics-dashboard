import Link from 'next/link';
import { CloudOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = { title: 'Оффлайн' };

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <CloudOff className="mb-4 h-12 w-12 text-muted-foreground" />
      <h1 className="text-2xl font-bold">Вы оффлайн</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Часть данных доступна из кэша. Откройте Задачи или Pomodoro — они работают локально.
      </p>
      <div className="mt-4 flex gap-2">
        <Link href="/todos">
          <Button>Задачи</Button>
        </Link>
        <Link href="/pomodoro">
          <Button variant="outline">Pomodoro</Button>
        </Link>
      </div>
    </div>
  );
}
