# INCANT — Closed Beta Plan

**Goal:** Validate whether real users prefer using INCANT on their actual work over writing their own AI instructions.

The intelligence layer remains frozen during this beta ([INTELLIGENCE_FREEZE.md](./INTELLIGENCE_FREEZE.md)). Only reopen it if recurring user feedback or a real defect exposes a clear problem.

---

## 1. Participants (10–20 Users)

Recruit a balanced mix across everyday AI use cases:
- **Developers** (3–4)
- **Business owners** (2–3)
- **Marketers** (2–3)
- **Students** (2–3)
- **Researchers** (2–3)
- **Creatives / writers** (2–3)

Ask participants to bring **1–2 real tasks** they already plan to give an AI tool this week.

---

## 2. Observation Protocol (Minimal Guidance)

Do **not** walk testers through every button. Give them the app link and one sentence: *"Use INCANT for a real task you want help with from AI, then use the output in your normal tool."*

Observe silently whether they can independently:
1. Understand what INCANT does.
2. Submit a request.
3. Answer clarification questions (when using Deep mode).
4. Understand the generated result (what was understood, assumed, and preserved).
5. Copy or adapt it successfully for their destination AI.
6. Identify whether the result is better than what they would have written themselves.

Note every moment of hesitation, confusion, skipping, or manual rewriting.

---

## 3. Metrics Collected Locally

Anonymous local event tracking is built into `src/services/betaTelemetry.ts` (`localStorage` key `incant_beta_events_v1`). **No prompt text, project data, or personal details are recorded.**

At the end of a session, participants can open **Settings → Privacy → Closed beta metrics** and click **Export metrics JSON** to share their anonymous summary.

| Metric | How It Is Measured | What It Tells You |
|---|---|---|
| **Translation acceptance** | `%` of completed translations that are copied, exported, or adapted | Whether users find the output usable |
| **Major edit rate** | `%` of completed translations where users manually rewrite `>= 25%` of characters or edit `>= 50%` of sections | Whether INCANT misunderstood the request |
| **Clarification abandonment** | `%` of Deep-mode clarification flows exited before completing | Whether questioning creates friction |
| **Time to usable instruction** | Median time from submitting a request to first copy/export/adapt | Whether INCANT saves time |
| **Repeat usage** | Returning across `>= 2` days or completing `>= 3` translations | Whether users find lasting value |

---

## 4. Short Post-Session Questions

Ask these 4 questions right after each session:
1. *Did the generated instruction match what you actually meant?*
2. *Did anything feel unnecessary, missing, or confusing on the result screen?*
3. *How did the AI tool's response compare to what you normally get?*
4. **Core question:** *Would you use INCANT again instead of writing the prompt yourself?*

---

## 5. Decision Gate After Beta

Review aggregated metrics and session notes together:
- **Strong repeat usage + high acceptance + low major edit rate:** Move to launch prep / Phase 5.
- **High clarification abandonment:** Simplify Deep-mode questioning flow.
- **High major edit rate or recurring misunderstandings:** Reopen the frozen intelligence layer with specific failing real-world requests added as new benchmark fixtures under `server/benchmark/fixtures/`.
