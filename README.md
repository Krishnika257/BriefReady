# BriefReady

**Turn a client message into a clear, evidence-backed project brief.**

BriefReady helps freelancers and small teams turn informal project requests into a practical starting point for client conversations. It extracts scope details, keeps each finding tied to the client’s words, surfaces unanswered decisions, and creates an editable brief and follow-up questions.

> Nothing invented, nothing lost.

## The problem

Client requests often arrive as scattered messages. Important details such as deliverables, dates, responsibilities, and acceptance criteria can be vague or missing. BriefReady organizes those details while keeping the original request available for review, so teams can clarify expectations before work begins.

## How it works

1. Paste a client request (up to 5,000 characters) or load the sample request.
2. Review the extracted points beside the original request and check the linked evidence.
3. Resolve vague language with Fork Cards, edit proposed client questions, and review the essential open questions.
4. Paste a client reply and evaluate it. Approve or reject suggested answer matches before they update the brief. Optional Gemini suggestions can also be reviewed and approved.
5. Edit and copy the project brief as plain text or Markdown. Work is saved in the browser so it is available when you return on the same device.

## Features

- **Evidence-backed extraction:** Rule-based TypeScript patterns identify deliverables, features, constraints, dates, responsibilities, and decisions. Each finding can retain its source quote and position in the request.
- **Clear review states:** Findings are marked Confirmed, Unclear, or Missing. A Proof Lock checks that evidence exists in the original text and that numbers or dates are supported by the quote before a point can remain confirmed.
- **Nothing Lost review:** The original request is shown with linked evidence and sentences that still need attention highlighted. Selecting linked text takes the reviewer to the related point.
- **Missing-decision checklist:** Checks for pages and deliverables, core features, content ownership, deadline, definition of done, and revision rounds.
- **Start Gate and client questions:** Counts unresolved essential items and drafts up to five prioritized questions. Questions can be edited and copied for the client.
- **Fork Cards:** Offers example interpretations for vague terms found in a request. A selected interpretation stays proposed until the user records exact client confirmation.
- **Editable brief:** Builds a structured brief from the reviewed information, with unresolved fields identified for confirmation. Copy it as plain text or Markdown.
- **Client reply loop:** Matches reply text to open points using rules. Review each proposed match before approval; accepted answers are added as client-sourced evidence and recorded in a change log.
- **Optional Gemini analysis:** Adds separately displayed AI-suggested findings and optional reply matches. AI results require review and can be added to the main review only by the user.
- **Local save and clear:** Saves the request, findings, AI suggestions, brief, and question edits in browser local storage. Clear work removes the saved workspace.
- **Responsive interface:** Provides a scrollable landing page and a responsive review workspace for desktop and mobile screens.

## Technology

- Next.js 14 and React 18
- TypeScript and Tailwind CSS
- Vitest for unit and evaluation tests
- Optional Gemini API integration through a Next.js server route, with Zod response validation

## Run locally

### Requirements

- Node.js and npm
- A Gemini API key only if you want to use AI analysis or AI reply suggestions

### Install and start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The rule-based workflow works without an account or API key.

### Configure optional Gemini analysis

Create `.env.local` in the project root and add your key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Optionally set a model available to your Google AI Studio key:

```env
GEMINI_MODEL=your_available_model_name
```

Restart the development server after changing environment variables. Keep the key in the server environment; do not put it in client-side code or commit `.env.local`.

## Tests and evaluation evidence

Run the automated test suite with:

```bash
npm test
```

The suite covers extraction rules, proof checks, brief generation, question generation, reply matching, privacy masking, assumptions, and evaluation cases. The 20 sample requests and their recorded expected results are in [`tests/evaluation-requests.json`](tests/evaluation-requests.json) and [`tests/evaluation-results.json`](tests/evaluation-results.json).

To create a production build locally:

```bash
npm run build
npm start
```

## Privacy and responsible use

- Requests and review data are saved in the current browser’s local storage; this app does not provide a shared account or cloud workspace.
- The request is sent to Gemini only when a user chooses an AI action and has configured a server-side API key. Email addresses and phone numbers are masked before the API request.
- The AI prompt treats pasted content as data, and the route validates response structure before returning results. AI suggestions are labeled and remain subject to user review.
- Local storage is not encrypted. Avoid saving sensitive client information on shared or unmanaged devices, and use the Clear work button when appropriate.
- Extraction and matching are best-effort aids. Review quotes, dates, conflicts, and client confirmations before relying on a brief or starting paid work.

## Project structure

```text
app/
  api/analyse/route.ts   Optional Gemini analysis and reply suggestions
  page.tsx               Landing page and interactive workspace
  globals.css            Site and workspace styles
lib/
  assumptions.ts         Open-item assumptions message
  briefTemplate.ts       Brief formatting and copy text
  checklist.ts           Required decision checklist
  forks.json             Vague-term interpretation choices
  mask.ts                Contact detail masking
  proofLock.ts           Evidence validation
  questions.ts           Prioritized client questions
  reply.ts               Client reply matching
  rules.ts               Rule-based request extraction
  types.ts               Shared item and change-log types
tests/                   Unit tests and 20-request evaluation evidence
```

## Project status

BriefReady includes the rule-based workflow, optional AI analysis and reply suggestions, review and approval flows, editable brief and question tools, local persistence, and the documented evaluation set. Gemini availability depends on the API key, enabled models, quota, and server environment configured by the user.
