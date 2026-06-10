import Link from 'next/link';
import {
  Activity,
  Binary,
  Braces,
  Clock,
  Database,
  Diff,
  FileCode,
  FileJson,
  Fingerprint,
  Hash,
  KeyRound,
  Palette,
  QrCode,
  Regex,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Tool {
  href: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  category: 'data' | 'web' | 'design' | 'time' | 'security';
}

const TOOLS: Tool[] = [
  {
    href: '/tools/json',
    title: 'JSON',
    desc: 'Форматирование, валидация, минификация, diff двух JSON.',
    icon: FileJson,
    category: 'data',
  },
  {
    href: '/tools/regex',
    title: 'Regex tester',
    desc: 'Тест регулярок с подсветкой совпадений и групп, замена с превью.',
    icon: Regex,
    category: 'data',
  },
  {
    href: '/tools/jwt',
    title: 'JWT decoder',
    desc: 'Декодирование header/payload, проверка exp и nbf.',
    icon: KeyRound,
    category: 'security',
  },
  {
    href: '/tools/encode',
    title: 'Encode/Decode',
    desc: 'Base64 (standard + URL-safe), URL, HTML entities.',
    icon: Binary,
    category: 'data',
  },
  {
    href: '/tools/cron',
    title: 'Cron builder',
    desc: 'Конструктор cron-выражений с человеко-читаемым описанием.',
    icon: Clock,
    category: 'time',
  },
  {
    href: '/tools/uuid',
    title: 'ID generator',
    desc: 'UUID v4, nanoid, ULID. Batch-генерация, копирование.',
    icon: Fingerprint,
    category: 'data',
  },
  {
    href: '/tools/http',
    title: 'HTTP playground',
    desc: 'Мини-Postman: метод, headers, body, сохранение запросов.',
    icon: Send,
    category: 'web',
  },
  {
    href: '/tools/markdown',
    title: 'Markdown',
    desc: 'Live-превью Markdown с GFM и подсветкой кода.',
    icon: FileCode,
    category: 'data',
  },
  {
    href: '/tools/diff',
    title: 'Diff viewer',
    desc: 'Сравнение двух текстов с подсветкой изменений.',
    icon: Diff,
    category: 'data',
  },
  {
    href: '/tools/color',
    title: 'Color palette',
    desc: 'Генератор палитры от базового цвета + WCAG контраст-чекер.',
    icon: Palette,
    category: 'design',
  },
  {
    href: '/tools/qr',
    title: 'QR generator',
    desc: 'QR-код для текста/URL/wifi. Скачать PNG/SVG.',
    icon: QrCode,
    category: 'web',
  },
  {
    href: '/tools/lighthouse',
    title: 'Lighthouse',
    desc: 'Аудит производительности через PageSpeed Insights.',
    icon: Activity,
    category: 'web',
  },
];

const CATEGORY_LABEL: Record<Tool['category'], { label: string; color: string }> = {
  data: { label: 'Данные', color: 'bg-primary/15 text-primary' },
  web: { label: 'Web', color: 'bg-info/15 text-info' },
  design: { label: 'Дизайн', color: 'bg-warning/15 text-warning' },
  time: { label: 'Время', color: 'bg-success/15 text-success' },
  security: { label: 'Безопасность', color: 'bg-destructive/15 text-destructive' },
};

export default function ToolsIndex() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Утилиты разработчика"
        icon={<Braces className="h-6 w-6 text-primary" />}
        description="Швейцарский нож: JSON/Regex/JWT/Cron/UUID/HTTP/Markdown/Diff/Color/QR/Lighthouse. Всё работает локально."
        actions={<Badge variant="muted">{TOOLS.length} утилит</Badge>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {TOOLS.map((t) => {
          const Icon = t.icon;
          const cat = CATEGORY_LABEL[t.category];
          return (
            <Link key={t.href} href={t.href} className="group block">
              <Card className="h-full transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md">
                <CardContent className="space-y-2 p-4">
                  <div className="flex items-start justify-between">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-primary/20 to-info/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${cat.color}`}>
                      {cat.label}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold group-hover:text-primary">{t.title}</div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{t.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// иконки-заглушки чтобы TS не ругался на неиспользуемые импорты
void Database;
void Hash;
void ShieldCheck;
