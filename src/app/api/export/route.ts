import { NextResponse } from 'next/server';
import { dbEnabled, tryDb } from '@/lib/db';
import { requireUserId } from '@/lib/session';
import { demoArticles, demoPomodoroSessions, demoTechLogs, demoTodos } from '@/lib/demo-data';

function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const escape = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [headers.join(',')];
  for (const r of rows) lines.push(headers.map((h) => escape(r[h])).join(','));
  return lines.join('\n');
}

export async function GET(req: Request) {
  const userId = await requireUserId();
  const format = new URL(req.url).searchParams.get('format') ?? 'json';

  const todos = await tryDb((c) => c.todo.findMany({ where: { userId } }), demoTodos());
  const pomodoros = await tryDb(
    (c) => c.pomodoroSession.findMany({ where: { userId } }),
    demoPomodoroSessions(),
  );
  const articles = await tryDb(
    (c) => c.savedArticle.findMany({ where: { userId } }),
    demoArticles(),
  );
  const techLogs = await tryDb((c) => c.techLog.findMany({ where: { userId } }), demoTechLogs());

  if (format === 'csv') {
    const csv =
      '# todos\n' +
      toCsv(todos as unknown as Record<string, unknown>[]) +
      '\n\n# pomodoros\n' +
      toCsv(pomodoros as unknown as Record<string, unknown>[]) +
      '\n\n# articles\n' +
      toCsv(articles as unknown as Record<string, unknown>[]) +
      '\n\n# techLogs\n' +
      toCsv(techLogs as unknown as Record<string, unknown>[]);
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="devmetrics-export.csv"',
      },
    });
  }
  const payload = {
    exportedAt: new Date().toISOString(),
    demo: !dbEnabled,
    todos,
    pomodoros,
    articles,
    techLogs,
  };
  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="devmetrics-export.json"',
    },
  });
}
