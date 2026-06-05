'use client';

import { signIn } from 'next-auth/react';
import { Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md py-10">
      <Card>
        <CardHeader>
          <CardTitle>Войти в DevMetrics</CardTitle>
          <CardDescription>
            Авторизация через GitHub нужна для real-time данных по PRs/Issues и бэкапа в Gist.
            Без авторизации работает демо-режим.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => signIn('github', { callbackUrl: '/' })} className="w-full">
            <Github className="h-4 w-4" /> Войти через GitHub
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
