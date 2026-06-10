import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Providers } from '@/components/providers';
import { Sidebar } from '@/components/sidebar';
import { Topbar } from '@/components/topbar';
import { PwaRegister } from '@/components/pwa-register';
import { InstallPrompt } from '@/components/install-prompt';
import { ShortcutsOverlay } from '@/components/shortcuts-overlay';
import { NotificationsWatcher } from '@/features/notifications/notifications-watcher';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-sans' });
const mono = JetBrains_Mono({ subsets: ['latin', 'cyrillic'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: {
    default: 'DevMetrics Dashboard',
    template: '%s · DevMetrics',
  },
  description:
    'Персональная панель управления разработчика: GitHub, кодинг-треккеры, задачи, Pomodoro, чтение, аналитика. PWA, оффлайн, голосовые команды.',
  applicationName: 'DevMetrics Dashboard',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'DevMetrics' },
  icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0f1c' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning className={`${inter.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers>
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar />
              <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
            </div>
          </div>
          <PwaRegister />
          <InstallPrompt />
          <ShortcutsOverlay />
          <NotificationsWatcher />
        </Providers>
      </body>
    </html>
  );
}
