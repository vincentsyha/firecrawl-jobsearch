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
- `companies`: watchlist of employer boards to check directly, for companies
  whose boards the market search may miss. Each entry has `name`, `domain`,
  `board`, and board-specific fields such as `career_site` and `query`.
- `fit`: what makes a role a good fit for the resume (`focus`), the
  `minimum_score`, and the scoring bands.
- `preferences`: seniority, company-size bar, and target shortlist size. Location
  and recency preferences come from each `searches` entry.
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

## Company watchlist

Check every entry in `companies` from `config.json` directly. These calls share
the same total `automation.credit_budget` as the searches, so reserve budget for
them and record their credits in `run_notes`.

For a `board: "workday"` entry, use Firecrawl Alexandria:

1. Call `alexandria_library_read` with provider `myworkdayjobs-com`,
   capability `jobs/search_jobs`, and options
   `{ "career_site": "<entry.career_site>", "query": "<entry.query>", "limit": 20 }`.
2. Skip listings that are clearly outside the fit focus or seniority preference
   (manager, director, junior, intern, QA, sales, design, product).
3. For each remaining title worth scoring, call `alexandria_library_read` with
   provider `myworkdayjobs-com`, capability `jobs/get_job`, and options
   `{ "career_site": "<entry.career_site>", "external_path": "<result.external_path>" }`
   to read the description and full details.
4. Feed qualifying roles into the normal scoring and merge flow with
   `source` set to `myworkdayjobs-com`, `source_type` set to `employer_board`,
   `status` set to `open` (you just read it from the employer's board), and
   `url` from the board result.

Direct-board roles are often older than the `posted_within_days` search window.
If the fit score is at or above `fit.minimum_score`, still keep the role and
evaluate recency with the flexible rule in `preferences.recency`: an active
posting is still aligned even if it is a bit older than the discovery window.
Do the same for any other preference mismatch; only the good-fit threshold is a
hard filter.

## Good fit vs preferences

Keep the two signals separate for every role.

**Good fit** is how well the role's substance matches the resume and
`fit.focus`:

- Score `fit_score` from 1 to 10 using `fit.score_bands`.
- Write `fit_summary`, `match_reasons`, and `gaps`.
- Do not lower the fit score because of location, recency, seniority, or company
  size. Those belong under preferences.

**Scoring integrity:**

- Never hand-assign, copy, or preserve a fit score outside this rubric. Every
  role, including roles added manually or via the `companies` watchlist, must be
  scored the same way from the resume and posting evidence.
- Score from the posting's duties and requirements, not from company prestige,
  location, or how recently you added it.
- If a posting is only partially accessible, score from the verified facts that
  are available and say so in the gaps; do not inflate the score to compensate.

**Preferences** are checked separately and shown in their own section:

- `Location`: matches at least one `searches` entry's `location` and `remote`
  setting (for example Calgary or remote in Canada).
- `Recency`: use `preferences.recency`. The `posted_within_days` window is a
  flexible discovery window, not a hard cutoff. A posting just outside it is
  still aligned when it is active and confirmed on the employer's board or live
  posting page. Only flag older or unverified postings using the rule in
  `preferences.recency`.
- `Seniority`: compare with `preferences.seniority`.
- `Company size`: verify the company against `preferences.company_size`.
  If size or stage is unclear, verify it with a quick web search.
- `Compensation`: only when `preferences.current_salary_cad` is set to a number.
  Compare the posted annual salary range against `current_salary_cad` in CAD
  (convert obvious annual figures; if the salary is missing or not comparable,
  mark `partial` and say so). Mark `aligned` when the range midpoint is at or
  above current salary, `partial` when the top of the range reaches current
  salary but the midpoint is below or salary is not listed, and `mismatch` when
  the top of the range is below current salary. Add a `Compensation` check.

Each check has `label`, `status` (`aligned`, `partial`, or `mismatch`), and a
concrete `detail` sentence. Set the overall `preferences.status` to `aligned`
when all checks align, `partial` when at least one is partial or a secondary
check mismatches, and `mismatch` when a primary preference fails. Add a one-line
`preferences.summary`. Compensation is a light ranking tie-breaker only; never
fold it into `fit_score`.

Keep any role whose `fit_score` is at or above `fit.minimum_score`, even if some
preferences are not aligned. The whole point of the separate section is to show
strong fits that miss a preference instead of silently dropping them. Roles
below `fit.minimum_score` are still excluded. Aim for
`preferences.target_shortlist_size` new top fits, but do not pad the list with
weak fits.

## ID and merge rules

- Reuse the existing `id` when a result matches an existing role by `url`,
  `apply_url`, or normalized company + title.
- New IDs are stable lowercase slugs: `company-title`, ASCII letters, digits,
  and single hyphens. Add a short suffix from the URL only on collision.
- Keep existing roles that still meet the fit threshold in `data/jobs.json` so
  tracking history stays visible. Update `last_seen`, posting status, and the
  `preferences` checks for any role that appears again. If an existing role was
  added by hand or has a score that did not come from this rubric, rescore it
  before keeping it.
- Re-check existing roles against the current fit and preference criteria on
  each run. If an existing role is now below `fit.minimum_score` and its
  tracking status is still `new`, remove it from `data/jobs.json`. Keep roles
  already marked `interested`, `applied`, or `not_a_fit` so history stays
  visible, and do not resurface them as new fits.
- Keep `first_seen` from the existing role. Set `first_seen` to now for new roles.
- Never delete a role from `data/jobs.json` just because its tracking status is
  `not_a_fit`; the shortlist filters those out, and the Tracked view still needs them.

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
  "preferences": {
    "status": "aligned",
    "summary": "Aligned with your location, recency, seniority, and company-size preferences.",
    "checks": [
      {
        "label": "Location",
        "status": "aligned",
        "detail": "Remote in Canada with an optional Calgary hub."
      },
      {
        "label": "Recency",
        "status": "aligned",
        "detail": "Posted Dec 9, 5 days ago."
      },
      {
        "label": "Seniority",
        "status": "aligned",
        "detail": "Senior IC scope."
      },
      {
        "label": "Company size",
        "status": "aligned",
        "detail": "Established company with 2,000 employees."
      }
    ]
  },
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
