import { LayoutDashboard } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import {
  CommitActivityCard,
  FxCard,
  FocusTodayCard,
  GithubOverviewTiles,
  PRsPreview,
  ReadingFeedPreview,
  WeatherCard,
} from '@/features/dashboard/widgets';
import { StreakCard } from '@/features/dashboard/streak-card';

export default function HomePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Добро пожаловать в DevMetrics"
        description="Здесь вся ваша активность: GitHub, фокус-время, задачи, погода, лента, курсы."
        icon={<LayoutDashboard className="h-6 w-6 text-primary" />}
      />

      <StreakCard />

      <GithubOverviewTiles />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CommitActivityCard />
        </div>
        <FocusTodayCard />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <PRsPreview />
        <ReadingFeedPreview />
        <div className="grid gap-4">
          <WeatherCard />
          <FxCard />
        </div>
      </div>
    </div>
  );
}
