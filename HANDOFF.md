# INCANT — Engineering Handoff

## 1. Project Overview
`c:\Users\HP\Downloads\incant` is the unified **INCANT** web application combining:
- **Marketing & Brand Experience** (`/` and `/brand`): Editorial landing page, interactive preview studio (`ProductPreviewSection`), and brand identity specimen (`IdentitySpecimenSection`).
- **Product Workspace** (`/app` and `/app/*`): Full INCANT intent-translation studio fused from `c:\Users\HP\Downloads\incant (1)`, mounted via `src/workspace/IncantWorkspace.tsx` (`IntentComposer`, `ClarificationFlow`, `ProcessingState`, `TranslationResultView`, `HistoryPage`, `ProjectsPage`, `SettingsPage`).
- **Modular Express + Gemini Backend** (`server.ts` + `server/`): Intent intelligence analysis, 4-state clarification decisioning, structured instruction translation, deterministic + model-calibrated quality evaluation, ordinary-language refinement with immutable version snapshots, and a 9-platform destination adapter registry.

---

## 2. Environment, Scripts & Dependencies

### Runtime & Config
- **Node / Shell**: Windows PowerShell 5.1 (`;` instead of `&&`).
- **Environment file**: `.env` exists (gitignored via `.env*` in `.gitignore`) with `GEMINI_API_KEY` and `APP_URL="http://localhost:3000"`. **Do not commit `.env` or expose `GEMINI_API_KEY`.**
- **Dependency note**: `devDependencies.esbuild` in `package.json` was updated from `^0.25.0` to `^0.28.0` so `npm install` (including `zod@^4.6.7`) resolves cleanly with `vite@8.4.4` without `--legacy-peer-deps`.
- **Vite config**: `vite.config.ts` uses `import.meta.dirname` (replacing `__dirname` to eliminate Vite 8's native configLoader warning).

### Commands
- `npm run dev` — Starts `tsx server.ts` on `http://localhost:3000` (Express API + Vite middleware in dev).
- `npm run start` — Starts `tsx server.ts` (serves `dist/` when `NODE_ENV=production`).
- `npm run lint` — Runs `tsc --noEmit`.
- `npm run build` — Runs `vite build` (outputs to `dist/`).

### Unit Test Suites (via `tsx`, using stubbed `generate` dependencies)
- `npx tsx server/intelligence/__tests__/intent-analyzer.test.ts` (`9/9` passing)
- `npx tsx server/clarification/__tests__/clarification-engine.test.ts` (`5/5` passing)
- `npx tsx server/translation/__tests__/translator.test.ts` (`6/6` passing)
- `npx tsx server/evaluation/__tests__/quality-refinement-adapters.test.ts` (`4/4` passing)

---

## 3. Architecture & File Map

### Entry Point & API Routes (`server.ts`)
- `GET /api/health` → `{ ok: true, engineConfigured: isGeminiConfigured() }`
- `POST /api/incant/clarify` → `parseRequestBody(ClarifyRequestSchema)` → `createClarificationPlan()`
- `POST /api/incant/translate` → `parseRequestBody(TranslateRequestSchema)` → `translateIntent()`
- `POST /api/incant/refine` → `parseRequestBody(RefineRequestSchema)` → `refineTranslation()`
- `POST /api/incant/adapt` → `parseRequestBody(AdaptRequestSchema)` → `adaptTranslationDestination()`

### Backend Modules (`server/`)
- **`server/core/`**
  - `constants.ts`: `DEFAULT_PORT` (`3000`), `DEFAULT_GEMINI_MODEL` (`'gemini-3.5-flash-lite'`), `DEFAULT_GEMINI_TIMEOUT_MS` (`45_000`), `INTENT_DOMAINS` (16 domains), `TASK_TYPES`, `COMPLEXITY_LEVELS`, `AMBIGUITY_LEVELS`, `RISK_LEVELS`, `CONFIDENCE_LEVELS`, `READINESS_STATES`, `AI_DESTINATIONS` (9 platforms), `PROJECT_FIELD_LABELS`.
  - `errors.ts`: `AppError`, `ValidationError` (`400`), `ConfigurationError` (`503`), `UpstreamAiError` (`502`/`503`/`504`), `InvalidAiResponseError` (`502`), `parseRequestBody()`, `handleRouteError()`, `jsonSyntaxErrorMiddleware()`.
  - `schemas.ts`: Shared Zod & Gemini JSON schemas (`ProjectContextSchema`, `InstructionSectionSchema`, `TermDefinitionSchema`, `AssumptionResponseSchema`, `RecommendationSchema`, `CurrentVersionInputSchema`, `ImmutableTranslationVersionSchema`, etc.).
  - `types.ts`: Inferred TypeScript types & `GenerateStructuredJsonParams<T>`.
- **`server/gemini/`**
  - `client.ts`: `isGeminiConfigured()`, `getGeminiClient()`.
  - `generate.ts`: `generateStructuredJson<T>()` using `ai.models.generateContent` with `GEMINI_MODEL` / `GEMINI_REQUEST_TIMEOUT_MS` env overrides, `AbortController` timeout (`504`), transient error retries (`GEMINI_MAX_ATTEMPTS = 2`), timing logs, `JSON.parse`, and `responseSchema.safeParse()`.
- **`server/intelligence/`**
  - `intent-analyzer.ts`: `analyzeIntent()` extracting 14 validated fields (`IntentAnalysisSchema`), normalizing multidisciplinary domains, independent of Express/frontend.
  - `risk-analyzer.ts`: `assessIntentRisk()` applying domain/signal risk floors (`healthcare`, `legal`, `cybersecurity`, `finance`, auth/payments/PII/contracts/infra) and untrusted-import checks.
  - `complexity-router.ts`: `routeIntentComplexity()` choosing `quick`/`deep` mode, `standard`/`detailed`/`expert` depth, and max clarification count without overcomplicating simple requests.
  - `context.ts`: `formatProjectContext()`.
- **`server/clarification/`**
  - `decision-engine.ts`: `evaluateClarificationReadiness()` (`ready`, `ready_with_assumptions`, `needs_clarification`, `blocked`) and `preserveSkippedQuestionsAsAssumptions()`.
  - `question-generator.ts`: `generateClarificationQuestions()` (skips LLM call when `shouldAskQuestions === false`).
  - `service.ts`: `createClarificationPlan()` (output validated via `ClarifyResponseSchema.parse`) and `reanalyzeIntentWithAnswers()`.
  - `schemas.ts`: `ClarifyRequestSchema`, `ClarifyQuestionSchema`, `ClarifyResponseSchema`.
- **`server/translation/`**
  - `instruction-builder.ts`: `CANONICAL_SECTION_CATALOG` (10 sections), `selectRelevantSections()` (concise `quick` + `standard` selection for simple/moderate tasks omitting `role_and_expertise` and `deliverables`), `buildCanonicalPrompt()`, `verifyPromptSync()`.
  - `translator.ts`: `translateInstruction()` integrating adapter guidance, deterministic quality guard, canonical prompt sync (`prompt.content`, `prompt.sections`, and top-level `sections` identical), and `TranslateResponseSchema.parse()`.
  - `service.ts`: `translateIntent()` orchestrating initial/re-analyzed intent, `askedQuestions` skipped-assumption preservation, `422 REQUEST_BLOCKED` rejection, and `translateInstruction()`.
  - `schemas.ts`: `TranslateRequestSchema`, `DomainAnalysisSchema`, `TranslateModelResponseSchema`, `TranslateResponseSchema`, `TRANSLATION_VERSION_JSON_SCHEMA`.
- **`server/evaluation/`**
  - `deterministic-checks.ts`: `runDeterministicChecks()` checking `EMPTY_OUTPUT`, `INVALID_STRUCTURE`, `OBJECTIVE_DRIFT`, `MISSING_REQUIREMENT`, `MISSING_CONSTRAINT`, `UNSUPPORTED_ASSUMPTION`, and `FALSE_INTEGRATION_CLAIM`.
  - `evaluator.ts`: `evaluateAndGuardTranslation()` + `extractSectionBullets()` — rejects fatal errors, applies deterministic repairs, **re-runs `runDeterministicChecks()` post-repair** so `evaluation.deterministic` reflects the final returned payload, and calibrates `QualityAssessment` + 8-dimension `ExpandedQualityEvaluation`.
  - `schemas.ts`: `QualityCriterionSchema`, `QualityAssessmentSchema`, `IntentPreservationSchema`.
- **`server/refinement/`**
  - `refiner.ts`: `refineInstruction()`, `stabilizeRefinedSections()` (preserves stable IDs for unchanged sections and tracks added/modified/removed `affectedSectionIds`), `createImmutableVersion()`, `deepFreeze()`.
  - `schemas.ts` & `service.ts`: `RefineRequestSchema`, `RefineModelResponseSchema`, `RefineResponseSchema`, `refineTranslation()`.
- **`server/adapters/`**
  - `registry.ts`: `getDestinationAdapter()`, `resolveDestinationId()`, `listDestinationAdapters()` covering `General AI`, `ChatGPT`, `Claude`, `Gemini / Google AI Studio` (`'Gemini'` alias), `Cursor`, `Lovable`, `Bolt`, `Replit`, and `v0` with explicit no-direct-integration boundaries.
  - `schemas.ts` & `service.ts`: `AdaptRequestSchema`, `AdaptModelResponseSchema`, `AdaptResponseSchema`, `adaptTranslationDestination()` (preserves `terminology` and `recommendations` in immutable snapshots).
- **`server/prompts/`**
  - `system.ts` (`BASE_SYSTEM_INSTRUCTION`, `formatUntrustedBlock()`), `analysis.ts`, `clarification.ts`, `translation.ts`.

### Frontend Integration (`src/`)
- `src/App.tsx`: Routes `/`, `/brand`, and `/app`; passes landing prompts/modes into `IncantWorkspace` and syncs theme (`incant-theme` / `incant-settings-v1`).
- `src/workspace/IncantWorkspace.tsx`: Wraps the `incant (1)` workspace UI (`Sidebar`, `MobileNav`, `IntentComposer`, `ClarificationFlow`, `TranslationResultView`, `HistoryPage`, `ProjectsPage`, `SettingsPage`).
- `src/services/incantApi.ts`: Frontend API client (`ClarificationPlan`, `TranslateResponsePayload`, `RefineResponsePayload`, `AdaptResponsePayload`). **All existing top-level response fields expected by the frontend were preserved.**

---

## 4. Current Verification Status

- **24/24 INCANT implementation audit checklist items**: Verified passing across Foundation (`6/6`), Intent intelligence (`5/5`), Clarification (`4/4`), Translation (`5/5`), and Quality & refinement (`4/4`).
- **TypeScript & Build**: `npm run lint` (`0` errors) and `npm run build` (`dist/` built in `249ms`) passed after the latest code edits.
- **Unit Tests**: `24/24` passing across all 4 test files (`9/9`, `5/5`, `6/6`, `4/4`).
- **Live Gemini API Tests**:
  - `POST /api/incant/translate` (Instagram caption, `quick`/`standard`, `gemini-3.5-flash-lite`): **PASS** (`3` sections, `verdict: "pass"`, `deterministic.passed: true`).
  - `POST /api/incant/translate` (Food delivery strategy, `quick`/`detailed`, `gemini-3.5-flash-lite`): **PASS** (`8` sections, `verdict: "repaired"`, `deterministic.passed: true`, stale pre-repair issue resolved).
  - `POST /api/incant/translate` (Grocery splitting app & Student offline budgeting app, `quick`/`standard`): Hit temporary `503 UNAVAILABLE` on `gemini-3.5-flash-lite`, then both succeeded when temporarily tested with `GEMINI_MODEL=gemini-3-flash-preview` (`4` concise sections each, `deterministic.passed: true`, `issues: []`; outputs saved in conversation scratch dir).

---

## 5. Known Nuances & Recommended Next Steps

1. **Upstream Model Availability / Latency**:
   - `gemini-3.5-flash-lite` intermittently returned `503 UNAVAILABLE` during peak demand; `gemini-3-flash-preview` succeeded reliably in ~`18–19s` total across 2 sequential calls (note one 30s timeout occurred on a translation call; default timeout is `45s`).
   - Consider setting `GEMINI_MODEL="gemini-3-flash-preview"` in `.env` (or implementing a model fallback list in `server/gemini/generate.ts`) if `gemini-3.5-flash-lite` continues throwing `503`s.
2. **Duplicate Assumptions & Subtle Fintech Terms in Live Output**:
   - In live `gemini-3-flash-preview` outputs, Gemini occasionally emits both its own assumptions (`asm_1`) and `A1`/`ASMP-001` restatements alongside restored `gap-asm-*` assumptions, and still tagged `"Fintech"` / `"Fintech Integration"` in `secondaryDomains`/`terminology` on the grocery-splitting prompt (even though `Requirements` stayed clean). Tightening `TRANSLATION_SYSTEM_INSTRUCTION` / `ANALYSIS_SYSTEM_INSTRUCTION` or deduplicating semantically similar assumptions can polish this further.
3. **Frontend Consumption of New Canonical Backend Fields**:
   - `src/services/incantApi.ts` and `src/workspace/IncantWorkspace.tsx` currently ignore the additive backend fields (`prompt`, `domainAnalysis`, `evaluation`, `version`, `readiness`, `unresolvedQuestions`, `blockingReasons`).
   - **Next high-value feature work**:
     1. Surface `readiness === 'blocked'` (`422 REQUEST_BLOCKED`) and `disclosedAssumptions` / `evaluation` insights cleanly in `ClarificationFlow` and `TranslationResultView`.
     2. Pass `askedQuestions` from `ClarificationFlow` → `IncantWorkspace` → `/api/incant/translate` so skipped optional questions deterministically trigger `preserveSkippedQuestionsAsAssumptions()` in the live UI.
     3. Run live E2E HTTP tests against `/api/incant/clarify`, `/api/incant/refine`, and `/api/incant/adapt` with `GEMINI_API_KEY` active (those 3 endpoints have full unit coverage + `400` validation tests, while live Gemini calls were only exercised on `createClarificationPlan` and `/api/incant/translate`).
