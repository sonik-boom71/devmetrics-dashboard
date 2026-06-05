// Демо-данные на случай, когда DATABASE_URL не задан (например, на свежем деплое Vercel).
// Используются API-роутами для read-only ответов, чтобы UI был интерактивным без подключения БД.

import type { Priority, TodoStatus } from '@/types';

export const DEMO_USER_ID = 'demo-user';

export interface DemoTodo {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: TodoStatus;
  tags: string;
  position: number;
  dueAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const now = () => new Date().toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86400e3).toISOString();

export const demoTodos = (): DemoTodo[] => [
  {
    id: 'demo-1',
    title: 'Прочитать главу про React Server Components',
    description: 'Из новой документации Next.js',
    priority: 'P1',
    status: 'in_progress',
    tags: 'learning',
    position: 0,
    dueAt: null,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
  },
  {
    id: 'demo-2',
    title: 'Закрыть PR #128 — рефакторинг auth',
    description: 'Жду ревью от Алисы',
    priority: 'P0',
    status: 'todo',
    tags: 'refactor',
    position: 1,
    dueAt: daysAgo(-2),
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
  },
  {
    id: 'demo-3',
    title: 'Починить флаки-тест в e2e/login.spec',
    description: 'Падает раз в 5 запусков',
    priority: 'P0',
    status: 'blocked',
    tags: 'bug',
    position: 2,
    dueAt: null,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(1),
  },
  {
    id: 'demo-4',
    title: 'Добавить тёмную тему в Settings',
    description: 'Готово, нужно код-ревью',
    priority: 'P2',
    status: 'done',
    tags: 'feature',
    position: 3,
    dueAt: null,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(2),
  },
  {
    id: 'demo-5',
    title: 'Написать пост в блог про PWA',
    description: null,
    priority: 'P3',
    status: 'todo',
    tags: 'writing,learning',
    position: 4,
    dueAt: null,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(10),
  },
];

export interface DemoSession {
  id: string;
  kind: 'work' | 'short' | 'long';
  duration: number;
  planned: number;
  startedAt: string;
  endedAt: string;
  tech: string | null;
  todoId: string | null;
  todo: { id: string; title: string } | null;
}

export const demoPomodoroSessions = (): DemoSession[] => {
  const out: DemoSession[] = [];
  const tasks = [
    { id: 'demo-1', title: 'React Server Components' },
    { id: 'demo-2', title: 'Рефакторинг auth' },
    null,
  ];
  for (let d = 0; d < 14; d++) {
    const count = d % 4 === 0 ? 0 : 1 + (d % 4);
    for (let i = 0; i < count; i++) {
      const task = tasks[i % tasks.length];
      out.push({
        id: `demo-pomo-${d}-${i}`,
        kind: 'work',
        duration: 1500 - i * 60,
        planned: 1500,
        startedAt: daysAgo(d),
        endedAt: daysAgo(d),
        tech: ['TypeScript', 'React', 'Next.js'][i % 3]!,
        todoId: task?.id ?? null,
        todo: task,
      });
    }
  }
  return out;
};

export interface DemoArticle {
  id: string;
  url: string;
  title: string;
  source: string | null;
  excerpt: string | null;
  tags: string;
  read: boolean;
  savedAt: string;
}

export const demoArticles = (): DemoArticle[] => [
  {
    id: 'demo-a-1',
    url: 'https://web.dev/articles/learn/pwa',
    title: 'Learn PWA — комплексный курс по Progressive Web Apps',
    source: 'web.dev',
    excerpt: 'Полное руководство по PWA: манифест, сервис-воркеры, оффлайн, нативные возможности браузера.',
    tags: 'pwa,learning',
    read: false,
    savedAt: daysAgo(1),
  },
  {
    id: 'demo-a-2',
    url: 'https://nextjs.org/docs/app/building-your-application/caching',
    title: 'Кэширование в Next.js App Router — разбор всех слоёв',
    source: 'nextjs.org',
    excerpt: 'Request Memoization, Data Cache, Full Route Cache и Router Cache — как, когда и зачем.',
    tags: 'nextjs,perf',
    read: true,
    savedAt: daysAgo(3),
  },
];

export interface DemoFeed {
  id: string;
  url: string;
  title: string;
  enabled: boolean;
}

export const demoFeeds = (): DemoFeed[] => [
  { id: 'demo-feed-1', url: 'https://habr.com/ru/rss/best/', title: 'Habr — Лучшее', enabled: true },
  { id: 'demo-feed-2', url: 'https://dev.to/feed', title: 'Dev.to', enabled: true },
];

export const demoTechLogs = (): { tech: string; minutes: number; loggedAt: string }[] => {
  const out: { tech: string; minutes: number; loggedAt: string }[] = [];
  for (let d = 0; d < 30; d++) {
    for (const tech of ['TypeScript', 'React', 'Next.js', 'Tailwind', 'Prisma']) {
      out.push({
        tech,
        minutes: 10 + Math.floor(Math.random() * 60),
        loggedAt: daysAgo(d),
      });
    }
  }
  return out;
};
