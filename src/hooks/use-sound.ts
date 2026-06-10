'use client';

import * as React from 'react';

// Web Audio API — генерация звуков без внешних файлов.
// Tone | Chord | Click — короткие envelopes.

type SoundName = 'success' | 'error' | 'click' | 'pop' | 'ding' | 'pomodoro-end';

const STORAGE_KEY = 'devmetrics:sound-enabled';

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  return new Ctor();
}

function tone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  startAt = 0,
  gain = 0.18,
) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ctx.currentTime + startAt;
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(env);
  env.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function useSound() {
  const [enabled, setEnabled] = React.useState<boolean>(true);

  React.useEffect(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v !== null) setEnabled(v === '1');
    } catch {}
  }, []);

  const persist = React.useCallback((v: boolean) => {
    setEnabled(v);
    try {
      localStorage.setItem(STORAGE_KEY, v ? '1' : '0');
    } catch {}
  }, []);

  const play = React.useCallback(
    (name: SoundName) => {
      if (!enabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      switch (name) {
        case 'success': {
          tone(ctx, 523.25, 0.12, 'sine', 0);
          tone(ctx, 659.25, 0.12, 'sine', 0.1);
          tone(ctx, 783.99, 0.2, 'sine', 0.2);
          break;
        }
        case 'error':
          tone(ctx, 220, 0.18, 'square', 0, 0.12);
          tone(ctx, 196, 0.22, 'square', 0.12, 0.12);
          break;
        case 'click':
          tone(ctx, 880, 0.05, 'square', 0, 0.08);
          break;
        case 'pop':
          tone(ctx, 660, 0.08, 'triangle', 0, 0.14);
          break;
        case 'ding':
          tone(ctx, 1320, 0.18, 'sine', 0, 0.16);
          break;
        case 'pomodoro-end':
          tone(ctx, 880, 0.15, 'sine', 0);
          tone(ctx, 1108.73, 0.15, 'sine', 0.15);
          tone(ctx, 1318.51, 0.4, 'sine', 0.3);
          break;
      }
      // Закрываем контекст через секунду чтобы не держать ресурсы
      setTimeout(() => ctx.close().catch(() => {}), 1000);
    },
    [enabled],
  );

  return { play, enabled, setEnabled: persist };
}
