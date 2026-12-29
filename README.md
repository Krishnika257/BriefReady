# BriefReady

**Turn a client message into a clear, evidence-backed project brief.**

BriefReady helps freelancers and small teams turn informal project requests into a practical starting point for client conversations. It extracts scope details, keeps each finding tied to the client’s words, surfaces unanswered decisions, and creates an editable brief and follow-up questions.

> Nothing invented, nothing lost.

**[Open the live BriefReady app](https://brief-ready-hackethon-project.vercel.app/)** · [Source repository](https://github.com/Krishnika257/BriefReady)

The app is open for evaluation without login or signup. The core workflow works without an API key.

## The problem

Client requests often arrive as scattered messages. Important details such as deliverables, dates, responsibilities, and acceptance criteria can be vague or missing. BriefReady organizes those details while keeping the original request available for review, so teams can clarify expectations before work begins.

## How it works

1. Paste a client request (up to 5,000 characters) or load the sample request.
2. Review the extracted points beside the original request and check the linked evidence.
3. Resolve vague language with Fork Cards, edit proposed client questions, and review the essential open questions.
4. Paste a client reply and evaluate it. Approve or reject suggested answer matches before they update the brief. Optional Gemini suggestions can also be reviewed and approved.
5. Resolve competing statements, edit the project brief, and copy it as plain text or Markdown or download a PDF handoff.
6. Use Saved projects to create, reopen, rename, and delete named projects. Each workspace autosaves in the current browser.

To explore quickly, choose **Try a sample** or open a sample from Saved projects. A fresh browser may also include sample projects in its local library.

## Round 3 improvements

1. **Conflict-aware brief review.** Compare competing source quotes for dates, scope, and responsibilities. Resolve conflicts explicitly before the affected claims enter the generated brief.
2. **Shareable project handoff.** Download a paginated PDF containing reviewed scope, responsibilities, open decisions, and unresolved conflicts.
3. **Multiple saved projects.** Keep named client workspaces in a local project library and reopen, rename, or delete them without losing the current review state.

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
- **Conflict review:** Compares competing dates, page counts, scope statements, and responsibilities. Select a source to resolve a conflict. Unresolved claims are excluded from the generated brief.
- **PDF handoff:** Downloads a paginated project brief with the current scope, responsibilities, open questions, and unresolved conflicts.
- **Project library:** Saves multiple named workspaces in browser local storage. Projects can be reopened, renamed, or deleted. Existing single-workspace saves are imported automatically.
- **Responsive interface:** Provides a scrollable landing page and a responsive review workspace for desktop and mobile screens.
- **Sample workspaces:** Explore example requests through Try a sample or the preloaded sample projects in the local library.

## Technology

- Next.js 14 and React 18
- TypeScript and Tailwind CSS
- Vitest for unit and evaluation tests
- Optional Gemini API integration through a Next.js server route, with Zod response validation
- jsPDF for local PDF handoffs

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

BriefReady automatically lists available Gemini Flash models that support content generation. Optionally prioritize a model available to your Google AI Studio project:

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

## Evaluation walkthrough

1. Open the live app and choose **Try a sample**, or paste your own request and start the review.
2. Select a finding to inspect its evidence. Review missing decisions and use Fork Cards to clarify vague terms.
3. If competing claims are detected, choose the supported source in Conflict Review. Unresolved claims are withheld from the generated brief.
4. Paste a client reply, evaluate it, and approve or reject suggested matches.
5. Edit the project brief, copy it, or download the PDF handoff. Create a named project and reopen it after refreshing the browser.

## Privacy and responsible use

- Requests and review data are saved in the current browser’s local storage; this app does not provide a shared account or cloud workspace.
- The request is sent to Gemini only when a user chooses an AI action and has configured a server-side API key. Email addresses and phone numbers are masked before the API request.
- The AI prompt treats pasted content as data, and the route validates response structure before returning results. AI suggestions are labeled and remain subject to user review.
- Browser storage has a capacity limit. The workspace displays a warning if saving fails. Avoid saving sensitive client information on shared or unmanaged devices.
- PDF handoffs are rendered as images, so their text may not be selectable.
- Extraction and matching are best-effort aids. Review quotes, dates, conflicts, and client confirmations before relying on a brief or starting paid work.

## Project structure

```text
app/
  api/analyse/route.ts   Optional Gemini analysis and reply suggestions
  page.tsx               Landing page and interactive workspace
  ConflictReview.tsx     Conflict comparison and resolution controls
  ProjectLibrary.tsx     Named project management
  useProjectLibrary.ts   Browser persistence and workspace switching
  HandoffDownload.tsx    PDF download control
  downloadHandoff.ts     PDF layout and generation
  globals.css            Site and workspace styles
lib/
  assumptions.ts         Open-item assumptions message
  briefTemplate.ts       Brief formatting and copy text
  checklist.ts           Required decision checklist
  conflicts.ts           Conflict detection and brief filtering
  forks.json             Vague-term interpretation choices
  mask.ts                Contact detail masking
  proofLock.ts           Evidence validation
  projects.ts            Saved project data and migration helpers
  questions.ts           Prioritized client questions
  reply.ts               Client reply matching
  rules.ts               Rule-based request extraction
  types.ts               Shared item and change-log types
tests/                   Unit tests and 20-request evaluation evidence
```

## Project status

BriefReady includes the rule-based workflow, optional AI analysis and reply suggestions, review and approval flows, editable brief and question tools, local persistence, and the documented evaluation set. Gemini availability depends on the API key, enabled models, quota, and server environment configured by the user.
