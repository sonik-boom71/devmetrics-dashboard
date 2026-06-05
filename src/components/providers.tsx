'use client';

import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from '@/components/theme-provider';
import { CommandPaletteProvider } from '@/components/command-palette';
import { Toaster } from 'sonner';
import { ShortcutsProvider } from '@/components/shortcuts-provider';

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <ThemeProvider>
      <QueryClientProvider client={client}>
        <TooltipProvider delayDuration={200}>
          <ShortcutsProvider>
            <CommandPaletteProvider>{children}</CommandPaletteProvider>
          </ShortcutsProvider>
          <Toaster richColors closeButton position="top-right" theme="system" />
          {process.env.NODE_ENV === 'development' ? (
            <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
          ) : null}
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
