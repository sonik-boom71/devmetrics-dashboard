'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: Array<{ 0: { transcript: string }; isFinal: boolean; length: number }>;
}

interface VoiceCommandsState {
  supported: boolean;
  listening: boolean;
  toggle: () => void;
  lastTranscript: string;
}

const VOICE_COMMANDS: Array<{ patterns: RegExp[]; handler: (router: ReturnType<typeof useRouter>) => void; label: string }> = [
  { patterns: [/дашборд/, /домой/, /главн/], handler: (r) => r.push('/'), label: 'Дашборд' },
  { patterns: [/гитхаб/, /github/], handler: (r) => r.push('/github'), label: 'GitHub' },
  { patterns: [/задач/, /todo/], handler: (r) => r.push('/todos'), label: 'Задачи' },
  { patterns: [/помодор/, /pomodoro/, /таймер/], handler: (r) => r.push('/pomodoro'), label: 'Pomodoro' },
  { patterns: [/чтени/, /статьи/, /reading/], handler: (r) => r.push('/reading'), label: 'Чтение' },
  { patterns: [/аналитик/, /графики/], handler: (r) => r.push('/analytics'), label: 'Аналитика' },
  { patterns: [/настройк/, /settings/], handler: (r) => r.push('/settings'), label: 'Настройки' },
];

export function useVoiceCommands(): VoiceCommandsState {
  const router = useRouter();
  const [listening, setListening] = React.useState(false);
  const [lastTranscript, setLastTranscript] = React.useState('');
  const recognitionRef = React.useRef<unknown>(null);

  const supported = React.useMemo(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition,
    );
  }, []);

  const stop = React.useCallback(() => {
    const rec = recognitionRef.current as { stop?: () => void } | null;
    rec?.stop?.();
    setListening(false);
  }, []);

  const start = React.useCallback(() => {
    if (!supported) return;
    const Ctor =
      (window as unknown as { SpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new (Ctor as new () => {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onresult: (e: SpeechRecognitionEventLike) => void;
      onend: () => void;
      onerror: (e: { error: string }) => void;
      start: () => void;
      stop: () => void;
    })();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'ru-RU';
    rec.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      if (!last) return;
      const transcript = last[0]?.transcript?.trim().toLowerCase() ?? '';
      setLastTranscript(transcript);
      if (!last.isFinal) return;
      const matched = VOICE_COMMANDS.find((c) => c.patterns.some((p) => p.test(transcript)));
      if (matched) {
        matched.handler(router);
        toast.success(`🎤 ${matched.label}`);
      }
    };
    rec.onerror = (e) => {
      console.warn('voice error', e.error);
      setListening(false);
    };
    rec.onend = () => setListening(false);
    rec.start();
    recognitionRef.current = rec;
    setListening(true);
  }, [supported, router]);

  const toggle = React.useCallback(() => {
    if (listening) stop();
    else start();
  }, [listening, start, stop]);

  React.useEffect(() => () => stop(), [stop]);

  return { supported, listening, toggle, lastTranscript };
}
