import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FridayBriefing } from '@/components/briefing/FridayBriefing';
import { BriefingArchive } from '@/components/briefing/BriefingArchive';
import { FadeIn } from '@/components/fx/FadeIn';
import { GradientText } from '@/components/fx/GradientText';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { ArticleCard } from '@/components/news/ArticleCard';
import { NewsFeed } from '@/components/news/NewsFeed';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { apiJson } from '@/lib/api';
import { LandingData } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

export function HomePage() {
  const [data, setData] = useState<LandingData | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const landing = await apiJson<LandingData>('/api/landing');
    setData(landing);
  }, []);

  useEffect(() => {
    load().catch((err) => {
      toast.error(err instanceof Error ? err.message : 'Could not load the hub');
    });
  }, [load]);

  async function refreshNews() {
    setRefreshing(true);
    try {
      await apiJson('/api/pipeline/run', { method: 'POST' });
      await load();
      toast.success('News pipeline finished');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Pipeline failed');
    } finally {
      setRefreshing(false);
    }
  }

  if (!data) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-40 w-full" />
        <div className="grid gap-4 lg:grid-cols-5">
          <Skeleton className="h-80 lg:col-span-3" />
          <Skeleton className="h-80 lg:col-span-2" />
        </div>
      </div>
    );
  }

  const featured = data.thisWeek[0];
  const supporting = data.thisWeek.slice(1, 3);

  return (
    <div className="space-y-24">
      <section aria-labelledby="week-heading">
        <FadeIn>
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            <GradientText>Strategic intelligence · This week</GradientText>
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 id="week-heading" className="max-w-xl text-[52px] font-semibold leading-[1.02] tracking-tight sm:text-[72px]">
              {data.week}
            </h1>
            <div className="text-left sm:text-right">
              <p className="text-[13px] text-muted-foreground">Updated {formatDateTime(data.lastUpdated)}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={refreshNews} disabled={refreshing}>
                {refreshing ? 'Refreshing…' : 'Refresh news'}
              </Button>
            </div>
          </div>
            <p className="mt-6 max-w-3xl text-[19px] leading-relaxed text-muted-foreground sm:text-[21px]">
            {data.weeklySummary || 'Ranked developments from labs, research, engineering, enterprise, regulation, and healthcare AI.'}
          </p>
        </FadeIn>

        <div className="mt-12 grid gap-4 lg:grid-cols-5">
          {featured ? (
            <FadeIn className="lg:col-span-3" delay={0.08}>
              <ArticleCard article={featured} featured />
            </FadeIn>
          ) : null}
          <div className="grid gap-4 lg:col-span-2">
            {supporting.map((article, index) => (
              <FadeIn key={article.id} delay={0.12 + index * 0.06}>
                <ArticleCard article={article} compact />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="grid items-start gap-8 lg:grid-cols-5" aria-labelledby="top-heading">
        <div className="lg:col-span-3">
          <SectionHeader
            id="top-heading"
            eyebrow="Ranked"
            title="Top stories"
            description="Highest-ranked developments from the last two weeks."
          />
          <div className="grid gap-4">
            {data.topStories.map((article, index) => (
              <FadeIn key={article.id} delay={Math.min(index * 0.05, 0.2)}>
                <ArticleCard article={article} />
              </FadeIn>
            ))}
          </div>
        </div>
        <FadeIn className="lg:col-span-2 lg:sticky lg:top-24" delay={0.1}>
          <FridayBriefing
            preview={data.thisWeek.length ? data.thisWeek : data.topStories}
            latest={data.latestBriefing}
            onGenerated={() => { load().catch(() => undefined); }}
          />
        </FadeIn>
      </section>

      <NewsFeed initialItems={data.latest} />
      <BriefingArchive items={data.archive} />
    </div>
  );
}
