'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ToolShellProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  tag?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export function ToolShell({ title, description, icon, tag, children, actions }: ToolShellProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/tools"
            className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-card px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            Все утилиты
          </Link>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            {icon}
            {title}
          </h1>
          {tag ? <Badge variant="muted">{tag}</Badge> : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      {children}
    </div>
  );
}

export function ToolCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <Card className={className}>
      <CardContent className="p-5">{children}</CardContent>
    </Card>
  );
}

export function CopyButton({ text, label = 'Скопировать', className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn(className)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {}
      }}
      disabled={!text}
    >
      {copied ? '✓ скопировано' : label}
    </Button>
  );
}

export const monoTextareaClass =
  'block w-full rounded-md border border-input bg-background p-3 font-mono text-xs leading-relaxed shadow-sm focus-ring scrollbar-thin';
