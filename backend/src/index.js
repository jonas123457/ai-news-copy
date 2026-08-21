const express = require('express');
const { configureCors } = require('./middleware/cors');
const { applySecurityMiddleware } = require('./middleware/sanitize');
const { userIdentityMiddleware, getUserDisplayName } = require('./middleware/user-identity');
const { errorHandler, notFoundHandler } = require('./middleware/error-handler');
const { getPool, waitForDb } = require('./db');
const { runMigrations } = require('./migrations');
const { createArticleRouter, createLandingRouter } = require('./routes/articles');
const { createBriefingRouter } = require('./routes/briefings');
const { createPipelineRouter, startScheduler } = require('./routes/pipeline');
const { createProfileRouter } = require('./routes/profile');
const { runPipeline, seedIfEmpty } = require('./services/pipeline');

const PORT = process.env.PORT || 3000;

async function main() {
  const pool = getPool();
  await waitForDb(pool);
  await runMigrations(pool);
  await seedIfEmpty(pool);
  console.log('Database migrations complete');

  const app = express();
  app.use(configureCors());
  applySecurityMiddleware(app);

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.use(userIdentityMiddleware);

  app.get('/me', (req, res) => {
    res.json({
      userId: req.user.userId,
      name: getUserDisplayName(req.user),
      isLocalDev: Boolean(req.user.isLocalDev)
    });
  });

  app.use('/articles', createArticleRouter(pool));
  app.use('/', createLandingRouter(pool));
  app.use('/briefings', createBriefingRouter(pool));
  app.use('/pipeline', createPipelineRouter(pool));
  app.use('/team-profile', createProfileRouter(pool));

  app.use(notFoundHandler);
  app.use(errorHandler);

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
  server.setTimeout(300000);

  startScheduler(pool);
  runPipeline(pool).catch((err) => {
    console.error('[pipeline] Startup run failed:', err.message);
  });
}

main().catch((err) => {
  console.error('Fatal startup error:', err.message);
  process.exit(1);
});
