'use client';

import * as React from 'react';
import { Check, Copy, Palette, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToolCard, ToolShell } from '@/features/tools/tool-shell';
import { cn, clamp } from '@/lib/utils';

// ===== цветовые конвертации =====
function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.replace('#', '').match(/^([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1]!;
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
}
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)); break;
      case g: h = ((b - r) / d + 2); break;
      case b: h = ((r - g) / d + 4); break;
    }
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) return [l * 255, l * 255, l * 255];
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hue2rgb(p, q, h + 1 / 3) * 255, hue2rgb(p, q, h) * 255, hue2rgb(p, q, h - 1 / 3) * 255];
}

// WCAG contrast
function relativeLuminance([r, g, b]: [number, number, number]) {
  const a = [r, g, b].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * a[0]! + 0.7152 * a[1]! + 0.0722 * a[2]!;
}
function contrastRatio(rgb1: [number, number, number], rgb2: [number, number, number]) {
  const L1 = relativeLuminance(rgb1);
  const L2 = relativeLuminance(rgb2);
  const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1];
  return (hi + 0.05) / (lo + 0.05);
}

function buildPalette(baseHex: string): { name: string; hex: string }[] {
  const rgb = hexToRgb(baseHex);
  if (!rgb) return [];
  const [h, s] = rgbToHsl(...rgb);
  const stops = [95, 90, 80, 70, 60, 50, 40, 30, 20, 10];
  return stops.map((l) => {
    const [r, g, b] = hslToRgb(h, s, l);
    return { name: String(100 - l), hex: rgbToHex(r, g, b) };
  });
}

export default function ColorToolPage() {
  const [base, setBase] = React.useState('#3b82f6');
  const palette = React.useMemo(() => buildPalette(base), [base]);

  return (
    <ToolShell
      title="Color palette + Contrast"
      icon={<Palette className="h-6 w-6 text-primary" />}
      description="Генерация палитры от базового цвета и WCAG-проверка контраста."
    >
      <Tabs defaultValue="palette">
        <TabsList>
          <TabsTrigger value="palette">Palette</TabsTrigger>
          <TabsTrigger value="contrast">Contrast</TabsTrigger>
        </TabsList>
        <TabsContent value="palette">
          <ToolCard>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <Label htmlFor="base">Базовый цвет</Label>
                <div className="flex gap-2">
                  <input
                    id="base"
                    type="color"
                    value={base}
                    onChange={(e) => setBase(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded-md border border-input bg-background"
                  />
                  <Input value={base} onChange={(e) => setBase(e.target.value)} className="w-32 font-mono" />
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                <Sparkles className="mr-1 inline h-3 w-3" /> 10 оттенков на основе HSL.
              </div>
            </div>

            <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {palette.map((c) => (
                <Swatch key={c.name} {...c} />
              ))}
            </div>
          </ToolCard>
        </TabsContent>

        <TabsContent value="contrast">
          <ContrastChecker base={base} />
        </TabsContent>
      </Tabs>
    </ToolShell>
  );
}

function Swatch({ name, hex }: { name: string; hex: string }) {
  const [copied, setCopied] = React.useState(false);
  const rgb = hexToRgb(hex) ?? [0, 0, 0];
  const lum = relativeLuminance(rgb as [number, number, number]);
  const textColor = lum > 0.5 ? 'text-black' : 'text-white';

  return (
    <button
      className={cn(
        'group relative flex h-20 flex-col items-center justify-center rounded-lg border border-border/40 text-xs font-mono transition-transform hover:scale-105',
        textColor,
      )}
      style={{ background: hex }}
      onClick={async () => {
        await navigator.clipboard.writeText(hex);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
    >
      <span className="opacity-80">{name}</span>
      <span className="font-bold">{hex}</span>
      <span className="absolute right-1 top-1 opacity-0 transition-opacity group-hover:opacity-100">
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      </span>
    </button>
  );
}

function ContrastChecker({ base }: { base: string }) {
  const [fg, setFg] = React.useState(base);
  const [bg, setBg] = React.useState('#ffffff');

  React.useEffect(() => setFg(base), [base]);

  const fgRgb = hexToRgb(fg) ?? [0, 0, 0];
  const bgRgb = hexToRgb(bg) ?? [255, 255, 255];
  const ratio = contrastRatio(fgRgb as [number, number, number], bgRgb as [number, number, number]);
  const passAaNormal = ratio >= 4.5;
  const passAaLarge = ratio >= 3;
  const passAaa = ratio >= 7;

  return (
    <ToolCard>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div>
            <Label>Текст</Label>
            <div className="flex gap-2">
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-12 rounded-md border border-input" />
              <Input value={fg} onChange={(e) => setFg(e.target.value)} className="font-mono" />
            </div>
          </div>
          <div>
            <Label>Фон</Label>
            <div className="flex gap-2">
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-12 rounded-md border border-input" />
              <Input value={bg} onChange={(e) => setBg(e.target.value)} className="font-mono" />
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => { const t = fg; setFg(bg); setBg(t); }}>
            ⇅ Поменять местами
          </Button>
        </div>

        <div>
          <div
            className="rounded-lg p-6 text-center transition-colors"
            style={{ background: bg, color: fg }}
          >
            <div className="text-2xl font-bold">Большой текст 24px+</div>
            <div className="mt-2 text-sm">Обычный текст 14px — проверка читаемости.</div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-md border border-border p-2">
              <div className="text-xs text-muted-foreground">Contrast ratio</div>
              <div className="text-2xl font-bold tabular-nums">{ratio.toFixed(2)}:1</div>
            </div>
            <div className="space-y-1 text-xs">
              <Row label="AA · обычный (4.5)" pass={passAaNormal} />
              <Row label="AA · крупный (3.0)" pass={passAaLarge} />
              <Row label="AAA (7.0)" pass={passAaa} />
            </div>
          </div>
        </div>
      </div>
    </ToolCard>
  );
}

function Row({ label, pass }: { label: string; pass: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border/60 px-2 py-1">
      <span>{label}</span>
      <Badge variant={pass ? 'success' : 'destructive'}>{pass ? 'pass' : 'fail'}</Badge>
    </div>
  );
}
