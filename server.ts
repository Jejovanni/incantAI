import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { AdaptRequestSchema } from './server/adapters/schemas';
import { adaptTranslationDestination } from './server/adapters/service';
import { ClarifyRequestSchema } from './server/clarification/schemas';
import { createClarificationPlan } from './server/clarification/service';
import { DEFAULT_PORT, JSON_BODY_LIMIT } from './server/core/constants';
import {
  handleRouteError,
  jsonSyntaxErrorMiddleware,
  parseRequestBody,
} from './server/core/errors';
import { isGeminiConfigured } from './server/gemini/client';
import { RefineRequestSchema } from './server/refinement/schemas';
import { refineTranslation } from './server/refinement/service';
import { TranslateRequestSchema } from './server/translation/schemas';
import { translateIntent } from './server/translation/service';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || DEFAULT_PORT);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: JSON_BODY_LIMIT }));
  app.use(jsonSyntaxErrorMiddleware);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, engineConfigured: isGeminiConfigured() });
  });

  app.post('/api/incant/clarify', async (req, res) => {
    try {
      const payload = parseRequestBody(ClarifyRequestSchema, req.body);
      const plan = await createClarificationPlan(payload);
      res.json(plan);
    } catch (error) {
      handleRouteError(error, res, 'Unable to analyse intent.');
    }
  });

  app.post('/api/incant/translate', async (req, res) => {
    try {
      const payload = parseRequestBody(TranslateRequestSchema, req.body);
      const result = await translateIntent(payload);
      res.json(result);
    } catch (error) {
      handleRouteError(error, res, 'Unable to translate intent.');
    }
  });

  app.post('/api/incant/refine', async (req, res) => {
    try {
      const payload = parseRequestBody(RefineRequestSchema, req.body);
      const result = await refineTranslation(payload);
      res.json(result);
    } catch (error) {
      handleRouteError(error, res, 'Unable to refine instruction.');
    }
  });

  app.post('/api/incant/adapt', async (req, res) => {
    try {
      const payload = parseRequestBody(AdaptRequestSchema, req.body);
      const result = await adaptTranslationDestination(payload);
      res.json(result);
    } catch (error) {
      handleRouteError(error, res, 'Unable to adapt instruction.');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INCANT server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start INCANT server:', err);
  process.exit(1);
});
