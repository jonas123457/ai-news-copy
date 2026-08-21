const Parser = require('rss-parser');
const { fetchableSources, listSources } = require('./sources');
const { heuristicScores, sourceCredibility, finalScore, strategicScores } = require('./scoring');
const { callLLM, isConfigured, parseJsonFromLlm } = require('./llm');
const { CATEGORIES } = require('./taxonomy');
const { excerpt, normalizeUrl, stripTags, titleKey, isoWeekId } = require('./text');
const { SEED_ARTICLES } = require('./seed');
const { mapArticle } = require('../db');
const { getTeamProfile } = require('./profile');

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

async function enrichWithLlm(item, base, profile) {
  const strategic = strategicScores({ title: item.title, content: item.content, source: item.source, profile });
  if (!isConfigured()) {
    return fallbackStrategicAnalysis(item, { ...strategic, ...base });
  }

  const prompt = [
    `Title: ${item.title}`,
    `Source: ${item.source.name} (${item.source.sourceType})`,
    `Content: ${excerpt(item.content, 1200)}`,
    `Team strategic topics: ${profile.strategicTopics.join(', ')}`,
    `Business context: ${profile.businessContext.join(', ')}`,
    `Exclusions: ${profile.exclusions.join(', ')}`,
    '',
    'Return JSON only with keys:',
    'executiveSummary (3-5 concise factual sentences),',
    'whyDoesThisMatterForOurTeam (specific implications for Digital Disruption, Enterprise AI, governance, and innovation),',
    `category (one of: ${CATEGORIES.join(', ')}), categoryTags (array),`,
    'strategicRelevance (0-100), innovation (0-100), businessImpact (0-100), enterpriseApplicability (0-100), governanceImpact (0-100), confidence (0-100),',
    'recommendedAction (Ignore, Monitor, Discuss, Investigate, Pilot, Strategic Priority), businessOpportunity, executiveTakeaway.'
  ].join('\n');

  try {
    const raw = await callLLM(prompt, {
      systemPrompt: 'You are an AI strategic intelligence analyst. Evaluate news specifically for the team profile. Be precise, actionable, non-hype, and JSON-only.',
      maxTokens: 900,
      temperature: 0.2
    });
    const parsed = parseJsonFromLlm(raw);
    if (!parsed) {
      return fallbackStrategicAnalysis(item, { ...strategic, ...base });
    }
    const category = CATEGORIES.includes(parsed.category)
      ? parsed.category
      : item.source.defaultCategory;
    const scores = {
      ...base,
      ...strategic,
      strategicRelevanceScore: Number(parsed.strategicRelevance ?? strategic.strategicRelevanceScore),
      innovationScore: Number(parsed.innovation ?? strategic.innovationScore),
      businessImpactScore: Number(parsed.businessImpact ?? strategic.businessImpactScore),
      enterpriseApplicabilityScore: Number(parsed.enterpriseApplicability ?? strategic.enterpriseApplicabilityScore),
      governanceImpactScore: Number(parsed.governanceImpact ?? strategic.governanceImpactScore),
      confidenceScore: Number(parsed.confidence ?? strategic.confidenceScore),
      recommendedAction: parsed.recommendedAction || strategic.recommendedAction
    };
    scores.digitalDisruptionScore = Math.round(
      (scores.enterpriseApplicabilityScore * profile.weightings.enterpriseApplicability
        + scores.businessImpactScore * profile.weightings.businessImpact
        + scores.strategicRelevanceScore * profile.weightings.strategicRelevance
        + scores.governanceImpactScore * profile.weightings.governanceImpact
        + scores.innovationScore * profile.weightings.innovation) / 100
    );
    return {
      executiveSummary: excerpt(parsed.executiveSummary || parsed.summary || item.content || item.title, 1000),
      summary: excerpt(parsed.executiveSummary || parsed.summary || item.content || item.title, 600),
      whyItMatters: excerpt(parsed.whyDoesThisMatterForOurTeam || parsed.whyItMatters || '', 900),
      category,
      businessOpportunity: excerpt(parsed.businessOpportunity || '', 900),
      baybuddyImpact: excerpt(parsed.baybuddyImpact || '', 700),
      executiveTakeaway: excerpt(parsed.executiveTakeaway || item.title, 300),
      categoryTags: Array.isArray(parsed.categoryTags) ? parsed.categoryTags.slice(0, 8) : [category],
      scores
    };
  } catch {
    return fallbackStrategicAnalysis(item, { ...strategic, ...base });
  }
}

