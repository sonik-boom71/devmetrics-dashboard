'use client';

import * as React from 'react';
import { Cloud, Github, Palette, Settings as SettingsIcon, UploadCloud, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useTheme } from '@/components/theme-provider';
import type { Theme } from '@/types';

const THEMES: { value: Theme; label: string; swatch: string }[] = [
  { value: 'dark', label: 'Dark', swatch: 'bg-slate-900' },
  { value: 'light', label: 'Light', swatch: 'bg-white border border-border' },
  { value: 'amber', label: 'Amber', swatch: 'bg-amber-500' },
  { value: 'green', label: 'Green', swatch: 'bg-emerald-500' },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [city, setCity] = React.useState('Moscow');
  const [pomodoroWork, setPomodoroWork] = React.useState(25);
  const [voice, setVoice] = React.useState(true);
  const [busy, setBusy] = React.useState(false);

  const backup = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/gist-backup', { method: 'POST' });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.ok && data.url) {
        toast.success('Бэкап создан', { description: data.url });
        window.open(data.url, '_blank');
      } else {
        toast.error(data.error ?? 'Не удалось создать бэкап');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Настройки"
        icon={<SettingsIcon className="h-6 w-6" />}
        description="Тема, локальные предпочтения и бэкапы."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4" /> Тема
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {THEMES.map((t) => (
            <button
              key={t.value}
              onClick={() => setTheme(t.value)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${theme === t.value ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent'}`}
            >
              <span className={`h-4 w-4 rounded-full ${t.swatch}`} />
              {t.label}
              {theme === t.value ? <span className="text-xs text-primary">активна</span> : null}
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="h-4 w-4" /> Предпочтения
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Pomodoro — длительность фокуса (мин)</Label>
            <Input
              type="number"
              value={pomodoroWork}
              min={5}
              max={120}
              onChange={(e) => setPomodoroWork(Number(e.target.value) || 25)}
            />
          </div>
          <div className="space-y-2">
            <Label>Город для погоды</Label>
            <Input value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="flex items-center justify-between rounded-md border border-border p-3">
            <div>
              <div className="font-medium">Голосовые команды</div>
              <p className="text-xs text-muted-foreground">SpeechRecognition (только в Chrome/Edge)</p>
            </div>
            <Switch checked={voice} onCheckedChange={setVoice} />
          </div>
        </CardContent>
      </Card>

      <Card id="backup">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-4 w-4" /> Бэкапы и интеграции
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={backup} disabled={busy}>
              <UploadCloud className="h-4 w-4" />
              {busy ? 'Бэкапим…' : 'Бэкап в GitHub Gist'}
            </Button>
            <a href="/api/auth/signin">
              <Button variant="outline">
                <Github className="h-4 w-4" /> Войти через GitHub
              </Button>
            </a>
            <Badge variant="muted">требуется scope gist + auth</Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Бэкап создаёт приватный Gist с задачами, помодоро и сохранёнными статьями. Восстановление вручную:
            импортируйте JSON через будущий <code>/api/import</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
