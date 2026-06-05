import { NextResponse } from 'next/server';
import { ENV } from '@/lib/api-config';
import type { CurrencyRate } from '@/types';

export const revalidate = 3600;

export async function GET() {
  const base = ENV.exchange.base;
  try {
    const res = await fetch(`https://api.exchangerate.host/latest?base=${base}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error('rates fetch failed');
    const data = (await res.json()) as { rates: Record<string, number>; date: string };
    const out: CurrencyRate[] = ENV.exchange.targets.map((code) => ({
      code,
      rate: data.rates[code] ?? 0,
      base,
      updatedAt: data.date,
    }));
    return NextResponse.json({ demo: false, rates: out });
  } catch {
    const demoMap: Record<string, number> = { RUB: 92.5, EUR: 0.92, KZT: 470, GBP: 0.79 };
    const out: CurrencyRate[] = ENV.exchange.targets.map((code) => ({
      code,
      rate: demoMap[code] ?? 1,
      base,
      updatedAt: new Date().toISOString().slice(0, 10),
    }));
    return NextResponse.json({ demo: true, rates: out });
  }
}
