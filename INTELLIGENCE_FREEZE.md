# INCANT — Intelligence Layer Freeze

**Status:** Frozen (`2026-12-18`)

Routine changes to INCANT's intelligence, translation, clarification, evaluation, and adaptation layers are paused so effort shifts from engine tuning to proving real user value.

## Frozen Version Baseline

- **Prompt version:** `prompts-144449077294`
- **Evaluator version:** `eval-21fc0aa1261f`
- **Deterministic baseline:** `server/benchmark/history/baseline-deterministic.json` (`deterministic-all-1797622085808`)
- **Latest live benchmark snapshot:** `server/benchmark/history/live-all-2026-12-18T18-50-22-531Z.json` (`gemini-3.1-flash-lite-preview`; run prior to the `server/core/assumptions.ts` statement-only polarity fix)

### Verified Checks at Freeze
- `npm run lint` (`tsc --noEmit`): passed (`0` errors)
- `npm test`: passed (`9/9` intent-analyzer, `6/6` clarification-engine, `6/6` translator, `13/13` quality-refinement-adapters, `6/6` benchmark-regression — zero live API calls)
- `npm run build` (`vite build`): passed (`1692` modules, `431ms`)

## Frozen Paths

Do not make routine edits to:
- `server/prompts/*`
- `server/intelligence/*`
- `server/clarification/*`
- `server/translation/*`
- `server/evaluation/*`
- `server/adapters/*`
- `server/core/assumptions.ts`

## Reopen Criteria

Only reopen the intelligence layer when one of the following occurs:
1. A real test exposes a meaningful defect.
2. A benchmark regression occurs (`npm run test:benchmark` or `npm run test:benchmark:live`).
3. User feedback identifies a recurring problem.

## Verification Command After Any Approved Reopen

```bash
npm run lint && npm test && npm run build
```

For live model evaluation (explicitly triggered, consumes Gemini API quota):

```bash
npm run test:benchmark:live -- --subset=all --model=gemini-3.1-flash-lite-preview --delay-ms=3200
```
