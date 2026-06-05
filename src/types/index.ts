export type Priority = 'P0' | 'P1' | 'P2' | 'P3';
export type TodoStatus = 'todo' | 'in_progress' | 'done' | 'blocked';
export type PomodoroKind = 'work' | 'short' | 'long';
export type Theme = 'dark' | 'light' | 'amber' | 'green';

export interface GithubPR {
  id: number;
  number: number;
  title: string;
  url: string;
  repo: string;
  state: 'open' | 'closed' | 'merged';
  draft: boolean;
  createdAt: string;
  updatedAt: string;
  reviewRequested?: boolean;
  author?: { login: string; avatarUrl: string };
}

export interface GithubIssue {
  id: number;
  number: number;
  title: string;
  url: string;
  repo: string;
  state: 'open' | 'closed';
  createdAt: string;
  updatedAt: string;
  labels: string[];
}

export interface GithubRepoStat {
  fullName: string;
  url: string;
  stars: number;
  forks: number;
  watchers: number;
  language?: string;
}

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface CommitActivityPoint {
  date: string;
  commits: number;
}

export interface CodingStats {
  source: 'leetcode' | 'codewars';
  username: string;
  rank: string;
  solved: number;
  streak: number;
  byLanguage: { language: string; solved: number }[];
  weekly: { date: string; solved: number }[];
}

export interface RssItem {
  guid: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  excerpt?: string;
}

export interface CurrencyRate {
  code: string;
  rate: number;
  base: string;
  updatedAt: string;
}

export interface WeatherSnapshot {
  city: string;
  tempC: number;
  description: string;
  icon: string;
  updatedAt: string;
}
