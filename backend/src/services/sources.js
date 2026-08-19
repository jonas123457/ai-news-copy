/**
 * Curated source catalog. Quality over quantity.
 * Fetching is RSS-only. LinkedIn is a documented future path (whitelist only, no scrape).
 * Internal sources are marked INTERNAL and not fetched in this MVP.
 */
const { TIER_TO_SOURCE_TYPE, TIER_TO_CATEGORY } = require('./taxonomy');

const SOURCES = [
  // Tier 1 — AI Labs
  { name: 'OpenAI', tier: 1, rssUrl: 'https://openai.com/news/rss.xml' },
  { name: 'Anthropic', tier: 1, rssUrl: 'https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/anthropic.xml' },
  { name: 'Google DeepMind', tier: 1, rssUrl: 'https://deepmind.google/blog/rss.xml' },
  { name: 'Google AI', tier: 1, rssUrl: 'https://blog.google/technology/ai/rss/' },
  { name: 'Microsoft AI', tier: 1, rssUrl: 'https://blogs.microsoft.com/ai/feed/' },
  { name: 'Meta AI', tier: 1, rssUrl: 'https://ai.meta.com/blog/rss/' },
  { name: 'xAI', tier: 1, rssUrl: null },
  { name: 'Mistral', tier: 1, rssUrl: 'https://mistral.ai/news/rss.xml' },
  { name: 'Cohere', tier: 1, rssUrl: 'https://cohere.com/blog/rss.xml' },
  { name: 'AI2', tier: 1, rssUrl: 'https://allenai.org/feed.xml' },

  // Tier 2 — Research
  { name: 'Stanford HAI', tier: 2, rssUrl: 'https://hai.stanford.edu/news/rss.xml' },
  { name: 'MIT News — AI', tier: 2, rssUrl: 'https://news.mit.edu/rss/topic/artificial-intelligence2' },
  { name: 'Berkeley BAIR', tier: 2, rssUrl: 'https://bair.berkeley.edu/blog/feed.xml' },
  { name: 'CMU', tier: 2, rssUrl: 'https://www.cmu.edu/news/rss.xml' },
  { name: 'Oxford', tier: 2, rssUrl: null },
  { name: 'Cambridge', tier: 2, rssUrl: null },
  { name: 'ETH Zurich', tier: 2, rssUrl: 'https://ethz.ch/en/news-and-events/eth-news/news.rss.html' },
  { name: 'arXiv cs.AI', tier: 2, rssUrl: 'https://rss.arxiv.org/rss/cs.AI' },
  { name: 'arXiv cs.LG', tier: 2, rssUrl: 'https://rss.arxiv.org/rss/cs.LG' },
  { name: 'Papers With Code', tier: 2, rssUrl: 'https://paperswithcode.com/latest/rss' },

  // Tier 3 — AI Engineering
  { name: 'Hugging Face', tier: 3, rssUrl: 'https://huggingface.co/blog/feed.xml' },
  { name: 'LangChain', tier: 3, rssUrl: 'https://blog.langchain.dev/rss/' },
  { name: 'Vercel AI', tier: 3, rssUrl: 'https://vercel.com/atom' },
  { name: 'OpenRouter', tier: 3, rssUrl: 'https://openrouter.ai/blog/rss.xml' },
  { name: 'Replicate', tier: 3, rssUrl: 'https://replicate.com/blog/rss' },
  { name: 'GitHub Changelog', tier: 3, rssUrl: 'https://github.blog/changelog/feed/' },

  // Tier 4 — Enterprise AI
  { name: 'Microsoft Source', tier: 4, rssUrl: 'https://news.microsoft.com/source/feed/' },
  { name: 'Salesforce', tier: 4, rssUrl: 'https://www.salesforce.com/news/feed/' },
  { name: 'SAP News', tier: 4, rssUrl: 'https://news.sap.com/feed/' },
  { name: 'ServiceNow', tier: 4, rssUrl: 'https://www.servicenow.com/blogs/feed' },
  { name: 'Gartner', tier: 4, rssUrl: 'https://www.gartner.com/en/newsroom/rss' },
  { name: 'McKinsey', tier: 4, rssUrl: 'https://www.mckinsey.com/capabilities/quantumblack/rss' },
  { name: 'Deloitte Insights', tier: 4, rssUrl: 'https://www2.deloitte.com/us/en/insights/rss.html' },
  { name: 'Accenture', tier: 4, rssUrl: 'https://newsroom.accenture.com/rss/news.xml' },

  // Tier 5 — Regulation
  { name: 'European Commission — Digital', tier: 5, rssUrl: 'https://digital-strategy.ec.europa.eu/en/news/rss.xml' },
  { name: 'NIST', tier: 5, rssUrl: 'https://www.nist.gov/news-events/news/rss.xml' },
  { name: 'FTC', tier: 5, rssUrl: 'https://www.ftc.gov/feeds/press-release.xml' },
  { name: 'OECD AI', tier: 5, rssUrl: 'https://oecd.ai/en/wonk/feed' },
  { name: 'UNESCO', tier: 5, rssUrl: 'https://www.unesco.org/en/articles/rss.xml' },

  // Tier 6 — Safety & Security
  { name: 'Anthropic News', tier: 6, rssUrl: 'https://www.anthropic.com/news/rss.xml' },
  { name: 'CISA', tier: 6, rssUrl: 'https://www.cisa.gov/news.xml' },
  { name: 'ENISA', tier: 6, rssUrl: 'https://www.enisa.europa.eu/rss' },
  { name: 'Frontier Model Forum', tier: 6, rssUrl: null },

  // Tier 7 — Healthcare & Pharma AI
  { name: 'Nature Medicine', tier: 7, rssUrl: 'https://www.nature.com/nm.rss' },
  { name: 'Nature Biotechnology', tier: 7, rssUrl: 'https://www.nature.com/nbt.rss' },
  { name: 'Lancet Digital Health', tier: 7, rssUrl: 'https://www.thelancet.com/rssfeed/landig_current.xml' },
  { name: 'FDA', tier: 7, rssUrl: 'https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/press-releases/rss.xml' },
  { name: 'EMA', tier: 7, rssUrl: 'https://www.ema.europa.eu/en/news.xml' },

  // Tier 8 — Internal (future)
  { name: 'SharePoint', tier: 8, rssUrl: null, internal: true },
  { name: 'Internal newsletters', tier: 8, rssUrl: null, internal: true },
  { name: 'AI communities', tier: 8, rssUrl: null, internal: true },

  // Tier 9 — Thought leaders via their own blogs (no LinkedIn scrape)
  { name: 'The Batch (Andrew Ng)', tier: 9, rssUrl: 'https://www.deeplearning.ai/the-batch/feed/' },
  { name: 'One Useful Thing (Ethan Mollick)', tier: 9, rssUrl: 'https://www.oneusefulthing.org/feed' },

  // Tier 10 — Conferences
  { name: 'NeurIPS', tier: 10, rssUrl: 'https://blog.neurips.cc/feed/' },
  { name: 'ICML', tier: 10, rssUrl: null },
  { name: 'ICLR', tier: 10, rssUrl: null },
  { name: 'NVIDIA Blog', tier: 10, rssUrl: 'https://blogs.nvidia.com/blog/category/generative-ai/feed/' },
  { name: 'AWS News', tier: 10, rssUrl: 'https://aws.amazon.com/blogs/machine-learning/feed/' }
];

function enrichSource(source) {
  return {
    ...source,
    sourceType: TIER_TO_SOURCE_TYPE[source.tier],
    defaultCategory: TIER_TO_CATEGORY[source.tier],
    isInternal: Boolean(source.internal)
  };
}

function listSources() {
  return SOURCES.map(enrichSource);
}

function fetchableSources() {
  return listSources().filter((s) => s.rssUrl && !s.isInternal);
}

module.exports = { SOURCES, listSources, fetchableSources };
