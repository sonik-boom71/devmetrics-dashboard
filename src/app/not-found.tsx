import Link from 'next/link';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <Compass className="mb-4 h-12 w-12 text-muted-foreground" />
      <h1 className="text-2xl font-bold">404 · Сбились с курса</h1>
      <p className="mt-2 text-sm text-muted-foreground">Этой страницы здесь нет — но дашборд на месте.</p>
      <Link href="/" className="mt-4">
        <Button>На дашборд</Button>
      </Link>
    </div>
  );
}
