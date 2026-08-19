const express = require('express');
const fs = require('fs');
const path = require('path');
const { generateBriefing, listBriefings, getBriefing } = require('../services/briefing');
const { validateId } = require('../middleware/validation');
const { notFound, tooManyRequests } = require('../middleware/error-handler');

let generating = false;

function createBriefingRouter(pool) {
  const router = express.Router();

  router.get('/', async (req, res, next) => {
    try {
      const items = await listBriefings(pool);
      res.json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/generate', async (req, res, next) => {
    try {
      if (generating) {
        throw tooManyRequests('A briefing is already being generated');
      }
      generating = true;
      const result = await generateBriefing(pool, req.user);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    } finally {
      generating = false;
    }
  });

  router.get('/:id', validateId, async (req, res, next) => {
    try {
      const briefing = await getBriefing(pool, Number(req.params.id));
      if (!briefing) throw notFound(`Briefing with ID ${req.params.id} was not found`);
      res.json(briefing);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id/download', validateId, async (req, res, next) => {
    try {
      const briefing = await getBriefing(pool, Number(req.params.id));
      if (!briefing) throw notFound(`Briefing with ID ${req.params.id} was not found`);
      if (!briefing.presentationPath || !fs.existsSync(briefing.presentationPath)) {
        throw notFound('Presentation file is not available');
      }
      const filename = `friday-tech-talk-${briefing.week}.pptx`;
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.sendFile(path.resolve(briefing.presentationPath));
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createBriefingRouter };
