# INCANT — Privacy Policy & Data Handling

*Last updated: 2026-12-18*

This document explains in plain language what INCANT stores, what it sends to AI providers, and what it does not collect.

## 1. Local Workspace Storage (In Your Browser)

- Translation history, versions, saved projects, and preferences are stored locally in your browser via `localStorage`.
- Closed-beta usage counters (`incant_beta_events_v1`) are stored locally in your browser only and **never** include prompt text, generated instructions, or personal details.
- You can clear history or export/clear local beta metrics at any time under **Settings → Privacy**.

## 2. Translation Requests Sent to the Server & Gemini API

- When you click **Translate**, **Clarify**, **Refine**, or **Adapt**, your request text (and any project context fields you choose to attach) is sent to the INCANT backend strictly to generate your response.
- The backend forwards that request to Google's **Gemini API** using the server-side `GEMINI_API_KEY`. The API key is never sent to your browser.
- **Stateless processing:** INCANT's server does not persist user prompt text or generated instructions in a database.
- Please avoid submitting passwords, API keys, regulated medical records, or confidential personal data.

## 3. Operational Logs & Feedback

- The server logs non-sensitive operational metrics (`model`, `attempt`, `duration`, `tokens`, daily request count) to monitor reliability and cost.
- Optional feedback sent to `POST /api/incant/feedback` records only your rating (`better` / `same` / `worse`), optional note, destination, mode, and depth — never your original request text.

## 4. Third-Party Services

- Requests processed through the Gemini API are subject to Google's applicable API terms and data-processing policies for the operator's configured Google AI account.
- INCANT does not include third-party advertising trackers or behavioral analytics scripts in this MVP.

## 5. Contact & Deletion

- All saved history and local metrics live on your device and are removed immediately when you clear history/metrics in **Settings → Privacy** or clear browser site data.
- Before public launch, replace this placeholder with the operator's real legal entity name and privacy contact email.
