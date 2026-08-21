import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SpotlightCard } from '@/components/fx/SpotlightCard';
import { Badge } from '@/components/ui/badge';
import { Article } from '@/lib/types';
import { cn, formatDate, scoreLabel } from '@/lib/utils';

export function ArticleCard({
  article,
  featured = false,
  compact = false,
}: {
  article: Article;
  featured?: boolean;
  compact?: boolean;
}) {
  return (
    <SpotlightCard className={cn('h-full', featured && 'min-h-[280px]')}>
      <div className={cn('flex h-full flex-col', featured ? 'p-7 sm:p-8' : 'p-6')}>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{article.category}</Badge>
          {article.recommendedAction === 'Strategic Priority' ? <Badge className="bg-primary text-primary-foreground">Strategic Priority</Badge> : null}
          {article.recommendedAction === 'Pilot' ? <Badge className="bg-emerald-600 text-white">Pilot Candidate</Badge> : null}
          {article.governanceImpactScore >= 70 ? <Badge className="bg-amber-500 text-black">Governance Alert</Badge> : null}

          {article.isInternal ? (
            <Badge className="bg-foreground text-background">Internal</Badge>
          ) : null}
          <span className="text-[13px] text-muted-foreground">
            {article.source} · {formatDate(article.publishedAt)}
          </span>
        </div>
        <Link
          to={`/articles/${article.id}`}
          className={cn(
            'mt-4 font-semibold tracking-tight text-foreground transition-colors hover:text-primary',
            featured ? 'text-[28px] leading-[1.15] sm:text-[32px]' : 'text-[19px] leading-snug',
          )}
        >
          {article.title}
        </Link>
        {!compact ? (
          <p className={cn('mt-3 leading-relaxed text-muted-foreground', featured ? 'text-[17px]' : 'text-[15px]')}>
            {article.summary}
          </p>
        ) : null}
        {article.whyItMatters && !compact ? (
          <p className="mt-auto border-l border-primary/40 pt-4 pl-4 text-[15px] leading-relaxed">
            <span className="font-medium text-foreground">Why it matters. </span>
            <span className="text-muted-foreground">{article.whyItMatters}</span>
          </p>
        ) : (
          <div className="mt-auto" />
        )}
        <div className="mt-5 flex items-center justify-between text-[13px] text-muted-foreground">
          <span className="tabular-nums">Digital Disruption {scoreLabel(article.digitalDisruptionScore)}</span>
          <a
            href={article.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            Source
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </SpotlightCard>
  );
}
