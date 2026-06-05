import { PrismaClient } from '@prisma/client';

declare global {
  // eslint-disable-next-line no-var
  var prismaClient: PrismaClient | undefined;
}

// БД включается ТОЛЬКО если задан DATABASE_URL. Без него весь проект
// работает в демо-режиме (read-only моки), это нужно для деплоя
// на Vercel/Netlify без обязательной настройки Postgres.
export const dbEnabled = Boolean(process.env.DATABASE_URL);

let _db: PrismaClient | null = null;

if (dbEnabled) {
  _db = global.prismaClient ?? new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
  if (process.env.NODE_ENV !== 'production') {
    global.prismaClient = _db;
  }
}

export const db = _db as PrismaClient;

// Безопасная обёртка: возвращает результат запроса или fallback (любого совместимого типа),
// если БД не настроена / запрос упал. Тип результата — объединение двух, как удобнее.
export async function tryDb<TQuery, TFallback>(
  fn: (client: PrismaClient) => Promise<TQuery>,
  fallback: TFallback,
): Promise<TQuery | TFallback> {
  if (!dbEnabled || !_db) return fallback;
  try {
    return await fn(_db);
  } catch (e) {
    console.warn('[db] query failed, falling back to demo:', (e as Error).message);
    return fallback;
  }
}
