const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');

const { createDatabase } = require('./db/database');
const { createAgentEngine } = require('./engine/agentEngine');
const { createSseHub } = require('./utils/sse');
const { createApiRouter } = require('./routes/api');

function createApp(options = {}) {
  const dbPath = options.dbPath || process.env.DB_PATH || path.resolve(__dirname, '../data/core-ai.sqlite');
  const dbContext = createDatabase(dbPath);
  const engine = createAgentEngine(dbContext);
  const sseHub = createSseHub();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', createApiRouter({ dbContext, engine, sseHub }));

  // Serve built frontend in production if frontend/dist exists
  const frontendDist = path.resolve(__dirname, '../../frontend/dist');
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  return { app, dbContext, engine, sseHub };
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 4000;
  const { app } = createApp();
  app.listen(port, () => {
    console.log(`✅ C.O.R.E. AI Backend running on http://localhost:${port}`);
  });
}

module.exports = { createApp };
