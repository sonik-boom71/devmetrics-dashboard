import { describe, expect, it, vi } from 'vitest';
import {
  clamp,
  csvJoinTags,
  csvParseTags,
  formatDuration,
  formatMinutes,
  formatNumber,
  pluralize,
  relativeTime,
  safeJson,
} from '@/lib/utils';

describe('formatDuration', () => {
  it('форматирует секунды', () => {
    expect(formatDuration(45)).toBe('45с');
    expect(formatDuration(60)).toBe('1м');
    expect(formatDuration(90)).toBe('1м 30с');
    expect(formatDuration(3600)).toBe('1ч');
    expect(formatDuration(3725)).toBe('1ч 2м');
  });
});

describe('formatMinutes', () => {
  it('форматирует минуты', () => {
    expect(formatMinutes(30)).toBe('30 мин');
    expect(formatMinutes(60)).toBe('1ч');
    expect(formatMinutes(125)).toBe('2ч 5м');
  });
});

describe('formatNumber', () => {
  it('форматирует число по локали', () => {
    expect(formatNumber(1234567)).toMatch(/1[   ]?234[   ]?567/);
  });
});

describe('pluralize', () => {
  it('русское склонение', () => {
    const forms: [string, string, string] = ['задача', 'задачи', 'задач'];
    expect(pluralize(1, forms)).toBe('задача');
    expect(pluralize(2, forms)).toBe('задачи');
    expect(pluralize(5, forms)).toBe('задач');
    expect(pluralize(11, forms)).toBe('задач');
    expect(pluralize(21, forms)).toBe('задача');
  });
});

describe('csv tags', () => {
  it('парсит и склеивает', () => {
    expect(csvParseTags('a, b,  c, ,')).toEqual(['a', 'b', 'c']);
    expect(csvJoinTags(['a', '', ' b '])).toBe('a,b');
  });
});

describe('clamp', () => {
  it('зажимает в диапазон', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
  });
});

describe('safeJson', () => {
  it('возвращает fallback при ошибке', () => {
    expect(safeJson('not-json', { ok: true })).toEqual({ ok: true });
    expect(safeJson('{"x":1}', { x: 0 })).toEqual({ x: 1 });
    expect(safeJson({ x: 2 }, { x: 0 })).toEqual({ x: 2 });
  });
});

describe('relativeTime', () => {
  it('возвращает строку', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-05T12:00:00Z'));
    expect(typeof relativeTime('2026-06-05T11:55:00Z')).toBe('string');
    vi.useRealTimers();
  });
});
