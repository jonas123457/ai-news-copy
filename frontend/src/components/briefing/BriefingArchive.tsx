import { Link } from 'react-router-dom';
import { FadeIn } from '@/components/fx/FadeIn';
import { SpotlightCard } from '@/components/fx/SpotlightCard';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { BriefingSummary } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

export function BriefingArchive({ items, hideHeader = false }: { items: BriefingSummary[]; hideHeader?: boolean }) {
  return (
    <section aria-labelledby="archive-heading">
      {hideHeader ? null : (
        <SectionHeader
          id="archive-heading"
          eyebrow="History"
          title="Briefing archive"
          description="Previous presentations and weekly summaries."
        />
      )}
      {items.length === 0 ? (
        <p className="text-[15px] text-muted-foreground">Generate a Friday briefing to start the archive.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item, index) => (
            <FadeIn key={item.id} delay={Math.min(index * 0.05, 0.2)}>
              <SpotlightCard>
                <Link to={`/briefings/${item.id}`} className="block p-6">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{item.week}</p>
                  <h3 className="mt-2 text-[19px] font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{item.theme}</p>
                  <p className="mt-4 text-[13px] text-muted-foreground">{formatDateTime(item.generatedAt)}</p>
                </Link>
              </SpotlightCard>
            </FadeIn>
          ))}
        </div>
      )}
    </section>
  );
}
