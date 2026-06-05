import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number, locale = 'ru-RU') {
  return new Intl.NumberFormat(locale).format(n);
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}с`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return s ? `${m}м ${s}с` : `${m}м`;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return mm ? `${h}ч ${mm}м` : `${h}ч`;
}

export function formatMinutes(min: number) {
  if (min < 60) return `${min} мин`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}ч ${m}м` : `${h}ч`;
}

export function relativeTime(date: Date | string | number): string {
  const d = new Date(date);
  const diff = (Date.now() - d.getTime()) / 1000;
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat('ru', { numeric: 'auto' });
  if (abs < 60) return rtf.format(-Math.round(diff), 'second');
  if (abs < 3600) return rtf.format(-Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(-Math.round(diff / 3600), 'hour');
  if (abs < 30 * 86400) return rtf.format(-Math.round(diff / 86400), 'day');
  if (abs < 365 * 86400) return rtf.format(-Math.round(diff / (30 * 86400)), 'month');
  return rtf.format(-Math.round(diff / (365 * 86400)), 'year');
}

export function pluralize(n: number, [one, few, many]: [string, string, string]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function csvParseTags(csv: string): string[] {
  return csv.split(',').map((s) => s.trim()).filter(Boolean);
}

export function csvJoinTags(tags: string[]): string {
  return tags.map((s) => s.trim()).filter(Boolean).join(',');
}

export function safeJson<T>(value: unknown, fallback: T): T {
  try {
    return typeof value === 'string' ? (JSON.parse(value) as T) : (value as T);
  } catch {
    return fallback;
  }
}

export const PRIORITY_LABELS: Record<string, string> = {
  P0: 'Срочно',
  P1: 'Важно',
  P2: 'Обычно',
  P3: 'Низко',
};

export const STATUS_LABELS: Record<string, string> = {
  todo: 'К выполнению',
  in_progress: 'В работе',
  done: 'Готово',
  blocked: 'Заблокировано',
};
