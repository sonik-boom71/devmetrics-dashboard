import type { CommitActivityPoint, ContributionDay, GithubIssue, GithubPR, GithubRepoStat } from '@/types';

const GH_BASE = 'https://api.github.com';

interface GhHeaders {
  Accept: string;
  'X-GitHub-Api-Version': string;
  Authorization?: string;
  'User-Agent': string;
}

function buildHeaders(token?: string): GhHeaders {
  const headers: GhHeaders = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'DevMetrics-Dashboard',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function gh<T>(path: string, token?: string, revalidate = 120): Promise<T> {
  const res = await fetch(`${GH_BASE}${path}`, {
    headers: buildHeaders(token) as unknown as Record<string, string>,
    next: { revalidate },
  });
  if (!res.ok) {
    throw new Error(`GitHub ${path} ${res.status}: ${await res.text().catch(() => '')}`.slice(0, 500));
  }
  return res.json() as Promise<T>;
}

interface SearchIssuesResp {
  items: Array<{
    id: number;
    number: number;
    title: string;
    html_url: string;
    state: 'open' | 'closed';
    draft?: boolean;
    pull_request?: { merged_at: string | null };
    repository_url: string;
    created_at: string;
    updated_at: string;
    user: { login: string; avatar_url: string };
    labels?: Array<{ name: string }>;
  }>;
}

function repoFromUrl(url: string) {
  return url.replace('https://api.github.com/repos/', '');
}

export async function fetchOpenPRs(login: string, token?: string): Promise<GithubPR[]> {
  const q = encodeURIComponent(`is:pr is:open author:${login}`);
  const data = await gh<SearchIssuesResp>(`/search/issues?q=${q}&per_page=20`, token);
  return data.items.map((it) => ({
    id: it.id,
    number: it.number,
    title: it.title,
    url: it.html_url,
    repo: repoFromUrl(it.repository_url),
    state: 'open',
    draft: Boolean(it.draft),
    createdAt: it.created_at,
    updatedAt: it.updated_at,
    author: { login: it.user.login, avatarUrl: it.user.avatar_url },
  }));
}

export async function fetchReviewRequested(login: string, token?: string): Promise<GithubPR[]> {
  const q = encodeURIComponent(`is:pr is:open review-requested:${login}`);
  const data = await gh<SearchIssuesResp>(`/search/issues?q=${q}&per_page=20`, token);
  return data.items.map((it) => ({
    id: it.id,
    number: it.number,
    title: it.title,
    url: it.html_url,
    repo: repoFromUrl(it.repository_url),
    state: 'open',
    draft: Boolean(it.draft),
    reviewRequested: true,
    createdAt: it.created_at,
    updatedAt: it.updated_at,
    author: { login: it.user.login, avatarUrl: it.user.avatar_url },
  }));
}

export async function fetchAssignedIssues(login: string, token?: string): Promise<GithubIssue[]> {
  const q = encodeURIComponent(`is:issue is:open assignee:${login}`);
  const data = await gh<SearchIssuesResp>(`/search/issues?q=${q}&per_page=20`, token);
  return data.items.map((it) => ({
    id: it.id,
    number: it.number,
    title: it.title,
    url: it.html_url,
    repo: repoFromUrl(it.repository_url),
    state: it.state,
    createdAt: it.created_at,
    updatedAt: it.updated_at,
    labels: (it.labels ?? []).map((l) => l.name),
  }));
}

interface RepoResp {
  full_name: string;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  language: string | null;
}

export async function fetchUserRepos(login: string, token?: string): Promise<GithubRepoStat[]> {
  const data = await gh<RepoResp[]>(`/users/${login}/repos?per_page=10&sort=updated`, token);
  return data
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 8)
    .map((r) => ({
      fullName: r.full_name,
      url: r.html_url,
      stars: r.stargazers_count,
      forks: r.forks_count,
      watchers: r.watchers_count,
      language: r.language ?? undefined,
    }));
}

interface EventResp {
  type: string;
  created_at: string;
  payload: { commits?: Array<{ sha: string; message: string }> };
}

export async function fetchCommitActivity(login: string, token?: string): Promise<CommitActivityPoint[]> {
  const events = await gh<EventResp[]>(`/users/${login}/events/public?per_page=100`, token);
  const byDay = new Map<string, number>();
  for (const ev of events) {
    if (ev.type !== 'PushEvent') continue;
    const day = ev.created_at.slice(0, 10);
    const n = ev.payload.commits?.length ?? 0;
    byDay.set(day, (byDay.get(day) ?? 0) + n);
  }
  const out: CommitActivityPoint[] = [];
  const today = new Date();
  for (let d = 13; d >= 0; d--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - d);
    const key = dt.toISOString().slice(0, 10);
    out.push({ date: key, commits: byDay.get(key) ?? 0 });
  }
  return out;
}

// Контрибушн-календарь — публичного REST нет, GraphQL требует scope.
// Делаем приближение из public events за ~365 дней:
export async function fetchContributionApprox(login: string, token?: string): Promise<ContributionDay[]> {
  const events = await gh<EventResp[]>(`/users/${login}/events/public?per_page=100`, token);
  const byDay = new Map<string, number>();
  for (const ev of events) {
    const day = ev.created_at.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  const out: ContributionDay[] = [];
  const today = new Date();
  for (let d = 363; d >= 0; d--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - d);
    const key = dt.toISOString().slice(0, 10);
    const count = byDay.get(key) ?? 0;
    const level = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4;
    out.push({ date: key, count, level: level as 0 | 1 | 2 | 3 | 4 });
  }
  return out;
}
