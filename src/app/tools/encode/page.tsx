'use client';

import * as React from 'react';
import { ArrowLeftRight, Binary } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { CopyButton, ToolCard, ToolShell, monoTextareaClass } from '@/features/tools/tool-shell';
import { cn } from '@/lib/utils';

type Codec = 'base64' | 'base64url' | 'url' | 'html';

function utf8ToBytes(s: string) {
  return new TextEncoder().encode(s);
}
function bytesToBinary(bytes: Uint8Array) {
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]!);
  return out;
}
function binaryToBytes(bin: string) {
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function bytesToUtf8(bytes: Uint8Array) {
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

const HTML_MAP_ENC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const HTML_MAP_DEC: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

function encode(codec: Codec, input: string): string {
  try {
    switch (codec) {
      case 'base64':
        return btoa(bytesToBinary(utf8ToBytes(input)));
      case 'base64url':
        return btoa(bytesToBinary(utf8ToBytes(input))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      case 'url':
        return encodeURIComponent(input);
      case 'html':
        return input.replace(/[&<>"']/g, (c) => HTML_MAP_ENC[c] ?? c);
    }
  } catch (e) {
    return `// ${(e as Error).message}`;
  }
}

function decode(codec: Codec, input: string): string {
  try {
    switch (codec) {
      case 'base64':
        return bytesToUtf8(binaryToBytes(atob(input)));
      case 'base64url': {
        const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
        const b64 = (input + pad).replace(/-/g, '+').replace(/_/g, '/');
        return bytesToUtf8(binaryToBytes(atob(b64)));
      }
      case 'url':
        return decodeURIComponent(input);
      case 'html':
        return input.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (s) => HTML_MAP_DEC[s] ?? s);
    }
  } catch (e) {
    return `// ${(e as Error).message}`;
  }
}

const CODECS: { key: Codec; label: string; sample: string }[] = [
  { key: 'base64', label: 'Base64', sample: 'Привет, DevMetrics 👋' },
  { key: 'base64url', label: 'Base64-URL', sample: 'token-payload-data' },
  { key: 'url', label: 'URL', sample: 'q=поиск&utm_source=devmetrics&filter=a/b' },
  { key: 'html', label: 'HTML entities', sample: '<script>alert("xss")</script>' },
];

export default function EncodeToolPage() {
  return (
    <ToolShell
      title="Encode / Decode"
      icon={<Binary className="h-6 w-6 text-primary" />}
      description="Base64 (стандартный и URL-safe), URL, HTML entities — туда и обратно."
    >
      <Tabs defaultValue="base64">
        <TabsList>
          {CODECS.map((c) => (
            <TabsTrigger key={c.key} value={c.key}>
              {c.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {CODECS.map((c) => (
          <TabsContent key={c.key} value={c.key}>
            <Pair codec={c.key} sample={c.sample} />
          </TabsContent>
        ))}
      </Tabs>
    </ToolShell>
  );
}

function Pair({ codec, sample }: { codec: Codec; sample: string }) {
  const [input, setInput] = React.useState(sample);
  const [output, setOutput] = React.useState(() => encode(codec, sample));
  const [direction, setDirection] = React.useState<'enc' | 'dec'>('enc');

  React.useEffect(() => {
    setInput(sample);
    setOutput(encode(codec, sample));
    setDirection('enc');
  }, [codec, sample]);

  const runWith = React.useCallback(
    (value: string, dir: 'enc' | 'dec') => {
      setOutput(dir === 'enc' ? encode(codec, value) : decode(codec, value));
    },
    [codec],
  );

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr]">
      <ToolCard>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium uppercase text-muted-foreground">
            {direction === 'enc' ? 'Открытый текст' : 'Закодировано'}
          </span>
          <CopyButton text={input} />
        </div>
        <textarea
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            runWith(e.target.value, direction);
          }}
          className={cn(monoTextareaClass, 'h-[40vh]')}
          spellCheck={false}
        />
      </ToolCard>

      <div className="flex items-center justify-center">
        <Button
          variant="outline"
          size="icon"
          title="Поменять направление"
          onClick={() => {
            const newDir = direction === 'enc' ? 'dec' : 'enc';
            setDirection(newDir);
            setInput(output);
            runWith(output, newDir);
          }}
        >
          <ArrowLeftRight className="h-4 w-4" />
        </Button>
      </div>

      <ToolCard>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium uppercase text-muted-foreground">
            {direction === 'enc' ? 'Закодировано' : 'Открытый текст'}
          </span>
          <CopyButton text={output} />
        </div>
        <textarea
          value={output}
          readOnly
          className={cn(monoTextareaClass, 'h-[40vh]')}
          spellCheck={false}
        />
      </ToolCard>
    </div>
  );
}
