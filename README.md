# The Shortlist

A local weekly shortlist of roles worth a look, scored against a resume and
tracked in a small local web app.

## Configure

Edit `config.json` before running the refresh or sharing the project:

- `resume`: path to your resume file, relative to this folder.
- `searches`: Firecrawl `jobs_search` calls. Each entry has a display `label`,
  `query`, `location`, `remote`, `posted_within_days`, and `limit`. The labels
  drive the location scope shown in the page footer, for example
  `Calgary and Remote Canada AI roles.` Set `site.scope` to override that text.
- `companies`: direct employer-board watchlist. Each entry names a company and
  a Workday `career_site` plus a keyword `query`, so the refresh checks that
  board directly when Firecrawl's market search misses it. Add more entries as
  needed.
- `fit`: role focus, minimum good-fit score, and scoring bands. Good fit is
  judged against the resume on its own.
- `preferences`: seniority, company-size bar, recency rule, current salary, and
  target shortlist size. Location comes from each `searches` entry. The recency
  window is flexible: active older postings can still align. Set
  `current_salary_cad` to a number to add a Compensation preference check and a
  light ranking tie-breaker. Strong fits stay on the shortlist even when a
  preference misses, and the page shows the preference checks separately.
- `automation`: weekly schedule, timezone, and total credit budget.
- `site`: page title, tagline, and footer note.

## Run

The easiest path is the `shortlist` helper:

```sh
./shortlist            # start the server if needed and open the app
./shortlist refresh    # run the weekly refresh now, then start and open the app
./shortlist open       # open the app in the browser
```

Or run the server directly:

```sh
uv sync
uv run uvicorn server:app --host 127.0.0.1 --port 8765
```

Open http://127.0.0.1:8765. The server reads `config.json` on each request, so
site text changes show up on reload without a restart. `./shortlist refresh`
uses the local `opencode run` CLI and the same prompt the weekly automation
uses.

## Edit the frontend

`web/app.ts` is the source; `web/app.js` is the compiled file the server serves.

```sh
bun build web/app.ts --outfile web/app.js --minify --target browser
```

## Files

- `config.json` - resume path, searches, company watchlist, fit and preference criteria, automation budget, site text
- `shortlist` - helper script to start/open the app and trigger a manual refresh
- `server.py` - FastAPI server: static files, `/api/state`, `PATCH /api/jobs/{id}`
- `web/` - `index.html`, `styles.css`, `app.ts`, compiled `app.js`
- `data/jobs.json` - generated weekly shortlist, owned by the refresh run
- `data/tracking.json` - your statuses and notes, owned by the server
- `resume/vincent_ha_resume.md` - resume used for fit scoring (ignored by git; add your own)
- `REFRESH.md` - weekly refresh instructions read by the automation

After cloning, place your resume at the path in `config.json`. The `data/`
folder is ignored by git and is created at runtime when you run the server or
refresh.

## API

- `GET /api/health`
- `GET /api/state` - site config, jobs, and tracking
- `PATCH /api/jobs/{id}` - body `{ "status": "...", "note": "..." }`; status is
  one of `new`, `interested`, `applied`, `not_a_fit`

## Weekly automation

The refresh reads `config.json` and `REFRESH.md` every Monday at 8:00 Calgary
time. It uses Firecrawl `jobs_search`, scores new roles against the configured
resume, enriches the top fits, and rewrites `data/jobs.json`. Tracking lives in
`data/tracking.json`, so a refresh never overwrites your statuses or notes.

The OpenCode automation lives outside this repo. You can create your own local automation
with this prompt, using your own project path:

```text
Read <PROJECT_PATH>/config.json and <PROJECT_PATH>/REFRESH.md, then execute the
weekly refresh end to end. Work in <PROJECT_PATH>. Update only data/jobs.json;
never edit data/tracking.json, config.json, or anything under web/. Report what
changed plus credits spent.
```

Use the `schedule` and `timezone` from `config.json` when creating that
automation; if you change them later, update the automation trigger too.
