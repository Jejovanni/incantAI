import type { NextFunction, Request, Response } from 'express';

const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
const DEFAULT_MAX_REQUEST_CHARS = 12_000;

interface RateBucket {
  count: number;
  resetAt: number;
}

export interface UsageSnapshot {
  date: string;
  requestsToday: number;
  dailyCap: number;
  promptTokensToday: number;
  outputTokensToday: number;
  totalTokensToday: number;
}

const usageState = {
  date: new Date().toISOString().slice(0, 10),
  requestsToday: 0,
  promptTokensToday: 0,
  outputTokensToday: 0,
  totalTokensToday: 0,
};

function rolloverUsageDay(): void {
  const today = new Date().toISOString().slice(0, 10);
  if (usageState.date !== today) {
    usageState.date = today;
    usageState.requestsToday = 0;
    usageState.promptTokensToday = 0;
    usageState.outputTokensToday = 0;
    usageState.totalTokensToday = 0;
  }
}

export function recordGeminiTokenUsage(usage?: {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  totalTokenCount?: number;
}): void {
  if (!usage) return;
  rolloverUsageDay();
  const promptTokens = Number(usage.promptTokenCount || 0);
  const outputTokens = Number(usage.candidatesTokenCount || 0);
  const totalTokens = Number(
    usage.totalTokenCount || promptTokens + outputTokens
  );
  usageState.promptTokensToday += promptTokens;
  usageState.outputTokensToday += outputTokens;
  usageState.totalTokensToday += totalTokens;
}

export function getUsageSnapshot(dailyCap: number): UsageSnapshot {
  rolloverUsageDay();
  return {
    date: usageState.date,
    requestsToday: usageState.requestsToday,
    dailyCap,
    promptTokensToday: usageState.promptTokensToday,
    outputTokensToday: usageState.outputTokensToday,
    totalTokensToday: usageState.totalTokensToday,
  };
}

export function securityHeadersMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );
  next();
}

export function createCorsOriginGuard(allowedOriginsRaw?: string) {
  const allowedOrigins = (allowedOriginsRaw || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  return (req: Request, res: Response, next: NextFunction): void => {
    const origin = req.headers.origin;
    if (!origin || allowedOrigins.length === 0) {
      next();
      return;
    }

    if (allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      next();
      return;
    }

    res.status(403).json({
      error: 'Request origin is not permitted.',
    });
  };
}

export function createRateLimiter(options: {
  windowMs?: number;
  maxRequests: number;
  label: string;
}) {
  const windowMs = options.windowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS;
  const maxRequests = Math.max(1, options.maxRequests);
  const buckets = new Map<string, RateBucket>();

  // Periodically remove expired IP buckets without keeping the process alive.
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets.entries()) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }, Math.max(windowMs, 60_000));
  cleanup.unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (existing.count >= maxRequests) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      );
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).json({
        error: `Too many requests for ${options.label}. Please wait ${retryAfterSeconds}s and try again.`,
        retryAfterSeconds,
      });
      return;
    }

    existing.count += 1;
    next();
  };
}

export function createDailyQuotaGuard(maxDailyRequests: number) {
  const cap = Math.max(1, maxDailyRequests);

  return (_req: Request, res: Response, next: NextFunction): void => {
    rolloverUsageDay();
    if (usageState.requestsToday >= cap) {
      res.status(429).json({
        error:
          'Daily usage limit has been reached. Please try again tomorrow.',
      });
      return;
    }
    usageState.requestsToday += 1;
    next();
  };
}

export function createPayloadLengthGuard(
  maxChars: number = DEFAULT_MAX_REQUEST_CHARS
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      next();
      return;
    }

    const requestText =
      typeof body.requestText === 'string' ? body.requestText : '';
    const originalRequest =
      typeof body.originalRequest === 'string' ? body.originalRequest : '';
    const additionalContext =
      typeof body.additionalContext === 'string' ? body.additionalContext : '';

    if (
      requestText.length > maxChars ||
      originalRequest.length > maxChars ||
      additionalContext.length > maxChars
    ) {
      res.status(400).json({
        error: `Input text exceeds the maximum supported length of ${maxChars} characters.`,
      });
      return;
    }

    next();
  };
}
