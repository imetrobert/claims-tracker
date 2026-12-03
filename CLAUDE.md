# claims-tracker (Claims Tracker) — read this first, it is the map

Private family dental/health claims ledger at tax.imetrobert.com, for the accountant's
tax submission. One file: `index.html` (HTML + CSS + JS, no build). Supabase auth and
`claims` table (shared project). Receipt/claim-form images are read with Gemini vision.
Maintenance steps: `RUNBOOK.md`.

## Rules (non-negotiable)
- NO secret in `index.html`. Only the Supabase publishable key belongs there.
  Gemini is called only through the `claims-extract` Edge Function
  (`supabase/functions/claims-extract/index.ts`), which holds the key as the Supabase
  secret `CLAIMS_GEMINI_API_KEY`. Never put a key back into this file.
- New Supabase tables: explicit Data API grants in the same migration; access via
  `has_app_access('claims-tracker')`.
- This is financial/health data: no analytics, no third-party scripts beyond supabase-js.
- Free tier only.

## Where things are (all in `index.html`)
- Config block near the top (`SUPABASE_URL`, anon key) · `showTab()` tabs: upload, claims, summary
- Upload and AI extraction: `callGeminiVision()` (calls the Edge Function), `buildExtractionPrompt()`, `renderReview()`,
  `saveReviewed()`
- Ledger: `loadClaims()`, `renderClaims()`, duplicate review `findDuplicateGroups()` / `renderDuplicateReview()` (check: `node scripts/check_duplicates.mjs`) · Summary and exports: `renderSummary()`,
  `exportSummaryCSV()`, `exportSummaryPDF()`, `exportCSV()`
- Function deploy: Actions → Deploy Supabase function (manual; `deploy-function.yml`)
- Hosting: GitHub Pages from `main`, custom domain in `CNAME`

## Cheap-change guide
- Step-by-step recipes for the usual edits: `docs/common-edits.md` (open it first).
- Copy/text: grep the string in `index.html`, edit, commit to main (Pages redeploys).
- Insurer-specific extraction wording: `buildExtractionPrompt()`.
- Keep-alive workflow was removed on purpose: the shared Supabase project is kept busy by
  the ETF app's schedule, and GitHub had disabled the workflow for inactivity anyway.

If something breaks (red check, failed run, no access): `docs/if-something-breaks.md` (open it first).

Decisions and history (why things are the way they are; read only when asked why or before reversing a decision): `docs/HISTORY.md`.

## Free Claude (raw links only)
Big files are cut into ~25 KB pieces in `docs/chunks/` (index: `docs/chunks/INDEX.md`, rebuilt on every push by the "Chunks for free Claude" workflow). Never fetch a file over 30 KB whole: open the index, then only the piece you need. Edit the real file, never `docs/chunks/`.

## Handing Robert a fix (change files)
Never ask Robert to hand-edit a file on his iPhone. Give the fix as ONE change file (format and rules:
https://raw.githubusercontent.com/imetrobert/aiwithrobert-root/main/docs/CHANGE-FILES.md) and tell him to create it in this
repo as `changes/SHORT-NAME.txt`. The "Apply change file" workflow applies it all-or-nothing, runs this repo's checks
(`none`), commits and restarts the build. Copy FIND text from the current file (or its docs/chunks piece), never from memory.
