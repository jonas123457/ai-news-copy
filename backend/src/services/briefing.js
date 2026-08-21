const { callLLM, isConfigured, parseJsonFromLlm } = require('./llm');
const { generatePresentation } = require('./pptx');
const { isoWeekId, weekRangeLabel, excerpt } = require('./text');
const { mapArticle, mapBriefing } = require('../db');
const { unprocessable } = require('../middleware/error-handler');

const SELECT_COUNT = 6;

async function pickStories(pool) {
  const { rows } = await pool.query(
    `SELECT * FROM articles
     WHERE published_at >= NOW() - INTERVAL '7 days'
    ORDER BY COALESCE(digital_disruption_score, final_score * 10) DESC, published_at DESC
     LIMIT $1`,
    [SELECT_COUNT]
  );
  if (rows.length >= 3) return rows.map(mapArticle);

  const fallback = await pool.query(
    `SELECT * FROM articles
     WHERE published_at >= NOW() - INTERVAL '14 days'
    ORDER BY COALESCE(digital_disruption_score, final_score * 10) DESC, published_at DESC
     LIMIT $1`,
    [SELECT_COUNT]
  );
  return fallback.rows.map(mapArticle);
}

async function buildNarrative(articles, week, rangeLabel) {
  const fallbackTheme = 'From model releases to operating AI in production';
  const fallbackDiscussion = 'Which of this week’s developments should change a decision we make in the next 30 days?';
  const fallbackWatch = 'Watch for follow-on evals, policy notes, and whether any of these tools move from pilot to default workflow.';
  const fallbackSummary = articles
    .slice(0, 3)
    .map((a) => a.title)
    .join('; ');

  if (!isConfigured()) {
    return {
      theme: fallbackTheme,
      weeklySummary: `This week (${rangeLabel}) the highest-ranked stories cluster around capability, evaluation, and governance: ${fallbackSummary}.`,
      discussionPrompt: fallbackDiscussion,
      watchNext: fallbackWatch,
      speakerNotes: 'Open with the theme, spend two minutes on the biggest story, then use the discussion question to land the talk.'
    };
  }

  const digest = articles.map((a, i) => (
    `${i + 1}. ${a.title} [${a.category} / ${a.source}]\nSummary: ${a.summary}\nWhy: ${a.whyItMatters}`
  )).join('\n\n');

  const raw = await callLLM(
    `Create a 5-minute Friday tech talk briefing for week ${week} (${rangeLabel}). Stories:\n${digest}\nReturn JSON with keys: theme, weeklySummary, discussionPrompt, watchNext, speakerNotes.`,
    {
      systemPrompt: 'You write internal Friday tech talks. Professional, specific, no hype. JSON only.',
      maxTokens: 700,
      temperature: 0.35
    }
  );
  const parsed = parseJsonFromLlm(raw) || {};
  return {
    theme: excerpt(parsed.theme || fallbackTheme, 280),
    weeklySummary: excerpt(parsed.weeklySummary || fallbackSummary, 900),
    discussionPrompt: excerpt(parsed.discussionPrompt || fallbackDiscussion, 400),
    watchNext: excerpt(parsed.watchNext || fallbackWatch, 500),
    speakerNotes: excerpt(parsed.speakerNotes || '', 2000)
  };
}

async function generateBriefing(pool, user) {
  const articles = await pickStories(pool);
  if (articles.length < 3) {
    throw unprocessable('Need at least 3 ranked stories from the last two weeks before generating a briefing');
  }

  const week = isoWeekId();
  const rangeLabel = weekRangeLabel();
  const title = `This Week in AI · ${week}`;
  const narrative = await buildNarrative(articles, week, rangeLabel);
  const presentationPath = await generatePresentation({
    week,
    title,
    rangeLabel,
    articles,
    ...narrative
  });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const upsert = await client.query(
      `INSERT INTO briefings (
          week, title, theme, weekly_summary, speaker_notes,
          discussion_prompt, watch_next, presentation_path, generated_by
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        ON CONFLICT (week) DO UPDATE SET
          title = EXCLUDED.title,
          theme = EXCLUDED.theme,
          weekly_summary = EXCLUDED.weekly_summary,
          speaker_notes = EXCLUDED.speaker_notes,
          discussion_prompt = EXCLUDED.discussion_prompt,
          watch_next = EXCLUDED.watch_next,
          presentation_path = EXCLUDED.presentation_path,
          generated_at = NOW(),
          generated_by = EXCLUDED.generated_by
        RETURNING *`,
      [
        week,
        title,
        narrative.theme,
        narrative.weeklySummary,
        narrative.speakerNotes,
        narrative.discussionPrompt,
        narrative.watchNext,
        presentationPath,
        user?.userId || null
      ]
    );
    const briefing = upsert.rows[0];
    await client.query('DELETE FROM briefing_articles WHERE briefing_id = $1', [briefing.id]);
    for (let i = 0; i < articles.length; i += 1) {
      await client.query(
        `INSERT INTO briefing_articles (briefing_id, article_id, slide_order)
         VALUES ($1, $2, $3)`,
        [briefing.id, articles[i].id, i + 1]
      );
    }
    await client.query(
      `INSERT INTO weekly_summaries (week, summary)
       VALUES ($1, $2)
       ON CONFLICT (week) DO UPDATE SET summary = EXCLUDED.summary, generated_at = NOW()`,
      [week, narrative.weeklySummary]
    );
    await client.query('COMMIT');
    return { briefing: mapBriefing(briefing), articles };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function listBriefings(pool) {
  const { rows } = await pool.query(
    `SELECT * FROM briefings ORDER BY generated_at DESC LIMIT 24`
  );
  return rows.map(mapBriefing);
}

async function getBriefing(pool, id) {
  const { rows } = await pool.query('SELECT * FROM briefings WHERE id = $1', [id]);
  const briefing = mapBriefing(rows[0]);
  if (!briefing) return null;
  const articles = await pool.query(
    `SELECT a.*, ba.slide_order
     FROM briefing_articles ba
     JOIN articles a ON a.id = ba.article_id
     WHERE ba.briefing_id = $1
     ORDER BY ba.slide_order ASC`,
    [id]
  );
  return { ...briefing, articles: articles.rows.map(mapArticle) };
}

async function latestBriefing(pool) {
  const { rows } = await pool.query(
    `SELECT * FROM briefings ORDER BY generated_at DESC LIMIT 1`
  );
  if (!rows[0]) return null;
  return getBriefing(pool, rows[0].id);
}

module.exports = { generateBriefing, listBriefings, getBriefing, latestBriefing, pickStories };
