const express = require('express');
const cron = require('node-cron');
const { runPipeline, latestPipelineRun, catalog } = require('../services/pipeline');
const { tooManyRequests } = require('../middleware/error-handler');

function createPipelineRouter(pool) {
  const router = express.Router();

  router.get('/status', async (req, res, next) => {
    try {
      const lastRun = await latestPipelineRun(pool);
      res.json({ lastRun, sources: catalog() });
    } catch (err) {
      next(err);
    }
  });

  router.get('/sources', (req, res) => {
    res.json({ sources: catalog() });
  });

  router.post('/run', async (req, res, next) => {
    try {
      const result = await runPipeline(pool);
      if (result.status === 'busy') {
        throw tooManyRequests(result.message);
      }
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

function startScheduler(pool) {
  cron.schedule('0 6 * * *', () => {
    console.log('[pipeline] Daily run starting');
    runPipeline(pool).catch((err) => {
      console.error('[pipeline] Daily run failed:', err.message);
    });
  });
}

module.exports = { createPipelineRouter, startScheduler };
