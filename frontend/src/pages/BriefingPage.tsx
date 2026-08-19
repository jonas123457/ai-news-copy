import { ArrowLeft, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { BriefingArchive } from '@/components/briefing/BriefingArchive';
import { FadeIn } from '@/components/fx/FadeIn';
import { SpotlightCard } from '@/components/fx/SpotlightCard';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { apiJson, downloadBriefing } from '@/lib/api';
import { Briefing, BriefingSummary } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

export function BriefingListPage() {
  const [items, setItems] = useState<BriefingSummary[]>([]);

  useEffect(() => {
    apiJson<{ items: BriefingSummary[] }>('/api/briefings')
      .then((data) => setItems(data.items))
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Could not load archive'));
  }, []);

  return (
    <FadeIn>
      <SectionHeader
        eyebrow="History"
        title="Briefing archive"
        description="Previous Friday Tech Talk decks and summaries."
      />
      <BriefingArchive items={items} hideHeader />
    </FadeIn>
  );
}

export function BriefingPage() {
  const { id } = useParams();
  const [briefing, setBriefing] = useState<Briefing | null>(null);

  useEffect(() => {
    if (!id) return;
    apiJson<Briefing>(`/api/briefings/${id}`)
      .then(setBriefing)
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Briefing not found'));
  }, [id]);

  if (!briefing) return <Skeleton className="mx-auto h-80 max-w-3xl" />;

  return (
    <FadeIn>
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[14px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Hub
        </Link>
        <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{briefing.week}</p>
        <h1 className="mt-3 text-[40px] font-semibold leading-[1.12] tracking-tight sm:text-[48px]">{briefing.title}</h1>
        <p className="mt-4 text-[21px] leading-relaxed text-muted-foreground">{briefing.theme}</p>
        <p className="mt-3 text-[13px] text-muted-foreground">{formatDateTime(briefing.generatedAt)}</p>
        <Button className="mt-8" onClick={() => downloadBriefing(briefing.id, briefing.week)}>
          <Download className="h-4 w-4" />
          Download PowerPoint
        </Button>
        {briefing.weeklySummary ? (
          <SpotlightCard className="mt-10">
            <div className="p-7">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Weekly summary</p>
              <p className="mt-3 text-[17px] leading-relaxed">{briefing.weeklySummary}</p>
            </div>
          </SpotlightCard>
        ) : null}
        {briefing.discussionPrompt ? (
          <SpotlightCard className="mt-4">
            <div className="p-7">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Discussion</p>
              <p className="mt-3 text-[21px] font-medium tracking-tight">{briefing.discussionPrompt}</p>
              {briefing.watchNext ? (
                <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{briefing.watchNext}</p>
              ) : null}
            </div>
          </SpotlightCard>
        ) : null}
        <section className="mt-12 space-y-4">
          <h2 className="text-[28px] font-semibold tracking-tight">Stories in this deck</h2>
          <ol className="space-y-3">
            {(briefing.articles || []).map((article, index) => (
              <li key={article.id}>
                <SpotlightCard>
                  <div className="p-5">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {index + 1} · {article.category}
                    </p>
                    <Link to={`/articles/${article.id}`} className="mt-2 block text-[18px] font-semibold tracking-tight hover:text-primary">
                      {article.title}
                    </Link>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                      {article.whyItMatters || article.summary}
                    </p>
                  </div>
                </SpotlightCard>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </FadeIn>
  );
}
