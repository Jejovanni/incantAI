import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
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
import {
  createCorsOriginGuard,
  createDailyQuotaGuard,
  createPayloadLengthGuard,
  createRateLimiter,
  getUsageSnapshot,
  securityHeadersMiddleware,
} from './server/middleware/security';
import { RefineRequestSchema } from './server/refinement/schemas';
import { refineTranslation } from './server/refinement/service';
import { TranslateRequestSchema } from './server/translation/schemas';
import { translateIntent } from './server/translation/service';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || DEFAULT_PORT);
const RATE_LIMIT_MAX_PER_MIN = Number(process.env.RATE_LIMIT_MAX_PER_MIN || 20);
const DAILY_REQUEST_CAP = Number(process.env.DAILY_REQUEST_CAP || 1000);
const MAX_INPUT_CHARS = Number(process.env.MAX_INPUT_CHARS || 12_000);

const FeedbackRequestSchema = z.object({
  rating: z.enum(['better', 'same', 'worse']),
  note: z.string().trim().max(1000).optional(),
  destination: z.string().trim().max(80).optional(),
  mode: z.enum(['quick', 'deep']).optional(),
  depth: z.enum(['standard', 'detailed', 'expert']).optional(),
});

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY === 'true') {
    app.set('trust proxy', 1);
  }

  app.use(securityHeadersMiddleware);
  app.use('/api', createCorsOriginGuard(process.env.ALLOWED_ORIGINS));
  app.use(express.json({ limit: JSON_BODY_LIMIT }));
  app.use(jsonSyntaxErrorMiddleware);

  const aiRateLimit = createRateLimiter({
    maxRequests: RATE_LIMIT_MAX_PER_MIN,
    label: 'translation API',
  });
  const feedbackRateLimit = createRateLimiter({
    maxRequests: 30,
    label: 'feedback API',
  });
  const dailyQuota = createDailyQuotaGuard(DAILY_REQUEST_CAP);
  const inputLengthGuard = createPayloadLengthGuard(MAX_INPUT_CHARS);

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      engineConfigured: isGeminiConfigured(),
      usage: getUsageSnapshot(DAILY_REQUEST_CAP),
    });
  });

  app.post(
    '/api/incant/clarify',
    aiRateLimit,
    dailyQuota,
    inputLengthGuard,
    async (req, res) => {
      try {
        const payload = parseRequestBody(ClarifyRequestSchema, req.body);
        const plan = await createClarificationPlan(payload);
        res.json(plan);
      } catch (error) {
        handleRouteError(error, res, 'Unable to analyse intent.');
      }
    }
  );

  app.post(
    '/api/incant/translate',
    aiRateLimit,
    dailyQuota,
    inputLengthGuard,
    async (req, res) => {
      try {
        const payload = parseRequestBody(TranslateRequestSchema, req.body);
        const result = await translateIntent(payload);
        res.json(result);
      } catch (error) {
        handleRouteError(error, res, 'Unable to translate intent.');
      }
    }
  );

  app.post(
    '/api/incant/refine',
    aiRateLimit,
    dailyQuota,
    inputLengthGuard,
    async (req, res) => {
      try {
        const payload = parseRequestBody(RefineRequestSchema, req.body);
        const result = await refineTranslation(payload);
        res.json(result);
      } catch (error) {
        handleRouteError(error, res, 'Unable to refine instruction.');
      }
    }
  );

  app.post(
    '/api/incant/adapt',
    aiRateLimit,
    dailyQuota,
    inputLengthGuard,
    async (req, res) => {
      try {
        const payload = parseRequestBody(AdaptRequestSchema, req.body);
        const result = await adaptTranslationDestination(payload);
        res.json(result);
      } catch (error) {
        handleRouteError(error, res, 'Unable to adapt instruction.');
      }
    }
  );

  app.post('/api/incant/feedback', feedbackRateLimit, (req, res) => {
    try {
      const payload = parseRequestBody(FeedbackRequestSchema, req.body);
      console.log(
        JSON.stringify({
          event: 'incant_feedback',
          timestamp: new Date().toISOString(),
          rating: payload.rating,
          destination: payload.destination,
          mode: payload.mode,
          depth: payload.depth,
          hasNote: Boolean(payload.note),
          note: payload.note,
        })
      );
      res.status(201).json({ ok: true });
    } catch (error) {
      handleRouteError(error, res, 'Unable to record feedback.');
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

  // Ensure unexpected API errors return JSON without leaking stack traces.
  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error('[api-error]', err);
      res.status(500).json({ error: 'An unexpected server error occurred.' });
    }
  );

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INCANT server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start INCANT server:', err);
  process.exit(1);
});
