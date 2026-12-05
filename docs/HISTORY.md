# History and decisions (for free Claude)

Read this only to learn WHY something is the way it is, or before reversing a decision. The current rules and recipes are in `CLAUDE.md` and `docs/common-edits.md`; always open the real file before editing. Condensed on 2026-12-01 from Robert's working notes. This repo is public, so no personal, financial or account details are kept here. When a significant change is made, add one dated line at the end.

## What this is
tax.imetrobert.com (repo claims-tracker): private ledger of family dental and health insurance claims for the accountant's tax submission. One index.html, no build. Tabs: upload, claims, summary. Receipts and claim forms are read by Gemini vision, called only through the Supabase Edge Function `claims-extract` (secret CLAIMS_GEMINI_API_KEY); no secret in index.html. Access via has_app_access('claims-tracker').

## Decisions and why
- Per-person claim lines with amounts not covered by insurance, CSV and PDF exports showing how totals were derived, history kept across tax years.
- Duplicate rule: same person, same amount submitted, same service date; the zero-benefit row is flagged "suspected duplicate" for the user's confirmation. Rows can be marked Duplicate or Excluded and stay visible for audit but leave the totals. Detection is detectSuspectedDuplicates.
- More than one insurer is supported (insurer-select plus a hint in buildExtractionPrompt).
- Historical data was imported from line items, not from stale summary tables.
- iOS Safari fix: login fields are inside a real form with preventDefault (the Go key otherwise reloaded the page). Gemini model names change; set the model in supabase/functions/claims-extract/index.ts then run Deploy Supabase function.
- No analytics, no third-party scripts, no Dependabot, no keep-alive on purpose. Financial and health data: keep it that way.

## 2026-12-02: change-file robot
- Fixes from free Claude now arrive as change files pasted into changes/ (guide: docs/CHANGE-FILES.md in aiwithrobert-root). .github/workflows/apply-changes.yml calls the shared robot, which runs this repo's checks and restarts its build/deploy workflows. Robert never hand-edits code on the iPhone.

## 2026-12-02: duplicate review after upload
- The old rule silently flagged $0-paid rows in the database after each save. It is replaced by a review panel (Claims tab, shown right after saving an upload) that proposes duplicate groups with a reason, "likely" or "possible", and the effect on the not-covered total; the user chooses Remove or Not a duplicate per group (or removes all "likely" at once after a confirm). Why: the user wants to be asked, with final say, and wants to see which row is kept.
- Removal only sets status = duplicate (row stays visible, greyed, restorable); nothing is deleted. "Not a duplicate" is remembered (flag_status rejected_not_duplicate). Identical rows entered twice are also caught. Test: scripts/check_duplicates.mjs, run by the change-file robot.

## 2026-12-03: "no access" screen
- An account signed in without a grant for this app used to see an empty app (the database already hid all data through has_app_access). The app now checks has_app_access on sign-in and shows a "no access" message with Sign out instead (React apps: src/components/AccessGate.jsx wrapping the signed-in routes; Claims: enterApp() in index.html). The public invoice link stays open. Found when the separate administrator login (platform admin only, no app grants) opened the ETF app empty.
- 2026-12-03: new .github/workflows/red-log.yml: when any workflow here fails, the shared robot in aiwithrobert-root writes its error lines to docs/LAST-RED-RUN.md (free Claude reads that instead of Robert copying logs). Change files may use REPLACE ALL IN (same text in many files).
- 2026-12-04: scripts/check_syntax.py (inline scripts of index.html must parse) added to the change-file robot's check.
- 2026-12-04: change-file robot test run after its check was made stricter (no site change).
- 2026-12-05: recipe "Wording, colours, labels" gives a ready REPLACE ALL block instead of "grep" (free Claude cannot run commands); tested through the robot.
- 2026-12-05: "Clean merged branches" now also runs by itself every Sunday (same file in every repo) and never deletes restore/* branches; before, it only ran when tapped, so about 30 merged branches had piled up across the repos.
