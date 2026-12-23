# BriefReady

BriefReady turns a client request into an editable, evidence-backed project brief. It marks points as confirmed, unclear, or missing and keeps the source quote visible so the user can check each result.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The rule-based workflow runs in the browser; no API key or account is needed.

Optional Gemini analysis: set `GEMINI_API_KEY` in a local `.env.local` file. AI analysis is opt-in, masks email addresses and phone numbers before sending, and validates the JSON response with Zod. Keep the key server-side.

Run rule and privacy tests with `npm test`. `tests/evaluation-requests.json` contains 20 varied requests for manual Round 3 evaluation.

## Current scope

- Paste a request (5,000 character limit), or load the bakery sample.
- Extract evidence-backed deliverables, features, dates, responsibilities, and constraints.
- Apply Proof Lock to confirmed claims and show unlinked source sentences.
- Add missing decisions, count essential open questions, attach client replies, and copy a brief.
- Save the current work in browser local storage.

AI analysis, Fork Card selection UI, robust date conflict handling, and a formal 20-request evaluation are next build steps. Rules are intentionally conservative and need user review.
