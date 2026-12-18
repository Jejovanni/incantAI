# INCANT — MVP Launch Checklist

Complete these practical checks once closed-beta feedback ([CLOSED_BETA.md](./CLOSED_BETA.md)) confirms users prefer INCANT over writing prompts themselves.

**Explicitly out of scope for MVP launch:** subscriptions/billing, teams, prompt marketplaces, browser extensions, and third-party app integrations.

---

## 1. API Security & Abuse Prevention
- [x] `x-powered-by` disabled and baseline HTTP security headers enabled (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) in `server/middleware/security.ts`.
- [x] Per-IP rate limiting enabled on `/api/incant/*` (`RATE_LIMIT_MAX_PER_MIN`, default `20/min`) and `/api/incant/feedback` (`30/min`).
- [x] Input size guard (`MAX_INPUT_CHARS`, default `12000`) and JSON body limit (`1mb`).
- [x] Optional CORS origin allowlist (`ALLOWED_ORIGINS`) ready for production domain restriction.
- [ ] Set `TRUST_PROXY=true` when deployed behind a reverse proxy (Cloud Run, Render, Fly.io, Railway, Nginx) so per-IP rate limiting uses client IPs accurately.
- [ ] Set a strong, production-only `GEMINI_API_KEY` via platform secrets (never commit `.env`).

## 2. Usage Limits & Gemini Cost Monitoring
- [x] Global daily request cap enforced (`DAILY_REQUEST_CAP`, default `1000/day`) returning `429` before runaway spend.
- [x] Token usage logging added to `[gemini]` logs in `server/gemini/generate.ts`.
- [x] Non-sensitive daily usage snapshot exposed via `GET /api/health` (`usage: { date, requestsToday, dailyCap, totalTokensToday }`).
- [ ] Configure Google Cloud / AI Studio billing budget alerts and hard quotas matching your expected launch traffic.
- [ ] Note: In-memory rate limits and daily counters reset on server restart and are per-instance; swap for Redis/KV only if scaling to multiple replicas.

## 3. Error Handling & Loading States
- [x] Zod validation errors, JSON syntax errors, timeouts (`504`), and rate limits (`429`) return clean JSON responses.
- [x] Unexpected `/api/*` errors return generic `500` JSON without stack traces.
- [x] Processing, retryable inline errors, and busy banners are present in composer and result views.
- [ ] Smoke-test all 4 endpoints (`clarify`, `translate`, `refine`, `adapt`) and graceful error UX against the deployed staging URL.

## 4. Privacy Policy & Data Handling
- [x] Draft transparent policy added in [PRIVACY.md](./PRIVACY.md).
- [ ] Add operator legal name and contact email to `PRIVACY.md` and link it from the footer / settings before public traffic.

## 5. Feedback & Basic Product Analytics
- [x] Local anonymous beta metrics (`src/services/betaTelemetry.ts`) with JSON export under **Settings → Privacy**.
- [x] Structured feedback endpoint live at `POST /api/incant/feedback` (`rating`, optional `note`, `destination`, `mode`, `depth`).
- [ ] Decide on log aggregation / uptime alert destination (e.g., platform log drain + `/api/health` ping monitor).

## 6. Deployment, Domain & Production Environment
- [ ] Configure production environment variables from [.env.example](./.env.example): `NODE_ENV=production`, `PORT`, `APP_URL`, `GEMINI_API_KEY`, `ALLOWED_ORIGINS`, `TRUST_PROXY`, `RATE_LIMIT_MAX_PER_MIN`, `DAILY_REQUEST_CAP`.
- [ ] Verify custom domain + HTTPS certificate.
- [ ] Run final pre-deploy checks:
  ```bash
  npm run lint && npm test && npm run build
  ```
- [ ] Confirm `GET https://<your-domain>/api/health` returns `{"ok":true,"engineConfigured":true,...}`.
- [ ] Confirm `dist/` assets load cleanly with no console errors and SPA deep links resolve to `index.html`.