function fallbackStrategicAnalysis(item, scores) {
  const teamReason = scores.digitalDisruptionScore >= 70
    ? `This could materially influence enterprise AI adoption, digital transformation, or the operating model around AI-enabled systems.`
    : `This is worth monitoring for signals that may affect enterprise AI adoption, governance, or innovation planning.`;
  return {
    category: item.source.defaultCategory,
    summary: excerpt(item.content || item.title, 600),
    executiveSummary: excerpt(item.content || item.title, 700),
    whyItMatters: teamReason,
    businessOpportunity: `Potential use cases include evaluating the approach for knowledge management, workflow automation, or AI-enabled productivity. Required capabilities include responsible experimentation, process ownership, and measurable business outcomes.`,
    executiveTakeaway: `${item.title} is strategically relevant because it may change how enterprise teams adopt, govern, or operationalize AI.`,
    categoryTags: [item.source.defaultCategory, scores.digitalDisruptionScore >= 70 ? 'Enterprise AI' : 'Watchlist'],
    scores
  };
}

async function insertArticle(pool, article) {
  const result = await pool.query(
    `INSERT INTO articles (
        title, source, source_type, source_tier, url, image_url, published_at,
        summary, why_it_matters, category, credibility_score, relevance_score,
        discussion_score, impact_score, final_score, is_internal, is_seed,
        executive_summary, strategic_relevance_score, innovation_score, business_impact_score,
        enterprise_applicability_score, governance_impact_score, confidence_score,
        digital_disruption_score, category_tags, recommended_action, business_opportunity,
        baybuddy_impact, executive_takeaway
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30
      )
      ON CONFLICT (url) DO UPDATE SET
        summary = EXCLUDED.summary, why_it_matters = EXCLUDED.why_it_matters,
        executive_summary = EXCLUDED.executive_summary, strategic_relevance_score = EXCLUDED.strategic_relevance_score,
        innovation_score = EXCLUDED.innovation_score, business_impact_score = EXCLUDED.business_impact_score,
        enterprise_applicability_score = EXCLUDED.enterprise_applicability_score,
        governance_impact_score = EXCLUDED.governance_impact_score, confidence_score = EXCLUDED.confidence_score,
        digital_disruption_score = EXCLUDED.digital_disruption_score, category_tags = EXCLUDED.category_tags,
        recommended_action = EXCLUDED.recommended_action, business_opportunity = EXCLUDED.business_opportunity,
        baybuddy_impact = EXCLUDED.baybuddy_impact, executive_takeaway = EXCLUDED.executive_takeaway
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
      article.isSeed || false,
      article.executiveSummary || article.summary,
      article.strategicRelevanceScore,
      article.innovationScore,
      article.businessImpactScore,
      article.enterpriseApplicabilityScore,
      article.governanceImpactScore,
      article.confidenceScore,
      article.digitalDisruptionScore,
      article.categoryTags || [],
      article.recommendedAction,
      article.businessOpportunity,
      article.baybuddyImpact,
      article.executiveTakeaway
    ]
  );
  return result.rows[0] ? mapArticle(result.rows[0]) : null;
}

async function removeSeedArticles(pool) {
  const result = await pool.query('DELETE FROM articles WHERE is_seed = TRUE');
  return result.rowCount;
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
    const profile = await getTeamProfile(pool);
    const seeded = await seedIfEmpty(pool);
    stored += seeded;

    const sources = fetchableSources();
    const feedResults = await mapLimit(sources, 6, fetchFeed);
    const collected = feedResults.flat();
    fetched += collected.length;

    if (collected.length > 0) {
      const removedSeeds = await removeSeedArticles(pool);
      if (removedSeeds > 0) {
        console.log(`[pipeline] Removed ${removedSeeds} sample articles`);
      }
    }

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
      const enriched = await enrichWithLlm(item, base, profile);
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
        executiveSummary: enriched.executiveSummary,
        categoryTags: enriched.categoryTags,
        businessOpportunity: enriched.businessOpportunity,
        baybuddyImpact: enriched.baybuddyImpact,
        executiveTakeaway: enriched.executiveTakeaway,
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
