'use client';

import * as React from 'react';
import confetti from 'canvas-confetti';

type Preset = 'celebrate' | 'fireworks' | 'side-cannons' | 'streak' | 'small';

export function useConfetti() {
  const burst = React.useCallback((preset: Preset = 'celebrate') => {
    if (typeof window === 'undefined') return;
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
    const colors = accent
      ? [`hsl(${accent})`, '#10b981', '#fbbf24', '#3b82f6', '#ef4444']
      : ['#3b82f6', '#10b981', '#fbbf24', '#ef4444'];

    switch (preset) {
      case 'celebrate':
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
          colors,
          ticks: 200,
          gravity: 1.1,
        });
        break;
      case 'fireworks': {
        const end = Date.now() + 1000;
        const frame = () => {
          confetti({ particleCount: 8, angle: 60, spread: 55, origin: { x: 0 }, colors });
          confetti({ particleCount: 8, angle: 120, spread: 55, origin: { x: 1 }, colors });
          if (Date.now() < end) requestAnimationFrame(frame);
        };
        frame();
        break;
      }
      case 'side-cannons':
        confetti({ particleCount: 50, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors });
        confetti({ particleCount: 50, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors });
        break;
      case 'streak':
        confetti({
          particleCount: 150,
          spread: 120,
          origin: { y: 0.5 },
          colors,
          shapes: ['star', 'circle'],
          scalar: 1.2,
        });
        break;
      case 'small':
        confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 }, colors });
        break;
    }
  }, []);

  return { burst };
}
