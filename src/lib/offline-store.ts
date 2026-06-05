// Локальный оффлайн-стор на IndexedDB через Dexie.
// Используется как зеркало для задач и помодоро, чтобы PWA работал без сервера.
import Dexie, { type Table } from 'dexie';

export interface OfflineTodo {
  id: string;
  title: string;
  description?: string | null;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  status: 'todo' | 'in_progress' | 'done' | 'blocked';
  tags: string;
  updatedAt: number;
  syncedAt?: number;
}

export interface OfflinePomodoro {
  id: string;
  kind: 'work' | 'short' | 'long';
  duration: number;
  planned: number;
  todoId?: string | null;
  startedAt: number;
  endedAt: number;
  tech?: string | null;
  syncedAt?: number;
}

export class DevMetricsDB extends Dexie {
  todos!: Table<OfflineTodo, string>;
  pomodoros!: Table<OfflinePomodoro, string>;

  constructor() {
    super('devmetrics');
    this.version(1).stores({
      todos: '&id, status, priority, updatedAt',
      pomodoros: '&id, todoId, startedAt',
    });
  }
}

let _db: DevMetricsDB | null = null;
export function offlineDb() {
  if (typeof window === 'undefined') {
    throw new Error('offlineDb only available in browser');
  }
  if (!_db) _db = new DevMetricsDB();
  return _db;
}

export async function mirrorTodos(todos: OfflineTodo[]) {
  const db = offlineDb();
  await db.todos.bulkPut(todos);
}

export async function getOfflineTodos() {
  return offlineDb().todos.toArray();
}
