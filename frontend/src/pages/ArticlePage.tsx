import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FadeIn } from '@/components/fx/FadeIn';
import { SpotlightCard } from '@/components/fx/SpotlightCard';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiJson } from '@/lib/api';
import { Article } from '@/lib/types';
import { formatDate, scoreLabel } from '@/lib/utils';

export function ArticlePage() {
  const { id } = useParams();
  const [article, setArticle] = useState<Article | null>(null);

  useEffect(() => {
    if (!id) return;
    apiJson<Article>(`/api/articles/${id}`)
      .then(setArticle)
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Article not found'));
  }, [id]);

  if (!article) {
    return <Skeleton className="mx-auto h-80 max-w-3xl" />;
  }

  return (
    <FadeIn>
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[14px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Hub
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <Badge>{article.category}</Badge>
          {article.isInternal ? <Badge className="bg-foreground text-background">Internal</Badge> : null}
          <Badge className={article.digitalDisruptionScore >= 70 ? 'bg-primary text-primary-foreground' : ''}>{article.recommendedAction}</Badge>
          {article.categoryTags.slice(0, 3).map((tag) => <Badge key={tag}>{tag}</Badge>)}
          <span className="text-[15px] text-muted-foreground">{article.source} · {formatDate(article.publishedAt)}</span>
        </div>
        <h1 className="mt-5 text-[40px] font-semibold leading-[1.12] tracking-tight sm:text-[48px]">{article.title}</h1>
        <p className="mt-6 text-[21px] leading-relaxed text-muted-foreground">{article.executiveSummary || article.summary}</p>
        {article.whyItMatters ? (
          <SpotlightCard className="mt-10">
            <div className="p-7">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Why does this matter for our team?</p>
              <p className="mt-3 text-[19px] leading-relaxed">{article.whyItMatters}</p>
            </div>
          </SpotlightCard>
        ) : null}
        <dl className="mt-8 grid grid-cols-2 gap-3">
          {[
            ['Digital disruption', article.digitalDisruptionScore],
            ['Confidence', article.confidenceScore],
          ].map(([label, value]) => (
            <SpotlightCard key={String(label)}>
              <div className="p-4">
                <dt className="text-[12px] text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-[28px] font-semibold tracking-tight tabular-nums">{scoreLabel(Number(value))}</dd>
              </div>
            </SpotlightCard>
          ))}
        </dl>
        {article.businessOpportunity ? <SpotlightCard className="mt-8"><div className="p-7"><p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Business opportunity</p><p className="mt-3 leading-relaxed">{article.businessOpportunity}</p></div></SpotlightCard> : null}
        {article.executiveTakeaway ? <p className="mt-8 border-l-2 border-primary pl-4 text-[18px] font-medium leading-relaxed">{article.executiveTakeaway}</p> : null}
        <a
          href={article.url}
          target="_blank"
          rel="noreferrer"
          className="mt-10 inline-flex items-center gap-1 text-[15px] font-medium text-primary hover:underline"
        >
          Read the original source
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </article>
    </FadeIn>
  );
}
