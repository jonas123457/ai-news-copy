const express = require('express');
const { getTeamProfile, updateTeamProfile } = require('../services/profile');

const listField = (value) => Array.isArray(value) && value.length <= 40 && value.every((item) => typeof item === 'string' && item.trim().length > 0 && item.length <= 120);

function createProfileRouter(pool) {
  const router = express.Router();

  router.get('/', async (req, res, next) => {
    try { res.json(await getTeamProfile(pool)); } catch (err) { next(err); }
  });

  router.put('/', async (req, res, next) => {
    try {
      const body = req.body || {};
      if (typeof body.name !== 'string' || body.name.length > 200 || !listField(body.strategicTopics)
        || !listField(body.businessContext) || !listField(body.exclusions) || !listField(body.preferredSources)) {
        return res.status(400).json({ error: 'BAD_REQUEST', message: 'Profile fields are invalid', statusCode: 400 });
      }
      res.json(await updateTeamProfile(pool, body));
    } catch (err) { next(err); }
  });

  return router;
}

module.exports = { createProfileRouter };