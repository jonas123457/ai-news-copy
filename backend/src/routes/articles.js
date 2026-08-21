const express = require('express');
const { query } = require('express-validator');
const { mapArticle } = require('../db');
const { validateArticleList, validateId, handleValidationErrors } = require('../middleware/validation');
const { notFound } = require('../middleware/error-handler');
const { CATEGORIES } = require('../services/taxonomy');
const { isoWeekId } = require('../services/text');

const SORT_SQL = {
  score: 'final_score DESC, published_at DESC',
  strategic: 'digital_disruption_score DESC NULLS LAST, published_at DESC',
  recent: 'published_at DESC',
  discussion: 'discussion_score DESC, published_at DESC'
};

function createArticleRouter(pool) {
  const router = express.Router();

  router.get('/', validateArticleList, async (req, res, next) => {
    try {
      const q = req.query.q || '';
      const category = req.query.category;
      const source = req.query.source;
      const sortBy = req.query.sortBy || 'recent';
      const page = req.query.page || 1;
      const pageSize = req.query.pageSize || 20;
      const windowDays = req.query.windowDays;
      const action = req.query.action;
      const minScore = req.query.minScore;
      const offset = (page - 1) * pageSize;

      const conditions = [];
      const params = [];
      let i = 1;

      if (q) {
        conditions.push(`(title ILIKE $${i} OR summary ILIKE $${i} OR source ILIKE $${i})`);
        params.push(`%${q}%`);
        i += 1;
      }
      if (category) {
        conditions.push(`category = $${i}`);
        params.push(category);
        i += 1;
      }
      if (source) {
        conditions.push(`source = $${i}`);
        params.push(source);
        i += 1;
      }
      if (windowDays) {
        conditions.push(`published_at >= NOW() - ($${i}::text || ' days')::interval`);
        params.push(String(windowDays));
        i += 1;
      }
      if (action) {
        conditions.push(`recommended_action = $${i}`);
        params.push(action);
        i += 1;
      }
      if (minScore !== undefined) {
        conditions.push(`COALESCE(digital_disruption_score, final_score * 10) >= $${i}`);
        params.push(minScore);
        i += 1;
      }

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const orderSql = SORT_SQL[sortBy] || SORT_SQL.recent;

      const countResult = await pool.query(
        `SELECT COUNT(*)::int AS total FROM articles ${where}`,
        params
      );
      const listParams = [...params, pageSize, offset];
      const listResult = await pool.query(
        `SELECT * FROM articles ${where} ORDER BY ${orderSql} LIMIT $${i} OFFSET $${i + 1}`,
        listParams
      );

      res.json({
        items: listResult.rows.map(mapArticle),
        total: countResult.rows[0].total,
        page,
        pageSize
      });
    } catch (err) {
      next(err);
    }
  });

  router.get(
    '/sources',
    async (req, res, next) => {
      try {
        const { rows } = await pool.query(
          `SELECT source, COUNT(*)::int AS count
           FROM articles
           GROUP BY source
           ORDER BY count DESC, source ASC`
        );
        res.json({ sources: rows });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/categories', (req, res) => {
    res.json({ categories: CATEGORIES });
  });

  router.get('/:id', validateId, async (req, res, next) => {
    try {
      const { rows } = await pool.query('SELECT * FROM articles WHERE id = $1', [req.params.id]);
      if (!rows[0]) throw notFound(`Article with ID ${req.params.id} was not found`);
      res.json(mapArticle(rows[0]));
    } catch (err) {
      next(err);
    }
  });

  return router;
}

function createLandingRouter(pool) {
  const router = express.Router();

  router.get(
    '/week/summary',
    query('week').optional().matches(/^\d{4}-W\d{2}$/).withMessage('week must look like 2026-W33'),
    handleValidationErrors,
    async (req, res, next) => {
      try {
        const week = req.query.week || isoWeekId();
        const { rows } = await pool.query(
          'SELECT week, summary, generated_at FROM weekly_summaries WHERE week = $1',
          [week]
        );
        res.json({
          week,
          summary: rows[0]?.summary || null,
          generatedAt: rows[0]?.generated_at || null
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/landing', async (req, res, next) => {
    try {
      const week = isoWeekId();
      const [thisWeek, topStories, latest, summary, lastRun, latestBriefing] = await Promise.all([
        pool.query(
          `SELECT * FROM articles
           WHERE published_at >= NOW() - INTERVAL '7 days'
           ORDER BY COALESCE(digital_disruption_score, final_score * 10) DESC, published_at DESC
           LIMIT 3`
        ),
        pool.query(
          `SELECT * FROM articles
           WHERE published_at >= NOW() - INTERVAL '14 days'
           ORDER BY COALESCE(digital_disruption_score, final_score * 10) DESC, published_at DESC
           LIMIT 6`
        ),
        pool.query(
          `SELECT * FROM articles
           ORDER BY published_at DESC
           LIMIT 12`
        ),
        pool.query(
          'SELECT week, summary, generated_at FROM weekly_summaries WHERE week = $1',
          [week]
        ),
        pool.query(
          `SELECT started_at, finished_at, status
           FROM pipeline_runs
           ORDER BY started_at DESC
           LIMIT 1`
        ),
        pool.query(
          `SELECT id, week, title, generated_at FROM briefings
           ORDER BY generated_at DESC
           LIMIT 1`
        )
      ]);

      const { rows: archive } = await pool.query(
        `SELECT id, week, title, theme, generated_at FROM briefings
         ORDER BY generated_at DESC
         LIMIT 8`
      );

      res.json({
        week,
        lastUpdated: lastRun.rows[0]?.finished_at || lastRun.rows[0]?.started_at || null,
        pipelineStatus: lastRun.rows[0]?.status || null,
        weeklySummary: summary.rows[0]?.summary || null,
        thisWeek: thisWeek.rows.map(mapArticle),
        topStories: topStories.rows.map(mapArticle),
        latest: latest.rows.map(mapArticle),
        latestBriefing: latestBriefing.rows[0]
          ? {
            id: latestBriefing.rows[0].id,
            week: latestBriefing.rows[0].week,
            title: latestBriefing.rows[0].title,
            generatedAt: latestBriefing.rows[0].generated_at
          }
          : null,
        archive: archive.map((row) => ({
          id: row.id,
          week: row.week,
          title: row.title,
          theme: row.theme,
          generatedAt: row.generated_at
        }))
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createArticleRouter, createLandingRouter };
