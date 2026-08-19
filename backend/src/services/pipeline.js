const Parser = require('rss-parser');
const { fetchableSources, listSources } = require('./sources');
const { heuristicScores, mergeLlmScores, sourceCredibility, finalScore } = require('./scoring');
const { callLLM, isConfigured, parseJsonFromLlm } = require('./llm');
const { CATEGORIES } = require('./taxonomy');
const { excerpt, normalizeUrl, stripTags, titleKey, isoWeekId } = require('./text');
const { SEED_ARTICLES } = require('./seed');
const { mapArticle } = require('../db');

const parser = new Parser({
  timeout: 8000,
  headers: { 'User-Agent': 'AI-News-Hub/1.0 (internal aggregator)' },
  maxRedirects: 3
});

const MAX_ITEMS_PER_FEED = 6;
const MAX_NEW_ARTICLES_PER_RUN = 18;
const MAX_AGE_DAYS = 21;

let running = false;

async function mapLimit(items, limit, fn) {
  const results = [];
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await fn(items[current]);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

function isRecent(date) {
  if (!date) return false;
  const ageMs = Date.now() - new Date(date).getTime();
  return ageMs >= 0 && ageMs <= MAX_AGE_DAYS * 24 * 3600 * 1000;
}

function looksLikeAi(title, content, source) {
  if (source.tier <= 3 || source.tier === 6 || source.tier === 9) return true;
  const hay = `${title} ${content}`.toLowerCase();
  return /(ai|artificial intelligence|machine learning|llm|foundation model|agent|generative)/i.test(hay);
}

async function fetchFeed(source) {
  try {
    const feed = await parser.parseURL(source.rssUrl);
    return (feed.items || []).slice(0, MAX_ITEMS_PER_FEED).map((item) => {
      const publishedAt = item.isoDate || item.pubDate || new Date().toISOString();
      const content = stripTags(item.contentSnippet || item.content || item.summary || '');
      return {
        title: stripTags(item.title || '').slice(0, 500),
        url: normalizeUrl(item.link || item.guid || ''),
        imageUrl: item.enclosure?.url || null,
        publishedAt: new Date(publishedAt),
        content,
        source
      };
    }).filter((item) => item.title && item.url && isRecent(item.publishedAt) && looksLikeAi(item.title, item.content, source));
  } catch (err) {
    console.warn(`[pipeline] Feed skipped: ${source.name}`);
    return [];
  }
}

async function enrichWithLlm(item, base) {
  if (!isConfigured()) {
    return {
      summary: excerpt(item.content || item.title, 420),
      whyItMatters: `This ${item.source.defaultCategory.toLowerCase()} update from ${item.source.name} is worth a closer look for teams deciding what to adopt, govern, or watch this week.`,
      category: item.source.defaultCategory,
      scores: base
    };
  }

  const prompt = [
    `Title: ${item.title}`,
    `Source: ${item.source.name} (${item.source.sourceType})`,
    `Content: ${excerpt(item.content, 1200)}`,
    '',
    'Return JSON only with keys:',
    'summary (2 sentences, factual),',
    'whyItMatters (1-2 sentences, why an enterprise AI team should care),',
    `category (one of: ${CATEGORIES.join(', ')}),`,
    'impact (0-10), relevance (0-10), discussion (0-10).'
  ].join('\n');

  try {
    const raw = await callLLM(prompt, {
      systemPrompt: 'You curate an internal AI news brief. Be precise, non-hype, and JSON-only.',
      maxTokens: 500,
      temperature: 0.2
    });
    const parsed = parseJsonFromLlm(raw);
    if (!parsed) {
      return {
        summary: excerpt(item.content || item.title, 420),
        whyItMatters: `This ${item.source.defaultCategory.toLowerCase()} update from ${item.source.name} may change how teams evaluate or govern AI.`,
        category: item.source.defaultCategory,
        scores: base
      };
    }
    const category = CATEGORIES.includes(parsed.category)
      ? parsed.category
      : item.source.defaultCategory;
    return {
      summary: excerpt(parsed.summary || item.content || item.title, 600),
      whyItMatters: excerpt(parsed.whyItMatters || parsed.why_it_matters || '', 500),
      category,
      scores: mergeLlmScores(base, parsed)
    };
  } catch {
    return {
      summary: excerpt(item.content || item.title, 420),
      whyItMatters: `This ${item.source.defaultCategory.toLowerCase()} update from ${item.source.name} may change how teams evaluate or govern AI.`,
      category: item.source.defaultCategory,
      scores: base
    };
  }
}

async function insertArticle(pool, article) {
  const result = await pool.query(
    `INSERT INTO articles (
        title, source, source_type, source_tier, url, image_url, published_at,
        summary, why_it_matters, category, credibility_score, relevance_score,
        discussion_score, impact_score, final_score, is_internal, is_seed
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17
      )
      ON CONFLICT (url) DO NOTHING
      RETURNING *`,
    [
      article.title,
      article.source,
      article.sourceType,
      article.sourceTier,
      article.url,
      article.imageUrl,
      article.publishedAt,
      article.summary,
      article.whyItMatters,
      article.category,
      article.credibilityScore,
      article.relevanceScore,
      article.discussionScore,
      article.impactScore,
      article.finalScore,
      article.isInternal,
      article.isSeed || false
    ]
  );
  return result.rows[0] ? mapArticle(result.rows[0]) : null;
}

async function seedIfEmpty(pool) {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM articles');
  if (rows[0].count > 0) return 0;

  let stored = 0;
  for (const item of SEED_ARTICLES) {
    const credibilityScore = sourceCredibility(item.sourceType);
    const scores = {
      credibilityScore,
      impactScore: item.impactScore,
      relevanceScore: item.relevanceScore,
      discussionScore: item.discussionScore,
      finalScore: finalScore({
        credibilityScore,
        impactScore: item.impactScore,
        relevanceScore: item.relevanceScore,
        discussionScore: item.discussionScore
      })
    };
    const created = await insertArticle(pool, {
      title: item.title,
      source: item.source,
      sourceType: item.sourceType,
      sourceTier: item.sourceTier,
      url: item.url,
      imageUrl: null,
      publishedAt: item.publishedAt,
      summary: item.summary,
      whyItMatters: item.whyItMatters,
      category: item.category,
      ...scores,
      isInternal: false,
      isSeed: true
    });
    if (created) stored += 1;
  }
  return stored;
}

async function refreshWeeklySummary(pool) {
  const week = isoWeekId();
  const { rows } = await pool.query(
    `SELECT title, source, summary, why_it_matters, category, final_score
     FROM articles
     WHERE published_at >= NOW() - INTERVAL '7 days'
     ORDER BY final_score DESC, published_at DESC
     LIMIT 8`
  );
  if (rows.length === 0) return null;

  let summary;
  if (isConfigured()) {
    const digest = rows.map((r, i) => `${i + 1}. ${r.title} (${r.source}) — ${r.summary}`).join('\n');
    summary = await callLLM(
      `Write a 120-word weekly briefing paragraph for employees. No hype. Cover the pattern across these stories:\n${digest}`,
      {
        systemPrompt: 'You write crisp internal AI week notes for a professional audience.',
        maxTokens: 280,
        temperature: 0.3
      }
    );
  } else {
    const top = rows.slice(0, 3).map((r) => r.title).join('; ');
    summary = `This week’s highest-ranked developments: ${top}. The through-line is how quickly evaluation, governance, and production operations are catching up with model releases.`;
  }

  await pool.query(
    `INSERT INTO weekly_summaries (week, summary)
     VALUES ($1, $2)
     ON CONFLICT (week) DO UPDATE SET summary = EXCLUDED.summary, generated_at = NOW()`,
    [week, excerpt(summary, 1200)]
  );
  return summary;
}

async function runPipeline(pool) {
  if (running) {
    return { status: 'busy', message: 'A pipeline run is already in progress' };
  }
  running = true;

  const run = await pool.query(
    `INSERT INTO pipeline_runs (status) VALUES ('running') RETURNING id`
  );
  const runId = run.rows[0].id;

  let fetched = 0;
  let stored = 0;

  try {
    const seeded = await seedIfEmpty(pool);
    stored += seeded;

    const sources = fetchableSources();
    const feedResults = await mapLimit(sources, 6, fetchFeed);
    const collected = feedResults.flat();
    fetched += collected.length;

    const seenTitles = new Set();
    const unique = [];
    for (const item of collected) {
      const key = titleKey(item.title, item.source.name);
      if (seenTitles.has(key)) continue;
      seenTitles.add(key);
      unique.push(item);
    }

    unique.sort((a, b) => b.source.tier === a.source.tier
      ? b.publishedAt - a.publishedAt
      : a.source.tier - b.source.tier);

    const candidates = unique.slice(0, MAX_NEW_ARTICLES_PER_RUN);
    for (const item of candidates) {
      const base = heuristicScores({
        title: item.title,
        content: item.content,
        sourceType: item.source.sourceType,
        publishedAt: item.publishedAt
      });
      const enriched = await enrichWithLlm(item, base);
      const created = await insertArticle(pool, {
        title: item.title,
        source: item.source.name,
        sourceType: item.source.sourceType,
        sourceTier: item.source.tier,
        url: item.url,
        imageUrl: item.imageUrl,
        publishedAt: item.publishedAt,
        summary: enriched.summary,
        whyItMatters: enriched.whyItMatters,
        category: enriched.category,
        ...enriched.scores,
        isInternal: item.source.isInternal,
        isSeed: false
      });
      if (created) stored += 1;
    }

    await refreshWeeklySummary(pool);

    await pool.query(
      `UPDATE pipeline_runs
       SET status = 'success', finished_at = NOW(),
           articles_fetched = $2, articles_stored = $3
       WHERE id = $1`,
      [runId, fetched, stored]
    );

    return { status: 'success', fetched, stored, seeded };
  } catch (err) {
    console.error('[pipeline] run failed:', err.message);
    await pool.query(
      `UPDATE pipeline_runs
       SET status = 'failed', finished_at = NOW(), error_message = $2
       WHERE id = $1`,
      [runId, 'Pipeline failed']
    );
    throw err;
  } finally {
    running = false;
  }
}

async function latestPipelineRun(pool) {
  const { rows } = await pool.query(
    `SELECT id, started_at, finished_at, status, articles_fetched, articles_stored
     FROM pipeline_runs
     ORDER BY started_at DESC
     LIMIT 1`
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    status: row.status,
    articlesFetched: row.articles_fetched,
    articlesStored: row.articles_stored
  };
}

function catalog() {
  return listSources().map((s) => ({
    name: s.name,
    tier: s.tier,
    sourceType: s.sourceType,
    category: s.defaultCategory,
    isInternal: s.isInternal,
    monitored: Boolean(s.rssUrl)
  }));
}

module.exports = { runPipeline, latestPipelineRun, catalog, refreshWeeklySummary, seedIfEmpty };
