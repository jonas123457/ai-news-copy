const { Pool } = require('pg');

let pool;

function getPool() {
  if (pool) return pool;

  if (process.env.DATABASE_URL) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 8,
      idleTimeoutMillis: 30000
    });
  } else {
    pool = new Pool({
      host: process.env.DATABASE_HOST,
      database: process.env.DATABASE_NAME,
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      port: Number(process.env.DATABASE_PORT || 5432),
      max: 8,
      idleTimeoutMillis: 30000
    });
  }

  pool.on('error', (err) => {
    console.error('Unexpected database pool error');
    console.error(err.message);
  });

  return pool;
}

async function waitForDb(db, attempts = 20) {
  for (let i = 1; i <= attempts; i += 1) {
    try {
      await db.query('SELECT 1');
      return;
    } catch (err) {
      console.warn(`Database not ready (${i}/${attempts})`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  throw new Error('Database did not become ready in time');
}

function mapArticle(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    source: row.source,
    sourceType: row.source_type,
    sourceTier: row.source_tier,
    url: row.url,
    imageUrl: row.image_url,
    publishedAt: row.published_at,
    summary: row.summary,
    whyItMatters: row.why_it_matters,
    executiveSummary: row.executive_summary || row.summary,
    strategicRelevanceScore: Number(row.strategic_relevance_score ?? row.relevance_score * 10),
    innovationScore: Number(row.innovation_score ?? row.impact_score * 10),
    businessImpactScore: Number(row.business_impact_score ?? row.impact_score * 10),
    enterpriseApplicabilityScore: Number(row.enterprise_applicability_score ?? row.relevance_score * 10),
    governanceImpactScore: Number(row.governance_impact_score ?? row.discussion_score * 10),
    confidenceScore: Number(row.confidence_score ?? row.credibility_score * 10),
    digitalDisruptionScore: Number(row.digital_disruption_score ?? row.final_score * 10),
    categoryTags: row.category_tags || [],
    recommendedAction: row.recommended_action || 'Monitor',
    businessOpportunity: row.business_opportunity || null,
    baybuddyImpact: row.baybuddy_impact || null,
    executiveTakeaway: row.executive_takeaway || row.why_it_matters,
    category: row.category,
    credibilityScore: Number(row.credibility_score),
    relevanceScore: Number(row.relevance_score),
    discussionScore: Number(row.discussion_score),
    impactScore: Number(row.impact_score),
    finalScore: Number(row.final_score),
    isInternal: row.is_internal,
    createdAt: row.created_at
  };
}

function mapBriefing(row) {
  if (!row) return null;
  return {
    id: row.id,
    week: row.week,
    title: row.title,
    theme: row.theme,
    weeklySummary: row.weekly_summary,
    speakerNotes: row.speaker_notes,
    discussionPrompt: row.discussion_prompt,
    watchNext: row.watch_next,
    presentationPath: row.presentation_path,
    generatedAt: row.generated_at,
    generatedBy: row.generated_by
  };
}

module.exports = { getPool, waitForDb, mapArticle, mapBriefing };
