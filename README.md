# DevMetrics Dashboard

Персональная панель управления разработчика. PWA-приложение, которое агрегирует всю активность в одном месте: GitHub, кодинг-треккеры, задачи, Pomodoro, лента чтения, аналитика и фриланс-калькулятор.

## Стек

- **React 18 + TypeScript** · **Next.js 14** (App Router)
- **Tailwind CSS** + shadcn-style UI (Radix Primitives)
- **Framer Motion** для анимаций · **Recharts** для графиков · **cmdk** для палитры
- **Prisma + SQLite** — портативная БД
- **NextAuth.js** (GitHub OAuth) · `@auth/prisma-adapter`
- **TanStack Query** для серверного состояния
- **Zod** для валидации
- **Dexie (IndexedDB)** для оффлайн-зеркала задач
- **Service Worker** (network-first navigation + SWR API + cache-first static) и **Web App Manifest**
- **Vitest + Testing Library** (unit) · **Playwright** (e2e)

## Возможности

| Раздел | Что внутри |
|---|---|
| Дашборд | Сводка GitHub, фокус-время, погода, курсы, лента, мои PR |
| GitHub | Open PRs, Review requested, Issues, топ репозиториев, граф коммитов, contribution heatmap |
| Код-трекер | LeetCode + Codewars — rank, прогресс, разбивка по языкам/сложности |
| Задачи | Канбан (To Do / In Progress / Done / Blocked), приоритеты P0–P3, теги, drag&drop, оптимистичные обновления |
| Pomodoro | Таймер 25/5/15 с привязкой к задаче, технологиям, история, weekly review |
| Чтение | RSS-агрегатор (Habr/DevTo/Medium/…), Read Later, теги, поиск |
| Аналитика | Фокус-время, топ-технологии, статусы задач, фриланс-калькулятор, экспорт CSV/JSON |
| Система | PWA, оффлайн, Cmd+K, vi-шорткаты (`g d/h/t/p/r/a/s`, `:w`, `:q`, `:wq`, `/`), голосовые команды, тёмная/светлая/amber/green темы, бэкап в GitHub Gist |

## Быстрый старт

### Полностью без настройки (demo-режим)

```bash
npm install
npm run dev    # http://localhost:3000
```

UI работает полностью — задачи, Pomodoro, графики, GitHub-моки. Данные не сохраняются между запусками без БД.

### Локально с полной персистентностью

```bash
cp .env.example .env                     # как минимум: DATABASE_URL и NEXTAUTH_SECRET
npx prisma migrate dev --name init       # создаёт SQLite файл
npm run db:seed                          # демо-данные (опционально)
npm run dev
```

### Деплой на Vercel

1. Импортируйте репозиторий в Vercel — он автоматически подхватит `vercel.json` и Next.js.
2. **Без env** — деплой пройдёт, UI заработает в demo-режиме (всё видно, ничего не сохраняется).
3. **С персистентностью** — создайте бесплатный Postgres на [Neon](https://neon.tech) и добавьте в Vercel Settings → Environment Variables:
   ```
   DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
   NEXTAUTH_SECRET=<длинная случайная строка: openssl rand -base64 32>
   NEXTAUTH_URL=https://<your-project>.vercel.app
   ```
4. Для GitHub OAuth (вход + бэкап Gist) — создайте OAuth App в GitHub → Settings → Developer settings, callback `https://<your-project>.vercel.app/api/auth/callback/github`, и добавьте `GITHUB_CLIENT_ID` + `GITHUB_CLIENT_SECRET`.
5. При смене провайдера БД переключите `provider` в `prisma/schema.prisma` на `postgresql` и сделайте `npx prisma migrate deploy` локально или в build hook.

## Тесты

```bash
npm run typecheck     # tsc --noEmit
npm run test          # unit (Vitest)
npm run test:e2e      # e2e (Playwright, поднимает dev-сервер сам)
```

## Демо-режим vs реальные данные

| Источник | Что нужно для реальных данных |
|---|---|
| GitHub PRs/Issues/Repos | `GITHUB_TOKEN` (PAT, scope: `read:user repo notifications`) + `GITHUB_LOGIN` |
| GitHub OAuth (вход + бэкап Gist) | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `NEXTAUTH_SECRET` |
| LeetCode | `LEETCODE_USERNAME` |
| Codewars | `CODEWARS_USERNAME` |
| Погода | `OPENWEATHER_API_KEY`, `WEATHER_CITY` |
| Курсы | публичный `exchangerate.host`, ключ не нужен; задайте `EXCHANGE_BASE/TARGETS` |

Если переменные не заданы — приложение работает в демо-режиме с реалистичными мок-данными, чтобы все экраны были интерактивными.

## Архитектура

```
src/
  app/                # App Router: страницы и API routes
    api/              # серверные роуты (REST): github, coding, weather, fx, todos, pomodoros, rss, articles, analytics, export, gist-backup, auth
  components/         # UI-примитивы (button, card, dialog, …), layout, command palette, providers
  features/           # фичи по доменам: dashboard, github, todos, pomodoro, reading, analytics
  hooks/              # use-voice-commands и др.
  lib/                # utils, db (Prisma), auth, validation (Zod), api-клиенты (github), offline-store (Dexie), session
  types/              # доменные типы
prisma/               # schema + seed
public/               # manifest, sw.js, иконки
tests/                # unit (vitest) и e2e (playwright)
```

### Дизайн-решения

- **Серверная агрегация через Next API routes** — не тащим GitHub-токен в браузер; кэш через `next.revalidate`.
- **Демо-режим без падений** — каждый внешний клиент имеет fallback (мок или public-only endpoint).
- **Оптимистичные мутации** для TODO — мгновенный UX, откат при ошибке.
- **DnD без зависимостей** — нативный HTML5 Drag&Drop + Framer Motion для layout-анимаций.
- **Service Worker с дифференцированными стратегиями**:
  - `navigation` → network-first → cache → `/offline`
  - `/api/*` → stale-while-revalidate
  - статика → cache-first
- **vi-подобные шорткаты** реализованы как accumulator с tail-timeout (g d, g h, …) + ex-mode (`:w`, `:q`, `:wq`) с floating prompt.

## Команды и шорткаты

| Действие | Шорткат |
|---|---|
| Command Palette | `⌘K` / `Ctrl+K` |
| Поиск (откр. палитру) | `/` |
| Дашборд | `g d` |
| GitHub | `g h` |
| Код-трекер | `g c` |
| Задачи | `g t` |
| Pomodoro | `g p` |
| Чтение | `g r` |
| Аналитика | `g a` |
| Настройки | `g s` |
| ex-команды | `:w`, `:q`, `:wq`, `:help` |
| Голосовые | «дашборд», «гитхаб», «задачи», «помодоро», «чтение», «аналитика», «настройки» |

## Бэкап в GitHub Gist

В Настройках кнопка **«Бэкап в GitHub Gist»** создаёт приватный Gist с дампом ваших задач, помодоро-сессий и сохранённых статей. Требует OAuth-авторизации (scope `gist`).

## Лицензия

MIT — делайте что хотите.
