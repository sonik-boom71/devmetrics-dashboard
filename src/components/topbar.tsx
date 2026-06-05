'use client';

import * as React from 'react';
import { Bell, Command, Github, Menu, Mic, MicOff, Moon, Palette, Search, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/theme-provider';
import { useCommandPalette } from '@/components/command-palette';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useVoiceCommands } from '@/hooks/use-voice-commands';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Theme } from '@/types';
import Link from 'next/link';

const THEME_OPTIONS: { value: Theme; label: string; swatch: string }[] = [
  { value: 'dark', label: 'Dark', swatch: 'bg-slate-900' },
  { value: 'light', label: 'Light', swatch: 'bg-white border border-border' },
  { value: 'amber', label: 'Amber', swatch: 'bg-amber-500' },
  { value: 'green', label: 'Green', swatch: 'bg-emerald-500' },
];

export function Topbar() {
  const { theme, setTheme } = useTheme();
  const { open } = useCommandPalette();
  const voice = useVoiceCommands();

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-md lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Меню">
        <Menu className="h-4 w-4" />
      </Button>

      <Button
        variant="outline"
        className="group flex-1 justify-start gap-2 text-muted-foreground sm:max-w-md"
        onClick={open}
      >
        <Search className="h-4 w-4" />
        <span className="text-xs">Поиск, команды, навигация…</span>
        <span className="ml-auto kbd">⌘K</span>
      </Button>

      <div className="ml-auto flex items-center gap-1">
        {voice.supported && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={voice.listening ? 'default' : 'ghost'}
                size="icon"
                onClick={voice.toggle}
                aria-label="Голосовые команды"
                className={voice.listening ? 'animate-pulse-glow' : ''}
              >
                {voice.listening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {voice.listening ? 'Слушаю… скажите команду' : 'Включить голосовые команды'}
            </TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Уведомления">
              <Bell className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Уведомления</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Тема">
              <Palette className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>Тема оформления</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {THEME_OPTIONS.map((opt) => (
              <DropdownMenuItem
                key={opt.value}
                onSelect={() => setTheme(opt.value)}
                className="flex items-center gap-2"
              >
                <span className={`h-3 w-3 rounded-full ${opt.swatch}`} aria-hidden />
                {opt.label}
                {theme === opt.value && <span className="ml-auto text-xs text-primary">✓</span>}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              Переключить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Аккаунт">
              <Avatar className="h-7 w-7">
                <AvatarImage src="https://github.com/octocat.png" alt="" />
                <AvatarFallback>DM</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Demo Developer</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Command className="h-4 w-4" />
                Настройки
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/api/auth/signin">
                <Github className="h-4 w-4" />
                Войти через GitHub
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
