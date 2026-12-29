"""Build the Round 3 report with reportlab. Run from the repository root."""
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

OUT = Path('output/pdf/BriefReady-Round-3-Product-Report.pdf')
OUT.parent.mkdir(parents=True, exist_ok=True)
W, H = A4
c = canvas.Canvas(str(OUT), pagesize=A4)
c.setTitle('BriefReady | Round 3 Product Report')
c.setAuthor('BriefReady')
NAVY = '#20394F'
BLUE = '#315B86'
MUTED = '#526A7D'
PALE = '#EAF3F9'


def color(value):
    return colors.HexColor(value)


def page(number, title, subtitle):
    c.setFillColor(color('#FFFFFF'))
    c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setFillColor(color(NAVY))
    c.rect(0, H - 112, W, 112, fill=1, stroke=0)
    c.setFillColor(color('#A9D7F2'))
    c.setFont('Helvetica-Bold', 9)
    c.drawString(44, H - 27, 'BRIEFREADY  /  ROUND 3 PRODUCT REPORT')
    c.setFillColor(colors.white)
    c.setFont('Helvetica-Bold', 23)
    c.drawString(44, H - 59, title)
    c.setFont('Helvetica', 10)
    c.drawString(44, H - 83, subtitle)
    c.setStrokeColor(color('#D5E3ED'))
    c.line(44, 42, W - 44, 42)
    c.setFillColor(color(MUTED))
    c.setFont('Helvetica', 9)
    c.drawString(44, 27, 'BriefReady  |  Product documentation')
    c.drawRightString(W - 44, 27, f'{number} / 4')
    return H - 137


def para(text, y, size=10.5, leading=15, shade=NAVY, indent=0, gap=8):
    style = ParagraphStyle('body', fontName='Helvetica', fontSize=size, leading=leading,
                           textColor=color(shade), alignment=TA_LEFT, spaceAfter=0)
    p = Paragraph(text, style)
    _, height = p.wrap(W - 88 - indent, H)
    if y - height < 55:
        raise ValueError(f'Content overflows page: {text[:60]}')
    p.drawOn(c, 44 + indent, y - height)
    return y - height - gap


def heading(text, y):
    return para(escape(text), y - 4, 15, 19, BLUE, gap=7)


def entry(label, body, y):
    return para(f'<b>{escape(label)}</b> &nbsp; {escape(body)}', y, gap=7)


y = page(1, 'Product overview', 'An evidence-backed brief for freelancers and small teams')
y = heading('The problem', y)
y = para('Client messages often leave scope, deadlines and ownership unclear. BriefReady organizes the request, links findings to source text and helps the team clarify decisions before work starts.', y)
y = heading('What the product does', y)
for label, body in [
    ('Request intake', 'Paste up to 5,000 characters or load the bakery sample.'),
    ('Extraction', 'Review deliverables, features, constraints, dates, responsibilities and decisions with source quotes.'),
    ('Evidence checks', 'Proof Lock checks source support. Nothing Lost highlights unlinked sentences.'),
    ('Decision review', 'A checklist and Start Gate surface missing or unclear essentials. Edit and copy prioritized client questions.'),
    ('Fork Cards', 'Choose an interpretation of vague language and record client confirmation.'),
    ('Reply loop', 'Evaluate a pasted reply, then approve or reject suggested matches.'),
    ('AI assistance', 'Optionally request Gemini findings and reply matches for review.'),
    ('Conflict review', 'Compare competing statements and choose the agreed source.'),
    ('Project handoff', 'Edit and copy the brief or download a PDF with open decisions.'),
    ('Project library', 'Create, reopen, rename and delete named projects saved in the browser.'),
]:
    y = entry(label, body, y)
c.showPage()

