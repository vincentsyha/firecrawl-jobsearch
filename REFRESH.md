# Weekly refresh

Run this as the weekly local automation. It updates `data/jobs.json` only.
Never edit `data/tracking.json` or anything under `web/`.

## Inputs

Read `config.json` from the project root first. Relative paths in it resolve
from the project root.

- `resume`: path to the resume file used for fit scoring.
- `searches`: list of Firecrawl `jobs_search` calls, each with `label`,
  `query`, `location`, `remote`, `posted_within_days`, and `limit`. The `label`
  values also drive the location scope shown in the UI.
- `filters`: role criteria, company-size bar, target shortlist size, and
  scoring bands.
- `automation`: schedule, timezone, and total credit budget.
- `site`: display strings for the page (`title`, `tagline`, `footer_note`);
  location scope is derived from `searches[].label` unless `site.scope` is set.
- Current jobs: `data/jobs.json` (create with an empty `roles` array if missing).
- Tracking: `data/tracking.json` (read-only; use it to respect dismissals).

Today's date and timezone come from `automation.timezone` in `config.json`.

## Search

Read `searches` from `config.json` and run every entry with Firecrawl
`jobs_search`. For each search pass its `query`, `location`, `remote` (omit if
`null`), `posted_within_days`, `limit`, `include_description: false`, a
one-sentence `objective`, and `max_credits`. Keep the total Firecrawl spend for
this run at or below `automation.credit_budget` credits; split the budget across
the searches and record the `credits` reported by each call.

Do not hardcode searches here. To change locations, role terms, or recency,
edit `config.json`.

## Filters

Apply the criteria in `filters` from `config.json`:

- `filters.company_size`
- `filters.seniority`
- `filters.focus`

Roles must also match the geography of at least one configured search and be
posted within that search's `posted_within_days` window.

Aim for `filters.target_shortlist_size` new top fits. It is fine to return
fewer if the market is thin. Do not pad the list with roles that fail the
filters to hit the target.

## ID and merge rules

- Reuse the existing `id` when a result matches an existing role by `url`,
  `apply_url`, or normalized company + title.
- New IDs are stable lowercase slugs: `company-title`, ASCII letters, digits,
  and single hyphens. Add a short suffix from the URL only on collision.
- Keep existing roles that still meet the current criteria in `data/jobs.json`
  so tracking history stays visible. Update `last_seen` and posting status for
  any role that appears again.
- Re-check existing roles against the current company-size criteria on each run.
  If an existing role fails the bar and its tracking status is still `new`,
  remove it from `data/jobs.json`. Keep roles already marked `interested`,
  `applied`, or `not_a_fit` so history stays visible, and do not resurface them
  as new fits.
- Keep `first_seen` from the existing role. Set `first_seen` to now for new roles.
- Never delete a role from `data/jobs.json` just because its tracking status is
  `not_a_fit`; the shortlist filters those out, and the Tracked view still needs them.

## Fit scoring

Read the resume at `resume` from `config.json` and score each new role from 1
to 10 using `filters.score_bands`:

- `strong`: strong production LLM / RAG / agent / evaluation fit
- `adjacent`: good adjacent fit
- `weak`: weak or stretch fit

For each role write:

- `fit_summary`: one crisp sentence
- `match_reasons`: 2 to 3 concrete resume-to-role matches
- `gaps`: 1 to 2 honest gaps or watch-outs

## Enrichment

Enrich only the top 3 to 5 roles that are not already enriched. Use ordinary web
search and page fetches for research where possible instead of paid Firecrawl
scrapes. For each enriched role fill in `company_info`:

- `description`: 2 sentences on what the company does
- `stage`: funding or public status if known
- `size`: approximate size if known
- `why_now`: one sentence on why this role exists now
- `notes`: 1 to 3 short useful notes

And `contacts`: 1 to 2 real people if publicly discoverable (hiring manager,
recruiter, team lead, or relevant peer). Each contact needs `name`, `role`,
`reason` (why this person is the right contact), `profile_url`, and `source_url`.
Do not invent people. If no contact is verified, leave `contacts` as an empty
array. Optional `opener`: a one-line outreach opener tied to the person and role.

## Role shape

```json
{
  "id": "company-title",
  "title": "Senior AI Engineer",
  "company": "Company",
  "company_domain": "company.com",
  "location": "Remote Canada",
  "remote": true,
  "employment_type": "Full-time",
  "posted_at": "2026-12-09",
  "url": "https://...",
  "apply_url": "https://...",
  "source": "greenhouse-io",
  "source_type": "employer_board",
  "status": "open",
  "checked_at": "2026-12-14T20:00:00-07:00",
  "salary": "CAD 130,000 - 170,000",
  "fit_score": 9.1,
  "fit_summary": "One sentence on why this is a strong fit.",
  "role_summary": "One or two sentences on what the role owns.",
  "match_reasons": ["...", "...", "..."],
  "gaps": ["..."],
  "company_info": {
    "description": "...",
    "stage": "...",
    "size": "...",
    "why_now": "...",
    "notes": ["..."]
  },
  "contacts": [
    {
      "name": "Jane Doe",
      "role": "Hiring Manager",
      "reason": "...",
      "profile_url": "https://...",
      "source_url": "https://..."
    }
  ],
  "first_seen": "2026-12-14",
  "last_seen": "2026-12-14"
}
```

Top-level `status` is the posting status from `jobs_search` (`open` when read
from the employer board, `unverified` from an index, or `closed`,
`not_found`, `error` when checked by URL). Do not confuse it with tracking.

## Output file

Write `data/jobs.json` atomically (write a temp file in `data/`, then rename):

```json
{
  "generated_at": "2026-12-14T20:00:00-07:00",
  "week_label": "Week of Dec 14",
  "summary": "One or two editorial sentences about this week's shortlist.",
  "run_notes": ["Credits used: 42", "..."],
  "roles": []
}
```

Sort `roles` by `fit_score` descending. Do not touch `data/tracking.json`.
Print a short summary of what changed and the credits spent.
