'use client';

import * as React from 'react';
import QRCode from 'qrcode';
import { Download, QrCode } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToolCard, ToolShell } from '@/features/tools/tool-shell';

type Ecc = 'L' | 'M' | 'Q' | 'H';

export default function QrToolPage() {
  const [text, setText] = React.useState('https://github.com/sonik-boom71/devmetrics-dashboard');
  const [size, setSize] = React.useState(300);
  const [ecc, setEcc] = React.useState<Ecc>('M');
  const [fg, setFg] = React.useState('#0a0f1c');
  const [bg, setBg] = React.useState('#ffffff');

  const [pngUrl, setPngUrl] = React.useState<string>('');
  const [svgString, setSvgString] = React.useState<string>('');
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!text.trim()) {
      setError('Введите текст или URL');
      setPngUrl('');
      setSvgString('');
      return;
    }
    setError(null);
    const opts = { errorCorrectionLevel: ecc, width: size, margin: 2, color: { dark: fg, light: bg } };
    QRCode.toDataURL(text, opts)
      .then((url) => setPngUrl(url))
      .catch((e) => setError(e.message));
    QRCode.toString(text, { ...opts, type: 'svg' })
      .then((svg) => setSvgString(svg))
      .catch(() => {});
  }, [text, size, ecc, fg, bg]);

  const downloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = 'qr-code.png';
    a.click();
  };

  const downloadSvg = () => {
    if (!svgString) return;
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qr-code.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolShell
      title="QR generator"
      icon={<QrCode className="h-6 w-6 text-primary" />}
      description="QR-код для любого текста или URL. Цвета, error correction level, скачивание в PNG/SVG."
    >
      <Tabs defaultValue="text">
        <TabsList>
          <TabsTrigger value="text">Текст / URL</TabsTrigger>
          <TabsTrigger value="wifi">Wi-Fi</TabsTrigger>
          <TabsTrigger value="vcard">vCard</TabsTrigger>
        </TabsList>
        <TabsContent value="text">
          <Builder value={text} onChange={setText} sample="Любой текст, ссылка или JSON">
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Введите текст" />
          </Builder>
        </TabsContent>
        <TabsContent value="wifi">
          <WifiBuilder onText={setText} />
        </TabsContent>
        <TabsContent value="vcard">
          <VCardBuilder onText={setText} />
        </TabsContent>
      </Tabs>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_320px]">
        <ToolCard>
          <div className="flex items-center justify-center rounded-lg border border-border bg-background p-6 min-h-[300px]">
            {error ? (
              <Badge variant="destructive">{error}</Badge>
            ) : pngUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pngUrl} alt="QR Code" width={size} height={size} className="rounded-md" />
            ) : (
              <span className="text-muted-foreground">Генерация…</span>
            )}
          </div>
          <div className="mt-3 flex justify-center gap-2">
            <Button variant="outline" onClick={downloadPng} disabled={!pngUrl}>
              <Download className="h-4 w-4" /> PNG
            </Button>
            <Button variant="outline" onClick={downloadSvg} disabled={!svgString}>
              <Download className="h-4 w-4" /> SVG
            </Button>
          </div>
        </ToolCard>

        <ToolCard>
          <div className="space-y-3">
            <div>
              <Label>Размер: {size}px</Label>
              <input
                type="range"
                min={120}
                max={600}
                step={20}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
            <div>
              <Label>Error correction</Label>
              <Select value={ecc} onValueChange={(v) => setEcc(v as Ecc)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="L">L (~7%) — мин. размер</SelectItem>
                  <SelectItem value="M">M (~15%)</SelectItem>
                  <SelectItem value="Q">Q (~25%)</SelectItem>
                  <SelectItem value="H">H (~30%) — для лого</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Цвет</Label>
                <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="block h-9 w-full rounded-md border border-input" />
              </div>
              <div>
                <Label>Фон</Label>
                <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="block h-9 w-full rounded-md border border-input" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Совет: Q/H уровни позволяют разместить логотип по центру.
            </p>
          </div>
        </ToolCard>
      </div>
    </ToolShell>
  );
}

function Builder({ children }: { value: string; onChange: (s: string) => void; sample: string; children: React.ReactNode }) {
  return <ToolCard>{children}</ToolCard>;
}

function WifiBuilder({ onText }: { onText: (s: string) => void }) {
  const [ssid, setSsid] = React.useState('MyWiFi');
  const [pass, setPass] = React.useState('strong-password');
  const [enc, setEnc] = React.useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [hidden, setHidden] = React.useState(false);

  React.useEffect(() => {
    const safe = (s: string) => s.replace(/([\\;,":])/g, '\\$1');
    onText(`WIFI:T:${enc};S:${safe(ssid)};P:${safe(pass)};${hidden ? 'H:true;' : ''};`);
  }, [ssid, pass, enc, hidden, onText]);

  return (
    <ToolCard>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>SSID</Label>
          <Input value={ssid} onChange={(e) => setSsid(e.target.value)} />
        </div>
        <div>
          <Label>Пароль</Label>
          <Input value={pass} onChange={(e) => setPass(e.target.value)} type="text" />
        </div>
        <div>
          <Label>Шифрование</Label>
          <Select value={enc} onValueChange={(v) => setEnc(v as 'WPA' | 'WEP' | 'nopass')}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="WPA">WPA / WPA2</SelectItem>
              <SelectItem value="WEP">WEP</SelectItem>
              <SelectItem value="nopass">Без пароля</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <label className="flex items-center gap-2 self-end">
          <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
          <span className="text-sm">Скрытая сеть</span>
        </label>
      </div>
    </ToolCard>
  );
}

function VCardBuilder({ onText }: { onText: (s: string) => void }) {
  const [name, setName] = React.useState('Иван Иванов');
  const [phone, setPhone] = React.useState('+7 999 123 45 67');
  const [email, setEmail] = React.useState('ivan@example.com');
  const [company, setCompany] = React.useState('DevMetrics');
  React.useEffect(() => {
    onText(`BEGIN:VCARD
VERSION:3.0
FN:${name}
TEL:${phone}
EMAIL:${email}
ORG:${company}
END:VCARD`);
  }, [name, phone, email, company, onText]);
  return (
    <ToolCard>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><Label>Имя</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><Label>Телефон</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <div><Label>Email</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><Label>Компания</Label><Input value={company} onChange={(e) => setCompany(e.target.value)} /></div>
      </div>
    </ToolCard>
  );
}
