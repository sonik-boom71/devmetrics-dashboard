import { z } from 'zod';

export const PrioritySchema = z.enum(['P0', 'P1', 'P2', 'P3']);
export const TodoStatusSchema = z.enum(['todo', 'in_progress', 'done', 'blocked']);

export const TodoCreateSchema = z.object({
  title: z.string().min(1, 'Заголовок обязателен').max(200),
  description: z.string().max(2000).optional().nullable(),
  priority: PrioritySchema.default('P2'),
  status: TodoStatusSchema.default('todo'),
  tags: z.string().max(200).default(''),
  dueAt: z.string().datetime().optional().nullable(),
});

export const TodoUpdateSchema = TodoCreateSchema.partial().extend({
  id: z.string().min(1),
  position: z.number().int().optional(),
});

export const PomodoroSchema = z.object({
  todoId: z.string().optional().nullable(),
  kind: z.enum(['work', 'short', 'long']),
  duration: z.number().int().nonnegative(),
  planned: z.number().int().positive(),
  tech: z.string().max(200).optional().nullable(),
});

export const SavedArticleSchema = z.object({
  url: z.string().url(),
  title: z.string().min(1).max(300),
  source: z.string().max(120).optional().nullable(),
  excerpt: z.string().max(1000).optional().nullable(),
  tags: z.string().max(200).default(''),
});

export const RssFeedSchema = z.object({
  url: z.string().url(),
  title: z.string().min(1).max(200),
});

export const SettingsSchema = z.object({
  theme: z.enum(['dark', 'light', 'amber', 'green']).optional(),
  pomodoroWork: z.number().int().min(1).max(180).optional(),
  pomodoroShort: z.number().int().min(1).max(60).optional(),
  pomodoroLong: z.number().int().min(1).max(120).optional(),
  hourlyRate: z.number().nonnegative().max(100000).optional(),
  currency: z.string().min(3).max(6).optional(),
  weatherCity: z.string().max(120).optional().nullable(),
  voiceEnabled: z.boolean().optional(),
});
