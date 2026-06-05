import type {
  CommitActivityPoint,
  ContributionDay,
  GithubIssue,
  GithubPR,
  GithubRepoStat,
} from '@/types';

const REPOS = ['acme/web-app', 'acme/ui-kit', 'acme/cli-tool', 'octo/devtools', 'octo/playground'];

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function _seed(n: number) { return rand(n); }

export function demoPRs(): GithubPR[] {
  return [
    {
      id: 1,
      number: 128,
      title: 'feat: добавить тёмную тему в Settings',
      url: '#',
      repo: REPOS[0]!,
      state: 'open' as const,
      draft: false,
      createdAt: new Date(Date.now() - 86400e3 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600e3 * 5).toISOString(),
      author: { login: 'octocat', avatarUrl: 'https://github.com/octocat.png' },
    },
    {
      id: 2,
      number: 142,
      title: 'fix: гонка состояний при сохранении формы',
      url: '#',
      repo: REPOS[1]!,
      state: 'open' as const,
      draft: true,
      createdAt: new Date(Date.now() - 86400e3 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 3600e3 * 22).toISOString(),
      author: { login: 'octocat', avatarUrl: 'https://github.com/octocat.png' },
    },
    {
      id: 3,
      number: 67,
      title: 'refactor: вынести auth в shared package',
      url: '#',
      repo: REPOS[2]!,
      state: 'open' as const,
      draft: false,
      reviewRequested: true,
      createdAt: new Date(Date.now() - 86400e3 * 1).toISOString(),
      updatedAt: new Date(Date.now() - 3600e3 * 2).toISOString(),
      author: { login: 'alice', avatarUrl: 'https://github.com/octocat.png' },
    },
  ];
}

export function demoIssues(): GithubIssue[] {
  return [
    {
      id: 11,
      number: 233,
      title: 'flaky e2e test on login flow',
      url: '#',
      repo: REPOS[0]!,
      state: 'open',
      createdAt: new Date(Date.now() - 86400e3 * 7).toISOString(),
      updatedAt: new Date(Date.now() - 3600e3 * 12).toISOString(),
      labels: ['bug', 'test'],
    },
    {
      id: 12,
      number: 234,
      title: 'Add prometheus metrics for cache hit rate',
      url: '#',
      repo: REPOS[3]!,
      state: 'open',
      createdAt: new Date(Date.now() - 86400e3 * 14).toISOString(),
      updatedAt: new Date(Date.now() - 86400e3 * 1).toISOString(),
      labels: ['feature', 'observability'],
    },
    {
      id: 13,
      number: 235,
      title: 'Memory leak in long-running worker',
      url: '#',
      repo: REPOS[4]!,
      state: 'open',
      createdAt: new Date(Date.now() - 86400e3 * 21).toISOString(),
      updatedAt: new Date(Date.now() - 86400e3 * 3).toISOString(),
      labels: ['bug', 'P0'],
    },
  ];
}

export function demoRepos(): GithubRepoStat[] {
  return [
    { fullName: 'acme/web-app', url: '#', stars: 1238, forks: 142, watchers: 56, language: 'TypeScript' },
    { fullName: 'acme/ui-kit', url: '#', stars: 842, forks: 78, watchers: 31, language: 'TypeScript' },
    { fullName: 'acme/cli-tool', url: '#', stars: 503, forks: 41, watchers: 18, language: 'Rust' },
    { fullName: 'octo/devtools', url: '#', stars: 312, forks: 22, watchers: 9, language: 'Go' },
  ];
}

export function demoCommitActivity(): CommitActivityPoint[] {
  const out: CommitActivityPoint[] = [];
  const r = _seed(7);
  const today = new Date();
  for (let d = 13; d >= 0; d--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - d);
    out.push({
      date: dt.toISOString().slice(0, 10),
      commits: Math.floor(r() * 8) + (d % 7 === 0 ? 0 : 1),
    });
  }
  return out;
}

export function demoContributions(): ContributionDay[] {
  const out: ContributionDay[] = [];
  const r = _seed(123);
  const today = new Date();
  for (let d = 363; d >= 0; d--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - d);
    const v = r();
    const count = v < 0.45 ? 0 : v < 0.7 ? 1 : v < 0.85 ? 3 : v < 0.95 ? 6 : 12;
    const level = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4;
    out.push({ date: dt.toISOString().slice(0, 10), count, level: level as 0 | 1 | 2 | 3 | 4 });
  }
  return out;
}
