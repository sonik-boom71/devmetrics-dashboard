'use client';

import * as React from 'react';
import { marked } from 'marked';
import { FileCode } from 'lucide-react';
import { CopyButton, ToolCard, ToolShell, monoTextareaClass } from '@/features/tools/tool-shell';
import { cn } from '@/lib/utils';

const SAMPLE = `# DevMetrics

Это **демо** _Markdown_-вьюера с поддержкой GFM.

## Список дел

- [x] Сделать дашборд
- [x] Добавить tools
- [ ] Профит

## Кодовый блок

\`\`\`typescript
function greet(name: string): string {
  return \`Привет, \${name}!\`;
}
\`\`\`

## Таблица

| Технология | Год |
|---|---|
| React | 2013 |
| Next.js | 2016 |
| Tailwind | 2017 |

> Цитата для красоты.

[Ссылка на GitHub](https://github.com)
`;

marked.setOptions({ gfm: true, breaks: false });

function escapeHtml(str: string) {
  return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

// Простая подсветка SQL/TS/JS/JSON/etc. (rough, без полной грамматики)
function highlight(code: string, lang: string): string {
  const safe = escapeHtml(code);
  if (lang === 'sql') {
    const KW = /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP BY|ORDER BY|LIMIT|OFFSET|INSERT INTO|VALUES|UPDATE|SET|DELETE|CREATE TABLE|ALTER|DROP|AS|AND|OR|NOT|NULL|TRUE|FALSE|IN|EXISTS)\b/gi;
    return safe
      .replace(KW, '<span class="text-info font-semibold">$1</span>')
      .replace(/('[^']*')/g, '<span class="text-success">$1</span>')
      .replace(/\b(\d+)\b/g, '<span class="text-warning">$1</span>')
      .replace(/(--.*$)/gm, '<span class="text-muted-foreground italic">$1</span>');
  }
  if (lang === 'json') {
    return safe
      .replace(/"([^"]+)"\s*:/g, '<span class="text-info">"$1"</span>:')
      .replace(/:\s*"([^"]*)"/g, ': <span class="text-success">"$1"</span>')
      .replace(/\b(true|false|null)\b/g, '<span class="text-warning">$1</span>')
      .replace(/\b(\d+\.?\d*)\b/g, '<span class="text-warning">$1</span>');
  }
  if (['ts', 'typescript', 'js', 'javascript', 'tsx', 'jsx'].includes(lang)) {
    const KW = /\b(const|let|var|function|return|if|else|for|while|class|interface|type|export|import|from|as|async|await|new|true|false|null|undefined|typeof)\b/g;
    return safe
      .replace(KW, '<span class="text-info font-semibold">$1</span>')
      .replace(/(\/\/.*$)/gm, '<span class="text-muted-foreground italic">$1</span>')
      .replace(/(`[^`]*`|'[^']*'|"[^"]*")/g, '<span class="text-success">$1</span>')
      .replace(/\b(\d+)\b/g, '<span class="text-warning">$1</span>');
  }
  return safe;
}

const renderer = new marked.Renderer();
renderer.code = function ({ text, lang }: { text: string; lang?: string }) {
  const language = (lang ?? '').toLowerCase().trim();
  const html = highlight(text, language);
  return `<pre class="rounded-md border border-border bg-muted/40 p-3 overflow-x-auto"><code class="font-mono text-xs ${language ? `lang-${language}` : ''}">${html}</code></pre>`;
};
marked.use({ renderer });

export default function MarkdownToolPage() {
  const [input, setInput] = React.useState(SAMPLE);
  const html = React.useMemo(() => marked.parse(input, { async: false }) as string, [input]);

  return (
    <ToolShell
      title="Markdown viewer"
      icon={<FileCode className="h-6 w-6 text-primary" />}
      description="GitHub Flavored Markdown с подсветкой SQL / TypeScript / JSON."
    >
      <div className="grid gap-3 lg:grid-cols-2">
        <ToolCard>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium uppercase text-muted-foreground">Markdown</span>
            <CopyButton text={input} />
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className={cn(monoTextareaClass, 'h-[70vh]')}
            spellCheck={false}
          />
        </ToolCard>
        <ToolCard>
          <div className="mb-2 text-xs font-medium uppercase text-muted-foreground">Превью</div>
          <div
            className="prose-md max-h-[70vh] overflow-auto rounded-md border border-border bg-background p-4 text-sm scrollbar-thin"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </ToolCard>
      </div>
      <style jsx global>{`
        .prose-md h1 { font-size: 1.5rem; font-weight: 700; margin: 0.8rem 0; }
        .prose-md h2 { font-size: 1.25rem; font-weight: 600; margin: 0.8rem 0; }
        .prose-md h3 { font-size: 1.05rem; font-weight: 600; margin: 0.6rem 0; }
        .prose-md p { margin: 0.5rem 0; line-height: 1.6; }
        .prose-md ul, .prose-md ol { padding-left: 1.5rem; margin: 0.5rem 0; }
        .prose-md ul { list-style: disc; }
        .prose-md ol { list-style: decimal; }
        .prose-md li { margin: 0.25rem 0; }
        .prose-md a { color: hsl(var(--primary)); text-decoration: underline; text-underline-offset: 2px; }
        .prose-md blockquote { border-left: 3px solid hsl(var(--border)); padding-left: 1rem; color: hsl(var(--muted-foreground)); margin: 0.5rem 0; }
        .prose-md table { border-collapse: collapse; margin: 0.75rem 0; width: 100%; }
        .prose-md th, .prose-md td { border: 1px solid hsl(var(--border)); padding: 0.4rem 0.7rem; font-size: 0.85rem; }
        .prose-md th { background: hsl(var(--muted)); text-align: left; }
        .prose-md code { background: hsl(var(--muted)); padding: 0.1rem 0.3rem; border-radius: 0.25rem; font-size: 0.85em; }
        .prose-md pre code { background: transparent; padding: 0; }
        .prose-md input[type='checkbox'] { margin-right: 0.4rem; }
      `}</style>
    </ToolShell>
  );
}
