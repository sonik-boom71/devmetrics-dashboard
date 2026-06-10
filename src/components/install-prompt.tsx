'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Smartphone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const STORAGE_KEY = 'devmetrics:install-dismissed';

export function InstallPrompt() {
  const [event, setEvent] = React.useState<BIPEvent | null>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const dismissed = typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY) === '1';
    if (dismissed) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setEvent(e as BIPEvent);
      setVisible(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    // Уже установлено?
    const installedHandler = () => {
      setVisible(false);
      try {
        localStorage.setItem(STORAGE_KEY, '1');
      } catch {}
    };
    window.addEventListener('appinstalled', installedHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  const install = async () => {
    if (!event) return;
    await event.prompt();
    const choice = await event.userChoice;
    if (choice.outcome === 'accepted') {
      setVisible(false);
    }
  };

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {}
  };

  return (
    <AnimatePresence>
      {visible && event ? (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="fixed bottom-4 right-4 z-50 max-w-sm overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        >
          <div className="relative bg-gradient-to-br from-primary/15 via-info/10 to-success/10 p-4">
            <button
              onClick={dismiss}
              className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label="Закрыть"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-info text-white shadow-md">
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold">Установить DevMetrics</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Полноэкранный режим, иконка в Dock/Start, оффлайн-доступ.
                </p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={install} className="flex-1">
                <Download className="h-3 w-3" /> Установить
              </Button>
              <Button size="sm" variant="ghost" onClick={dismiss}>
                Позже
              </Button>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