y = page(2, 'Architecture', 'Local review workflow with an optional server-side AI route')
y = heading('Technology', y)
y = para('The interface uses Next.js 14, React 18, TypeScript and Tailwind CSS. Vitest covers the logic and evaluation cases. jsPDF creates downloadable handoffs in the browser.', y)
y = heading('How the pieces fit', y)
for label, body in [
    ('1. Intake', 'The React workspace passes the request to TypeScript extraction rules in lib/rules.ts.'),
    ('2. Review', 'Items carry a category, status, source and quote offsets. Proof Lock checks evidence. Checklist and question modules identify unresolved decisions.'),
    ('3. Conflict handling', 'lib/conflicts.ts groups comparable claims. The selected source is stored with the workspace and unresolved claims are filtered from generated briefs.'),
    ('4. Handoff', 'Brief templates assemble confirmed findings and open questions. The PDF control renders the current brief into paginated pages and downloads it locally.'),
    ('5. Persistence', 'The project library stores named workspaces in localStorage. Switching projects restores the saved request, review, edits and resolutions.'),
    ('6. Optional AI', 'The /api/analyse route calls Gemini with a server-side key. Contact details are masked and Zod validates returned JSON. The user reviews suggestions.'),
]:
    y = entry(label, body, y)
y = heading('Implementation considerations', y)
y = para('Date comparisons distinguish start and delivery milestones. Source offsets support evidence review. Project switching preserves separate workspaces, while request versions prevent late AI responses from appearing in another project.', y)
c.showPage()

y = page(3, 'Round 3 improvements', 'The three commitments and their user impact')
for label, body, detail in [
    ('01  Conflict-aware brief review', 'Compare competing dates, page counts, scope statements and responsibilities in one review panel.', 'Select the agreed source or reopen the choice. Unresolved claims stay out of the generated brief and are listed in the PDF for discussion.'),
    ('02  Shareable project handoff', 'Download a paginated PDF from the editable project brief.', 'The handoff includes confirmed scope, responsibilities and open questions. It also lists unresolved conflicts when present. Users can review the text before downloading.'),
    ('03  Manage multiple saved projects', 'Create named projects and reopen, rename or delete them from the library.', 'Each project retains its own workspace in browser storage. Existing single-workspace saves are imported automatically.'),
]:
    y = heading(label, y)
    y = para(body, y)
    y = para(detail, y, shade=MUTED, gap=18)
y = heading('Current boundaries', y)
y = para('Conflict detection uses English language patterns and needs human review. Projects are stored on the current browser and device. PDF pages are rendered as images, which limits text selection. AI requires a configured Gemini key, model access and quota.', y)
y = heading('Changes since Round 2', y)
y = para('The earlier workspace saved one project and offered copy controls. The new library retains multiple projects, PDF export creates a handoff, and conflict review makes competing claims explicit. Copy controls now use a fallback and show selectable questions if copying is blocked.', y)
c.showPage()

y = page(4, 'Verification & roadmap', 'Test evidence, access and future development')
y = heading('Verification performed', y)
y = para('The Vitest suite passed 34 tests across 11 files, including clipboard fallback tests. The production Next.js build passed. The repository includes 20 evaluation requests and recorded rule outputs in tests/evaluation-requests.json and tests/evaluation-results.json.', y)
y = para('A local browser walkthrough created two projects, resolved scope, date and responsibility conflicts, prepared a PDF, renamed a project, reopened the first project and refreshed the page. The restored workspace retained its resolutions. The deletion confirmation was inspected and cancelled.', y)
y = para('Gemini calls require a configured key and were not exercised in the browser walkthrough. The public link was opened successfully, but the Round 3 changes require a new deployment. Clipboard behavior depends on browser permissions and needs a browser check after release.', y)
y = heading('Product roadmap', y)
for label, body in [
    ('Next', 'Improve conflict coverage for complex wording and add more real-world evaluation cases.'),
    ('Later', 'Explore selectable PDF text and accessible document exports.'),
    ('Future', 'Explore optional cross-device project sync and screenshot text import.'),
]:
    y = entry(label, body, y)
y = heading('Access and setup', y)
y = para('Public site &nbsp; <link href="https://brief-ready-hackethon-project.vercel.app/" color="#315B86">brief-ready-hackethon-project.vercel.app</link><br/>Source &nbsp; <link href="https://github.com/Krishnika257/BriefReady" color="#315B86">github.com/Krishnika257/BriefReady</link>', y)
y = para('Clone the repository, run npm install and npm run dev, then open localhost:3000. Gemini is optional. See the README for configuration and test commands.', y)
c.showPage()
c.save()
print(OUT)
