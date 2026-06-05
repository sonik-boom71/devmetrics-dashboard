import { describe, expect, it } from 'vitest';
import {
  PomodoroSchema,
  RssFeedSchema,
  SavedArticleSchema,
  SettingsSchema,
  TodoCreateSchema,
  TodoUpdateSchema,
} from '@/lib/validation';

describe('TodoCreateSchema', () => {
  it('требует заголовок', () => {
    expect(TodoCreateSchema.safeParse({}).success).toBe(false);
    const r = TodoCreateSchema.safeParse({ title: 'Hi' });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.priority).toBe('P2');
      expect(r.data.status).toBe('todo');
      expect(r.data.tags).toBe('');
    }
  });

  it('валидирует приоритет', () => {
    expect(TodoCreateSchema.safeParse({ title: 'x', priority: 'X9' }).success).toBe(false);
  });
});

describe('TodoUpdateSchema', () => {
  it('требует id', () => {
    expect(TodoUpdateSchema.safeParse({ title: 'x' }).success).toBe(false);
    expect(TodoUpdateSchema.safeParse({ id: '1', title: 'x' }).success).toBe(true);
  });
});

describe('PomodoroSchema', () => {
  it('минимально валидный', () => {
    const r = PomodoroSchema.safeParse({ kind: 'work', duration: 0, planned: 60 });
    expect(r.success).toBe(true);
  });
  it('планируемая длительность > 0', () => {
    expect(PomodoroSchema.safeParse({ kind: 'work', duration: 0, planned: 0 }).success).toBe(false);
  });
});

describe('RssFeedSchema', () => {
  it('требует URL', () => {
    expect(RssFeedSchema.safeParse({ url: 'not-url', title: 'x' }).success).toBe(false);
    expect(RssFeedSchema.safeParse({ url: 'https://example.com/rss', title: 'x' }).success).toBe(true);
  });
});

describe('SavedArticleSchema', () => {
  it('требует URL и title', () => {
    expect(SavedArticleSchema.safeParse({ url: 'https://x', title: '' }).success).toBe(false);
  });
});

describe('SettingsSchema', () => {
  it('пустой объект валиден', () => {
    expect(SettingsSchema.safeParse({}).success).toBe(true);
  });
  it('зажимает диапазоны', () => {
    expect(SettingsSchema.safeParse({ pomodoroWork: 999 }).success).toBe(false);
  });
});
