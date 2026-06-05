import { NextResponse } from 'next/server';
import { ENV } from '@/lib/api-config';
import type { CodingStats } from '@/types';

export const revalidate = 600;

interface CodewarsResp {
  username: string;
  honor: number;
  ranks: {
    overall: { name: string; color: string };
    languages: Record<string, { name: string; score: number }>;
  };
  codeChallenges: { totalCompleted: number };
}

async function fetchCodewars(username: string): Promise<CodingStats | null> {
  if (!username) return null;
  const res = await fetch(`https://www.codewars.com/api/v1/users/${username}`, {
    next: { revalidate: 600 },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as CodewarsResp;
  const byLanguage = Object.entries(data.ranks.languages).map(([key, value]) => ({
    language: key,
    solved: value.score,
  }));
  return {
    source: 'codewars',
    username: data.username,
    rank: data.ranks.overall.name,
    solved: data.codeChallenges.totalCompleted,
    streak: 0,
    byLanguage,
    weekly: [],
  };
}

interface LeetcodeProfile {
  data?: {
    matchedUser?: {
      username: string;
      profile?: { ranking?: number };
      submitStats?: { acSubmissionNum: Array<{ difficulty: string; count: number }> };
    };
    userContestRanking?: { rating?: number };
  };
}

async function fetchLeetcode(username: string): Promise<CodingStats | null> {
  if (!username) return null;
  const query = `
    query userInfo($username: String!) {
      matchedUser(username: $username) {
        username
        profile { ranking }
        submitStats { acSubmissionNum { difficulty count } }
      }
      userContestRanking(username: $username) { rating }
    }`;
  const res = await fetch('https://leetcode.com/graphql/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({ query, variables: { username } }),
    next: { revalidate: 600 },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as LeetcodeProfile;
  const u = data.data?.matchedUser;
  if (!u) return null;
  const items = u.submitStats?.acSubmissionNum ?? [];
  const total = items.find((i) => i.difficulty === 'All')?.count ?? 0;
  return {
    source: 'leetcode',
    username: u.username,
    rank: `#${u.profile?.ranking ?? '—'}`,
    solved: total,
    streak: 0,
    byLanguage: items
      .filter((i) => i.difficulty !== 'All')
      .map((i) => ({ language: i.difficulty, solved: i.count })),
    weekly: [],
  };
}

function demoCoding(): CodingStats[] {
  return [
    {
      source: 'leetcode',
      username: 'demo',
      rank: '#82,431',
      solved: 247,
      streak: 14,
      byLanguage: [
        { language: 'Easy', solved: 120 },
        { language: 'Medium', solved: 105 },
        { language: 'Hard', solved: 22 },
      ],
      weekly: Array.from({ length: 7 }).map((_, i) => ({
        date: new Date(Date.now() - (6 - i) * 86400e3).toISOString().slice(0, 10),
        solved: 1 + Math.floor(Math.random() * 4),
      })),
    },
    {
      source: 'codewars',
      username: 'demo',
      rank: '3 kyu',
      solved: 482,
      streak: 9,
      byLanguage: [
        { language: 'JavaScript', solved: 180 },
        { language: 'TypeScript', solved: 95 },
        { language: 'Python', solved: 142 },
        { language: 'Rust', solved: 65 },
      ],
      weekly: [],
    },
  ];
}

export async function GET() {
  const stats = (
    await Promise.all([fetchLeetcode(ENV.leetcode.username), fetchCodewars(ENV.codewars.username)])
  ).filter((x): x is CodingStats => Boolean(x));
  if (!stats.length) return NextResponse.json({ demo: true, stats: demoCoding() });
  return NextResponse.json({ demo: false, stats });
}
