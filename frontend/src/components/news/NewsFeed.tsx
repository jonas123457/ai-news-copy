import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FadeIn } from '@/components/fx/FadeIn';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { ArticleCard } from '@/components/news/ArticleCard';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { apiJson } from '@/lib/api';
import { Article, ArticleList } from '@/lib/types';

const FALLBACK_CATEGORIES = [
  'AI Labs',
  'Research',
  'Engineering',
  'Enterprise',
  'Regulation',
  'Safety & Security',
  'Healthcare & Pharma',
  'Internal',
  'Thought Leadership',
  'Conferences',
];

export function NewsFeed({ initialItems }: { initialItems: Article[] }) {
  const [items, setItems] = useState(initialItems);
  const [total, setTotal] = useState(initialItems.length);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [source, setSource] = useState('');
  const [sortBy, setSortBy] = useState('strategic');
  const [action, setAction] = useState('');
  const [minScore, setMinScore] = useState('');
  const [loading, setLoading] = useState(false);
  const [sources, setSources] = useState<string[]>([]);

  useEffect(() => {
    apiJson<{ sources: Array<{ source: string }> }>('/api/articles/sources')
      .then((data) => setSources(data.sources.map((row) => row.source)))
      .catch(() => undefined);
  }, []);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category) params.set('category', category);
    if (source) params.set('source', source);
    params.set('sortBy', sortBy);
    if (action) params.set('action', action);
    if (minScore) params.set('minScore', minScore);
    params.set('pageSize', '20');
    return params.toString();
  }, [q, category, source, sortBy, action, minScore]);

  async function applyFilters(event?: FormEvent) {
    event?.preventDefault();
    setLoading(true);
    try {
      const data = await apiJson<ArticleList>(`/api/articles?${queryString}`);
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not load news');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section aria-labelledby="latest-heading">
      <SectionHeader
        id="latest-heading"
        eyebrow="Strategic intelligence"
        title="What matters for the team"
        description="Ranked by enterprise applicability, business impact, strategic relevance, governance, and innovation."
      />
      <form onSubmit={applyFilters} className="mb-8 grid gap-3 md:grid-cols-12">
        <div className="md:col-span-4">
          <label htmlFor="search" className="sr-only">Search</label>
          <Input
            id="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search titles, summaries, sources"
          />
        </div>
        <Select className="md:col-span-2" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {FALLBACK_CATEGORIES.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </Select>
        <Select className="md:col-span-2" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Source">
          <option value="">All sources</option>
          {sources.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </Select>
        <Select className="md:col-span-2" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort">
          <option value="strategic">Strategic relevance</option>
          <option value="recent">Newest</option>
          <option value="score">Highest ranked</option>
          <option value="discussion">Discussion value</option>
        </Select>
        <Select className="md:col-span-2" value={action} onChange={(e) => setAction(e.target.value)} aria-label="Recommended action">
          <option value="">Any action</option>
          <option value="Strategic Priority">Strategic Priority</option>
          <option value="Pilot">Pilot</option>
          <option value="Investigate">Investigate</option>
          <option value="Discuss">Discuss</option>
          <option value="Monitor">Monitor</option>
        </Select>
        <Input className="md:col-span-2" type="number" min="0" max="100" placeholder="Min score" value={minScore} onChange={(e) => setMinScore(e.target.value)} aria-label="Minimum strategic score" />
        <Button type="submit" disabled={loading} className="md:col-span-2">
          {loading ? 'Filtering…' : 'Apply'}
        </Button>
      </form>
      <p className="mb-5 text-[13px] text-muted-foreground">{total} stories</p>
      <div className="grid gap-4">
        {items.map((article, index) => (
          <FadeIn key={article.id} delay={Math.min(index * 0.04, 0.24)}>
            <ArticleCard article={article} />
          </FadeIn>
        ))}
        {items.length === 0 ? (
          <p className="text-[15px] text-muted-foreground">No stories match these filters.</p>
        ) : null}
      </div>
    </section>
  );
}
