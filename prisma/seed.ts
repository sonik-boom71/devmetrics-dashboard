import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@devmetrics.local' },
    update: {},
    create: {
      email: 'demo@devmetrics.local',
      name: 'Demo Developer',
      githubLogin: 'octocat',
      settings: {
        create: {
          theme: 'dark',
          hourlyRate: 45,
          currency: 'USD',
          weatherCity: 'Moscow',
        },
      },
    },
  });

  const todos = [
    { title: 'Прочитать главу про React Server Components', priority: 'P1', status: 'in_progress', tags: 'learning' },
    { title: 'Закрыть PR #128 — рефакторинг auth', priority: 'P0', status: 'todo', tags: 'refactor' },
    { title: 'Починить флаки-тест в e2e/login.spec', priority: 'P0', status: 'blocked', tags: 'bug' },
    { title: 'Добавить тёмную тему в Settings', priority: 'P2', status: 'done', tags: 'feature' },
    { title: 'Написать пост в блог про PWA', priority: 'P3', status: 'todo', tags: 'writing,learning' },
  ];
  for (const [i, t] of todos.entries()) {
    await prisma.todo.create({
      data: { ...t, userId: demoUser.id, position: i },
    });
  }

  await prisma.rssFeed.upsert({
    where: { userId_url: { userId: demoUser.id, url: 'https://habr.com/ru/rss/best/' } },
    update: {},
    create: { userId: demoUser.id, url: 'https://habr.com/ru/rss/best/', title: 'Habr — Лучшее' },
  });
  await prisma.rssFeed.upsert({
    where: { userId_url: { userId: demoUser.id, url: 'https://dev.to/feed' } },
    update: {},
    create: { userId: demoUser.id, url: 'https://dev.to/feed', title: 'Dev.to' },
  });

  const now = new Date();
  for (let d = 0; d < 14; d++) {
    const date = new Date(now);
    date.setDate(now.getDate() - d);
    for (const tech of ['TypeScript', 'React', 'Next.js']) {
      await prisma.techLog.create({
        data: {
          userId: demoUser.id,
          tech,
          minutes: 15 + Math.floor(Math.random() * 90),
          loggedAt: date,
        },
      });
    }
  }

  console.log('Seed complete: demo user + todos + feeds + tech logs.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
