import { NextResponse } from 'next/server';
import { ENV, DEMO_MODE } from '@/lib/api-config';
import {
  fetchAssignedIssues,
  fetchCommitActivity,
  fetchContributionApprox,
  fetchOpenPRs,
  fetchReviewRequested,
  fetchUserRepos,
} from '@/lib/github';
import {
  demoCommitActivity,
  demoContributions,
  demoIssues,
  demoPRs,
  demoRepos,
} from '@/lib/github-demo';

export const revalidate = 120;

export async function GET() {
  if (DEMO_MODE) {
    return NextResponse.json({
      demo: true,
      login: 'octocat',
      prs: demoPRs(),
      reviewRequested: demoPRs().filter((p) => p.reviewRequested),
      issues: demoIssues(),
      repos: demoRepos(),
      commitActivity: demoCommitActivity(),
      contributions: demoContributions(),
    });
  }

  const { login, token } = ENV.github;
  try {
    const [prs, reviewRequested, issues, repos, commitActivity, contributions] = await Promise.all([
      fetchOpenPRs(login, token),
      fetchReviewRequested(login, token),
      fetchAssignedIssues(login, token),
      fetchUserRepos(login, token),
      fetchCommitActivity(login, token),
      fetchContributionApprox(login, token),
    ]);
    return NextResponse.json({
      demo: false,
      login,
      prs,
      reviewRequested,
      issues,
      repos,
      commitActivity,
      contributions,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'github fetch failed', demo: true },
      { status: 502 },
    );
  }
}
