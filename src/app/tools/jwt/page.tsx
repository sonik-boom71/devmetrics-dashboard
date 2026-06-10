'use client';

import * as React from 'react';
import { KeyRound, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ToolCard, ToolShell, monoTextareaClass } from '@/features/tools/tool-shell';
import { cn, relativeTime } from '@/lib/utils';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkRlbW8gRGV2ZWxvcGVyIiwiaWF0IjoxNzYwMDAwMDAwLCJleHAiOjE5MDAwMDAwMDB9.aP4d8b0g0vCfYHK4XK0YlYxNqUgN7n3FdF7VeQy7eZc';

function base64urlDecode(input: string): string {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const b64 = (input + pad).replace(/-/g, '+').replace(/_/g, '/');
  try {
    const binary = atob(b64);
    // Корректно декодируем UTF-8
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return '';
  }
}

interface Decoded {
  header: Record<string, unknown> | null;
  payload: Record<string, unknown> | null;
  signature: string;
  raw: { header: string; payload: string; signature: string };
  error?: string;
}

function decode(token: string): Decoded {
  const parts = token.trim().split('.');
  if (parts.length < 2 || parts.length > 3) {
    return {
      header: null,
      payload: null,
      signature: '',
      raw: { header: '', payload: '', signature: '' },
      error: 'JWT должен состоять из 2-3 частей разделённых точками',
    };
  }
  const [h, p, s = ''] = parts;
  try {
    const header = JSON.parse(base64urlDecode(h!));
    const payload = JSON.parse(base64urlDecode(p!));
    return {
      header,
      payload,
      signature: s,
      raw: { header: h!, payload: p!, signature: s },
    };
  } catch (e) {
    return {
      header: null,
      payload: null,
      signature: s,
      raw: { header: h!, payload: p!, signature: s },
      error: `Не удалось распарсить: ${(e as Error).message}`,
    };
  }
}

export default function JwtToolPage() {
  const [token, setToken] = React.useState(SAMPLE_JWT);
  const decoded = React.useMemo(() => decode(token), [token]);

  const now = Math.floor(Date.now() / 1000);
  const exp = typeof decoded.payload?.exp === 'number' ? decoded.payload.exp : undefined;
  const nbf = typeof decoded.payload?.nbf === 'number' ? decoded.payload.nbf : undefined;
  const iat = typeof decoded.payload?.iat === 'number' ? decoded.payload.iat : undefined;
  const expired = exp !== undefined && exp < now;
  const tooEarly = nbf !== undefined && nbf > now;

  return (
    <ToolShell
      title="JWT decoder"
      icon={<KeyRound className="h-6 w-6 text-primary" />}
      description="Никакие токены не отправляются на сервер — всё декодируется в браузере."
    >
      <ToolCard className="mb-4">
        <div className="space-y-2">
          <div className="text-xs font-medium uppercase text-muted-foreground">JWT</div>
          <ColorizedJwt token={token} />
          <textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className={cn(monoTextareaClass, 'h-24 break-all')}
            spellCheck={false}
            placeholder="вставьте JWT"
          />
          {decoded.error ? <p className="text-xs text-destructive">{decoded.error}</p> : null}
        </div>
      </ToolCard>

      <div className="grid gap-3 lg:grid-cols-3">
        <ToolCard>
          <div className="mb-1 text-xs font-medium uppercase text-muted-foreground">Header</div>
          <pre className={cn(monoTextareaClass, 'h-[36vh] overflow-auto whitespace-pre')}>
            {decoded.header ? JSON.stringify(decoded.header, null, 2) : '—'}
          </pre>
        </ToolCard>

        <ToolCard>
          <div className="mb-1 flex items-center justify-between text-xs font-medium uppercase text-muted-foreground">
            <span>Payload</span>
            {expired ? (
              <Badge variant="destructive" className="gap-1">
                <ShieldAlert className="h-3 w-3" /> expired
              </Badge>
            ) : tooEarly ? (
              <Badge variant="warning">not yet valid</Badge>
            ) : decoded.payload ? (
              <Badge variant="success" className="gap-1">
                <ShieldCheck className="h-3 w-3" /> valid
              </Badge>
            ) : null}
          </div>
          <pre className={cn(monoTextareaClass, 'h-[28vh] overflow-auto whitespace-pre')}>
            {decoded.payload ? JSON.stringify(decoded.payload, null, 2) : '—'}
          </pre>
          {decoded.payload ? (
            <div className="mt-2 space-y-1 text-xs">
              {iat ? (
                <div>
                  <span className="text-muted-foreground">iat: </span>
                  {new Date(iat * 1000).toLocaleString('ru-RU')} ({relativeTime(iat * 1000)})
                </div>
              ) : null}
              {exp ? (
                <div className={expired ? 'text-destructive' : ''}>
                  <span className="text-muted-foreground">exp: </span>
                  {new Date(exp * 1000).toLocaleString('ru-RU')} ({relativeTime(exp * 1000)})
                </div>
              ) : null}
              {nbf ? (
                <div className={tooEarly ? 'text-warning' : ''}>
                  <span className="text-muted-foreground">nbf: </span>
                  {new Date(nbf * 1000).toLocaleString('ru-RU')} ({relativeTime(nbf * 1000)})
                </div>
              ) : null}
            </div>
          ) : null}
        </ToolCard>

        <ToolCard>
          <div className="mb-1 text-xs font-medium uppercase text-muted-foreground">Signature</div>
          <pre className={cn(monoTextareaClass, 'h-[36vh] overflow-auto break-all whitespace-pre-wrap')}>
            {decoded.signature || '—'}
          </pre>
          <p className="mt-2 text-xs text-muted-foreground">
            Проверка подписи требует секрета/ключа сервера — здесь не делается ради приватности.
          </p>
        </ToolCard>
      </div>
    </ToolShell>
  );
}

function ColorizedJwt({ token }: { token: string }) {
  const parts = token.trim().split('.');
  return (
    <div className="rounded-md border border-border bg-muted/30 p-3 font-mono text-xs leading-relaxed break-all">
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          <span
            className={cn(
              i === 0 && 'text-info',
              i === 1 && 'text-warning',
              i === 2 && 'text-destructive',
            )}
          >
            {p}
          </span>
          {i < parts.length - 1 ? <span className="text-muted-foreground">.</span> : null}
        </React.Fragment>
      ))}
    </div>
  );
}
