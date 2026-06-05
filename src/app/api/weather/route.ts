import { NextResponse } from 'next/server';
import { ENV } from '@/lib/api-config';
import type { WeatherSnapshot } from '@/types';

export const revalidate = 1800;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get('city') ?? ENV.weather.city;
  if (!ENV.weather.apiKey) {
    const snapshot: WeatherSnapshot = {
      city,
      tempC: 18,
      description: 'Демо-погода — задайте OPENWEATHER_API_KEY',
      icon: '02d',
      updatedAt: new Date().toISOString(),
    };
    return NextResponse.json({ demo: true, snapshot });
  }
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&lang=ru&appid=${ENV.weather.apiKey}`;
  const res = await fetch(url, { next: { revalidate: 1800 } });
  if (!res.ok) {
    return NextResponse.json({ error: 'weather fetch failed' }, { status: 502 });
  }
  const data = (await res.json()) as {
    name: string;
    main: { temp: number };
    weather: Array<{ description: string; icon: string }>;
  };
  const snapshot: WeatherSnapshot = {
    city: data.name,
    tempC: Math.round(data.main.temp),
    description: data.weather[0]?.description ?? '',
    icon: data.weather[0]?.icon ?? '01d',
    updatedAt: new Date().toISOString(),
  };
  return NextResponse.json({ demo: false, snapshot });
}
