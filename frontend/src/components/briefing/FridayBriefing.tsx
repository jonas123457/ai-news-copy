import { Download, Sparkles } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { SpotlightCard } from '@/components/fx/SpotlightCard';
import { Button } from '@/components/ui/button';
import { apiJson, downloadBriefing } from '@/lib/api';
import { Article, Briefing, BriefingSummary } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

export function FridayBriefing({
  preview,
  latest,
  onGenerated,
}: {
  preview: Article[];
  latest: BriefingSummary | null;
  onGenerated: () => void;
}) {
  const [busy, setBusy] = useState(false);

  async function generate() {
    setBusy(true);
    try {
      const result = await apiJson<{ briefing: Briefing }>('/api/briefings/generate', { method: 'POST' });
      toast.success('Friday briefing ready');
      await downloadBriefing(result.briefing.id, result.briefing.week);
      onGenerated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not generate briefing');
    } finally {
      setBusy(false);
    }
  }

  async function downloadLatest() {
    if (!latest) return;
    try {
      await downloadBriefing(latest.id, latest.week);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Download failed');
    }
  }

  return (
    <SpotlightCard className="overflow-hidden bg-foreground text-background dark:bg-card dark:text-foreground">
      <div className="p-7 sm:p-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-background/55 dark:text-muted-foreground">
          Friday Tech Talk
        </p>
        <h3 className="mt-3 text-[28px] font-semibold tracking-tight">Five minutes. One deck.</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-background/70 dark:text-muted-foreground">
          Highest-ranked stories from the last seven days, with speaker notes and a discussion close.
        </p>
        <ol className="mt-6 space-y-3">
          {preview.slice(0, 5).map((article, index) => (
            <li key={article.id} className="flex gap-3 text-[14px] leading-snug">
              <span className="w-5 tabular-nums text-background/45 dark:text-muted-foreground">{index + 1}</span>
              <span>
                <Link to={`/articles/${article.id}`} className="font-medium hover:underline">
                  {article.title}
                </Link>
                <span className="mt-0.5 block text-[12px] text-background/50 dark:text-muted-foreground">
                  {article.source}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button
            onClick={generate}
            disabled={busy || preview.length < 3}
            className="bg-background text-foreground hover:bg-background/90 dark:bg-primary dark:text-primary-foreground"
          >
            <Sparkles className="h-4 w-4" />
            {busy ? 'Generating…' : 'Generate briefing'}
          </Button>
          <Button
            variant="outline"
            onClick={downloadLatest}
            disabled={!latest}
            className="border-background/20 bg-transparent text-background hover:bg-background/10 dark:border-border dark:text-foreground"
          >
            <Download className="h-4 w-4" />
            Latest deck
          </Button>
        </div>
        <p className="mt-4 text-[12px] text-background/50 dark:text-muted-foreground">
          {latest
            ? `Latest: ${latest.week} · ${formatDateTime(latest.generatedAt)}`
            : 'No briefing generated yet.'}
        </p>
      </div>
    </SpotlightCard>
  );
}
