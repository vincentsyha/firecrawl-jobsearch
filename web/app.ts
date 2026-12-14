type TrackingStatus = "new" | "interested" | "applied" | "not_a_fit";
type View = "shortlist" | "tracked";
type Theme = "light" | "dark";

interface Contact {
  name?: string;
  role?: string;
  reason?: string;
  profile_url?: string;
  source_url?: string;
  opener?: string;
}

interface CompanyInfo {
  description?: string;
  stage?: string;
  size?: string;
  why_now?: string;
  notes?: string[];
}

type PrefStatus = "aligned" | "partial" | "mismatch";

interface PreferenceCheck {
  label?: string;
  status?: PrefStatus | string;
  detail?: string;
}

interface Preferences {
  status?: PrefStatus | string;
  summary?: string;
  checks?: PreferenceCheck[];
}

interface Tracking {
  status: TrackingStatus;
  note: string;
  updated_at?: string | null;
}

interface Role {
  id: string;
  title: string;
  company: string;
  company_domain?: string;
  location?: string;
  remote?: boolean;
  employment_type?: string;
  posted_at?: string;
  url?: string;
  apply_url?: string;
  source?: string;
  source_type?: string;
  status?: string;
  checked_at?: string;
  salary?: string;
  fit_score?: number;
  fit_summary?: string;
  role_summary?: string;
  match_reasons?: string[];
  gaps?: string[];
  preferences?: Preferences;
  company_info?: CompanyInfo;
  contacts?: Contact[];
  tracking: Tracking;
}

interface SiteInfo {
  title: string;
  tagline: string;
  scope: string;
  footer_note: string;
}

interface AppState {
  meta: {
    generated_at?: string;
    week_label?: string;
    summary?: string;
    run_notes?: string[];
  };
  site?: Partial<SiteInfo>;
  roles: Role[];
}

const DEFAULT_SITE: SiteInfo = {
  title: "The Shortlist",
  tagline: "Top matches for you",
  scope: "Selected locations",
  footer_note: "Data lives in data/jobs.json and data/tracking.json.",
};

interface TrackingResponse {
  id: string;
  tracking: Tracking;
}

const appRoot = document.querySelector<HTMLDivElement>("#app");
const toastEl = document.querySelector<HTMLDivElement>("#toast");

if (!appRoot || !toastEl) {
  throw new Error("Missing app root");
}

const app: HTMLDivElement = appRoot;
const toast: HTMLDivElement = toastEl;

let state: AppState = { meta: {}, roles: [] };
let view: View = "shortlist";
let trackedFilter: TrackingStatus | "all" = "all";
let toastTimer: number | undefined;
const THEME_KEY = "shortlist-theme";
let theme: Theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
const noteTimers = new Map<string, number>();
const saveStates = new Map<string, "saving" | "saved" | "error">();

const STATUS_LABEL: Record<TrackingStatus, string> = {
  new: "New",
  interested: "Interested",
  applied: "Applied",
  not_a_fit: "Not a fit",
};

const PREF_LABEL: Record<PrefStatus, string> = {
  aligned: "Aligned",
  partial: "Partly aligned",
  mismatch: "Not aligned",
};

const CARD_STATUSES: TrackingStatus[] = ["interested", "applied", "not_a_fit"];
const ALL_STATUSES: TrackingStatus[] = ["new", "interested", "applied", "not_a_fit"];
const FILTER_STATUSES: Array<TrackingStatus | "all"> = ["all", "interested", "applied", "not_a_fit"];
const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

function safeUrl(value?: string | null): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatShort(value?: string | null): string {
  const date = parseDate(value);
  return date ? date.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
}

function formatUpdated(value?: string | null): string {
  const date = parseDate(value);
  if (!date) return "Not yet";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function postedLabel(value?: string | null): string {
  const date = parseDate(value);
  if (!date) return "Date not listed";
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
  if (days === 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  if (days < 30) return `Posted ${days}d ago`;
  return `Posted ${formatShort(value)}`;
}

function weekLabel(): string {
  if (state.meta.week_label) return state.meta.week_label;
  const date = parseDate(state.meta.generated_at) ?? new Date();
  return `Week of ${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

function setTheme(next: Theme, persist: boolean): void {
  theme = next;
  document.documentElement.dataset.theme = next;
  if (!persist) return;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Storage can be unavailable; the toggle still works for this session.
  }
}

function getSite(): SiteInfo {
  return { ...DEFAULT_SITE, ...(state.site ?? {}) };
}

function counts() {
  return {
    new: state.roles.filter((role) => role.tracking.status === "new").length,
    interested: state.roles.filter((role) => role.tracking.status === "interested").length,
    applied: state.roles.filter((role) => role.tracking.status === "applied").length,
    active: state.roles.filter((role) => role.tracking.status !== "not_a_fit").length,
  };
}

function trackedCount(): number {
  return state.roles.filter(
    (role) => role.tracking.status !== "new" || role.tracking.note.trim() !== "",
  ).length;
}

function renderRail(): string {
  const site = getSite();
  const stats = counts();
  const generated = formatShort(state.meta.generated_at);
  const navButton = (target: View, label: string, count: number) =>
    `<button type="button" class="rail-link ${view === target ? "is-active" : ""}" data-action="view" data-view="${target}" aria-pressed="${view === target}"><span>${label}</span><span class="rail-count">${count}</span></button>`;
  return `
    <aside class="rail">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">TS</span>
        <div>
          <div class="brand-name">${esc(site.title)}</div>
          <p class="brand-note">${esc(site.tagline)}</p>
        </div>
      </div>
      <div class="issue">
        <p class="issue-week">${esc(weekLabel())}</p>
        <p class="issue-updated">${generated ? `Updated ${esc(generated)}` : "Weekly issue"}</p>
      </div>
      <nav class="rail-nav" aria-label="Views">
        ${navButton("shortlist", "Shortlist", stats.active)}
        ${navButton("tracked", "Tracked", trackedCount())}
      </nav>
      <dl class="rail-stats">
        <div><dt>Active</dt><dd>${stats.active}</dd></div>
        <div><dt>New</dt><dd>${stats.new}</dd></div>
        <div><dt>Interested</dt><dd>${stats.interested}</dd></div>
        <div><dt>Applied</dt><dd>${stats.applied}</dd></div>
      </dl>
      <div class="rail-bottom">
        <button type="button" class="theme-toggle" data-action="theme" aria-label="Switch to ${theme === "dark" ? "light" : "dark"} mode">
          <span class="theme-swatch" aria-hidden="true"></span>
          <span>${theme === "dark" ? "Dark mode" : "Light mode"}</span>
        </button>
        <p class="rail-foot">Runs every Monday. Your tracking stays on this machine.</p>
      </div>
    </aside>`;
}

function renderHead(title: string, deck: string): string {
  return `
    <header class="page-head">
      <h1>${title}</h1>
      <p class="page-deck">${deck}</p>
    </header>`;
}

function saveStateText(id: string): string {
  const status = saveStates.get(id);
  if (status === "saving") return "Saving...";
  if (status === "saved") return "Saved";
  if (status === "error") return "Save failed";
  return "";
}

function renderSaveState(id: string): string {
  const status = saveStates.get(id);
  const className = status ? `save-state is-${status}` : "save-state";
  return `<span class="${className}" data-save-for="${esc(id)}">${saveStateText(id)}</span>`;
}

function normalizePrefStatus(value: unknown): PrefStatus {
  return value === "partial" || value === "mismatch" || value === "aligned" ? value : "aligned";
}

function prefStatus(role: Role): PrefStatus {
  const raw = role.preferences?.status;
  if (raw === "aligned" || raw === "partial" || raw === "mismatch") return raw;
  const checks = role.preferences?.checks ?? [];
  if (checks.some((check) => normalizePrefStatus(check.status) === "mismatch")) return "mismatch";
  if (checks.some((check) => normalizePrefStatus(check.status) === "partial")) return "partial";
  return "aligned";
}

function renderPreferences(role: Role): string {
  const prefs = role.preferences;
  const checks = prefs?.checks ?? [];
  if (!checks.length) return "";
  const status = prefStatus(role);
  const items = checks
    .map((check) => {
      const checkStatus = normalizePrefStatus(check.status);
      return `
        <li class="pref-check pref-check--${checkStatus}">
          <span class="pref-check-label">${esc(check.label || "Preference")}</span>
          <span class="pref-check-detail">${esc(check.detail || "")}</span>
        </li>`;
    })
    .join("");
  return `
    <section class="preference-band preference-band--${status}" aria-label="Preference alignment">
      <div class="pref-band-head">
        <h3 class="section-label">Aligns with your preferences</h3>
        <span class="pref-status pref-status--${status}">${PREF_LABEL[status]}</span>
      </div>
      ${prefs?.summary ? `<p class="pref-summary">${esc(prefs.summary)}</p>` : ""}
      <ul class="pref-checks">${items}</ul>
    </section>`;
}

function renderContact(contact: Contact): string {
  const profile = safeUrl(contact.profile_url);
  const source = safeUrl(contact.source_url);
  const links = [
    profile ? `<a class="inline-link" href="${esc(profile)}" target="_blank" rel="noopener">View profile</a>` : "",
    source ? `<a class="inline-link" href="${esc(source)}" target="_blank" rel="noopener">Source</a>` : "",
  ]
    .filter(Boolean)
    .join("");
  return `
    <article class="contact">
      <div class="contact-head">
        <span class="contact-name">${esc(contact.name || "Contact")}</span>
        ${contact.role ? `<span class="contact-role">${esc(contact.role)}</span>` : ""}
      </div>
      ${contact.reason ? `<p class="contact-reason">${esc(contact.reason)}</p>` : ""}
      ${contact.opener ? `<p class="contact-opener"><span class="opener-label">Suggested opener</span>${esc(contact.opener)}</p>` : ""}
      ${links ? `<div class="contact-links">${links}</div>` : ""}
    </article>`;
}

function renderRoleCard(role: Role, index: number): string {
  const id = esc(role.id);
  const url = safeUrl(role.url);
  const applyUrl = safeUrl(role.apply_url) || url;
  const verified = role.status === "open";
  const score = typeof role.fit_score === "number" ? role.fit_score.toFixed(1) : "&ndash;";
  const lead = index === 0 && (role.fit_score ?? 0) >= 8.5;
  const preferenceBlock = renderPreferences(role);
  const reasons = role.match_reasons ?? [];
  const gaps = role.gaps ?? [];
  const company = role.company_info ?? {};
  const contacts = role.contacts ?? [];
  const status = role.tracking.status;
  const title = url
    ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(role.title)}</a>`
    : esc(role.title);
  const meta = role.location || "Location not listed";

  const statusButtons = CARD_STATUSES.map(
    (option) =>
      `<button type="button" class="status-btn ${status === option ? "is-active" : ""}" data-action="status" data-id="${id}" data-status="${option}" aria-pressed="${status === option}">${STATUS_LABEL[option]}</button>`,
  ).join("");

  const facts = [
    company.stage ? `<div><dt>Stage</dt><dd>${esc(company.stage)}</dd></div>` : "",
    company.size ? `<div><dt>Size</dt><dd>${esc(company.size)}</dd></div>` : "",
  ]
    .filter(Boolean)
    .join("");

  const companyNotes = (company.notes ?? [])
    .map((note) => `<li>${esc(note)}</li>`)
    .join("");

  const contactBlock = contacts.length
    ? `<div class="contact-list">${contacts.map(renderContact).join("")}</div>`
    : `<p class="muted-note">No verified contact found yet. Check the posting or company team page.</p>`;

  return `
    <article class="role ${lead ? "role--lead" : ""}" data-role-id="${id}">
      <aside class="role-score" aria-label="Good fit score ${esc(score)}">
        <span class="score-number">${score}</span>
        <span class="score-caption">good fit</span>
        ${lead ? `<span class="top-fit">Top fit</span>` : ""}
      </aside>
      <div class="role-main">
        <div class="role-meta">
          <span class="company-line">
            <span class="company-mark">${esc((role.company || "?").slice(0, 1).toUpperCase())}</span>
            <span class="company-name">${esc(role.company)}</span>
          </span>
          <span class="meta-sep" aria-hidden="true">/</span>
          <span>${esc(meta)}</span>
          ${role.remote ? `<span class="tag tag--remote">Remote</span>` : ""}
          <span class="tag ${verified ? "tag--open" : "tag--unverified"}">${verified ? "Open on employer board" : "Unverified posting"}</span>
        </div>

        <div class="role-head">
          <div>
            <h2>${title}</h2>
            <p class="role-deck">${esc(role.fit_summary || role.role_summary || "")}</p>
          </div>
          <div class="role-facts">
            <span>${esc(postedLabel(role.posted_at))}</span>
            <span>${esc(role.salary || "Salary not listed")}</span>
            ${role.employment_type ? `<span>${esc(role.employment_type)}</span>` : ""}
          </div>
        </div>

        ${preferenceBlock}

        <div class="role-details">
          <section>
            <h3 class="section-label">Good fit</h3>
            ${reasons.length ? `<ul class="reasons">${reasons.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>` : `<p class="muted-note">Fit notes will land with the next refresh.</p>`}
          </section>
          <section class="role-watch">
            <h3 class="section-label">Watch for</h3>
            ${gaps.length ? `<ul class="gaps">${gaps.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>` : `<p class="muted-note">No major gaps flagged.</p>`}
          </section>
        </div>

        <div class="role-lower">
          <section>
            <h3 class="section-label">Company</h3>
            <p class="company-description">${esc(company.description || role.company_domain || "Company notes will be added after review.")}</p>
            ${facts ? `<dl class="company-facts">${facts}</dl>` : ""}
            ${company.why_now ? `<p class="why-now">${esc(company.why_now)}</p>` : ""}
            ${companyNotes ? `<ul class="company-notes">${companyNotes}</ul>` : ""}
          </section>
          <section>
            <h3 class="section-label">People to contact</h3>
            ${contactBlock}
          </section>
        </div>

        <footer class="role-actions">
          <div class="status-group" role="group" aria-label="Status for ${esc(role.title)}">
            ${statusButtons}
          </div>
          ${applyUrl ? `<a class="posting-link" href="${esc(applyUrl)}" target="_blank" rel="noopener">View posting</a>` : ""}
        </footer>

        <div class="note-row">
          <label class="note-label" for="note-${id}">
            <span>Private note</span>
            ${renderSaveState(role.id)}
          </label>
          <textarea class="role-note" id="note-${id}" data-action="note" data-id="${id}" placeholder="What stood out, who you messaged, next step...">${esc(role.tracking.note)}</textarea>
        </div>
      </div>
    </article>`;
}

function renderEmpty(title: string, copy: string): string {
  return `
    <div class="empty-state">
      <h3>${esc(title)}</h3>
      <p>${esc(copy)}</p>
    </div>`;
}

function rankKey(role: Role): number {
  const base = role.fit_score ?? 0;
  const compensation = (role.preferences?.checks ?? []).find(
    (check) => (check.label || "").toLowerCase() === "compensation",
  );
  if (!compensation) return base;
  const status = normalizePrefStatus(compensation.status);
  if (status === "aligned") return base + 0.1;
  if (status === "mismatch") return base - 0.1;
  return base;
}

function renderShortlist(): string {
  const ranked = [...state.roles].sort(
    (a, b) =>
      rankKey(b) - rankKey(a) ||
      (b.fit_score ?? 0) - (a.fit_score ?? 0) ||
      (b.posted_at ?? "").localeCompare(a.posted_at ?? ""),
  );
  const visible = ranked.filter((role) => role.tracking.status !== "not_a_fit");
  const dismissed = ranked.length - visible.length;
  const hasCompensation = state.roles.some((role) =>
    (role.preferences?.checks ?? []).some(
      (check) => (check.label || "").toLowerCase() === "compensation",
    ),
  );
  const summary =
    state.meta.summary ||
    "A short weekly read on the AI and ML roles most worth your attention.";
  const title = visible.length
    ? `${visible.length} role${visible.length === 1 ? "" : "s"} made the cut.`
    : "The shortlist is empty.";
  const sortNote = hasCompensation
    ? "Sorted by good fit, with compensation as a light tie-breaker."
    : "Sorted by good fit, highest first.";
  const note =
    dismissed > 0
      ? `<span>Sorted by good fit.</span><span>${dismissed} dismissed, kept in Tracked.</span>`
      : `<span>${sortNote}</span><span>Status and notes save as you go.</span>`;

  const body = visible.length
    ? visible.map((role, index) => renderRoleCard(role, index)).join("")
    : renderEmpty(
        "No roles this week",
        "The weekly refresh writes data/jobs.json. Run it once and the shortlist will appear here.",
      );

  return `
    ${renderHead(title, esc(summary))}
    <section class="shortlist" aria-label="Weekly shortlist">
      <div class="list-line">${note}</div>
      ${body}
    </section>`;
}

function renderTracked(): string {
  const tracked = state.roles.filter(
    (role) => role.tracking.status !== "new" || role.tracking.note.trim() !== "",
  );
  const countsByStatus = {
    all: tracked.length,
    interested: tracked.filter((role) => role.tracking.status === "interested").length,
    applied: tracked.filter((role) => role.tracking.status === "applied").length,
    not_a_fit: tracked.filter((role) => role.tracking.status === "not_a_fit").length,
  };
  const visible = (trackedFilter === "all"
    ? tracked
    : tracked.filter((role) => role.tracking.status === trackedFilter)
  ).sort(
    (a, b) =>
      (b.tracking.updated_at ?? "").localeCompare(a.tracking.updated_at ?? "") ||
      (b.fit_score ?? 0) - (a.fit_score ?? 0),
  );

  const filters = FILTER_STATUSES.map((option) => {
    const label = option === "all" ? "All" : STATUS_LABEL[option];
    return `<button type="button" class="filter-btn ${trackedFilter === option ? "is-active" : ""}" data-action="tracked-filter" data-filter="${option}" aria-pressed="${trackedFilter === option}">${label} ${countsByStatus[option]}</button>`;
  }).join("");

  const rows = visible
    .map((role) => {
      const id = esc(role.id);
      const url = safeUrl(role.url);
      const title = url
        ? `<a class="row-title" href="${esc(url)}" target="_blank" rel="noopener">${esc(role.title)}</a>`
        : `<span class="row-title">${esc(role.title)}</span>`;
      const score = typeof role.fit_score === "number" ? role.fit_score.toFixed(1) : "&ndash;";
      const pref = (role.preferences?.checks ?? []).length ? prefStatus(role) : null;
      const prefBadge = pref
        ? ` <span class="row-pref row-pref--${pref}">prefs: ${PREF_LABEL[pref].toLowerCase()}</span>`
        : "";
      const options = ALL_STATUSES.map(
        (option) =>
          `<option value="${option}" ${role.tracking.status === option ? "selected" : ""}>${STATUS_LABEL[option]}</option>`,
      ).join("");
      return `
        <tr>
          <td>
            ${title}
            <div class="row-sub">${esc(role.company)} / ${esc(role.location || "Location not listed")} / ${esc(postedLabel(role.posted_at))}${prefBadge}</div>
          </td>
          <td class="num-cell">${score}</td>
          <td>
            <select class="status-select" data-action="tracked-status" data-id="${id}" aria-label="Status for ${esc(role.title)}">${options}</select>
          </td>
          <td>
            <textarea class="table-note" data-action="note" data-id="${id}" aria-label="Note for ${esc(role.title)}" placeholder="Notes...">${esc(role.tracking.note)}</textarea>
          </td>
          <td class="updated-cell">${esc(formatUpdated(role.tracking.updated_at))}</td>
        </tr>`;
    })
    .join("");

  const body = visible.length
    ? `
      <div class="ledger-wrap">
        <table class="ledger">
          <thead>
            <tr>
              <th>Role</th>
              <th>Good fit</th>
              <th>Status</th>
              <th>Note</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`
    : renderEmpty(
        tracked.length ? "Nothing with this status" : "Nothing tracked yet",
        tracked.length
          ? "Try another status filter to see the rest of your board."
          : "Mark a role Interested, Applied, or Not a fit from the shortlist and it will show up here.",
      );

  return `
    ${renderHead("Your board.", "Statuses and notes live locally in data/tracking.json, separate from the weekly refresh.")}
    <section class="board-view" aria-label="Tracked roles">
      <div class="board-toolbar">
        <div class="filter-row" role="group" aria-label="Filter tracked roles">${filters}</div>
      </div>
      ${body}
    </section>`;
}

function renderFoot(): string {
  const site = getSite();
  return `
    <footer class="page-foot">
      <span>${esc(site.scope)} AI roles.</span>
      <span>${esc(site.footer_note)}</span>
    </footer>`;
}

function render(preserveScroll = true): void {
  const scrollY = window.scrollY;
  document.title = getSite().title;
  app.innerHTML = `
    <div class="app-shell">
      ${renderRail()}
      <main class="main">
        <div class="main-inner">
          ${view === "shortlist" ? renderShortlist() : renderTracked()}
          ${renderFoot()}
        </div>
      </main>
    </div>`;
  if (preserveScroll) {
    requestAnimationFrame(() => window.scrollTo(0, scrollY));
  }
}

function showToast(message: string, isError = false): void {
  toast.textContent = message;
  toast.className = `toast is-visible${isError ? " is-error" : ""}`;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.className = "toast";
  }, 1800);
}

function findRole(id: string): Role | undefined {
  return state.roles.find((role) => role.id === id);
}

async function patchRole(
  id: string,
  payload: { status?: TrackingStatus; note?: string },
): Promise<Tracking> {
  const response = await fetch(`/api/jobs/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }
  const data = (await response.json()) as TrackingResponse;
  return data.tracking;
}

function updateSaveIndicator(id: string): void {
  const el = document.querySelector<HTMLElement>(`[data-save-for="${CSS.escape(id)}"]`);
  if (!el) return;
  const status = saveStates.get(id);
  el.textContent = saveStateText(id);
  el.className = status ? `save-state is-${status}` : "save-state";
}

async function saveNote(id: string): Promise<void> {
  const role = findRole(id);
  if (!role) return;
  const sent = role.tracking.note;
  saveStates.set(id, "saving");
  updateSaveIndicator(id);
  try {
    const tracking = await patchRole(id, { note: sent });
    role.tracking.updated_at = tracking.updated_at;
    if (role.tracking.note === sent) {
      saveStates.set(id, "saved");
    }
    showToast("Note saved");
  } catch {
    saveStates.set(id, "error");
    showToast("Could not save note", true);
  }
  updateSaveIndicator(id);
}

function scheduleNoteSave(id: string): void {
  const existing = noteTimers.get(id);
  if (existing) window.clearTimeout(existing);
  saveStates.set(id, "saving");
  updateSaveIndicator(id);
  noteTimers.set(
    id,
    window.setTimeout(() => {
      noteTimers.delete(id);
      void saveNote(id);
    }, 550),
  );
}

function flushNoteSave(id: string): void {
  const existing = noteTimers.get(id);
  if (!existing) return;
  window.clearTimeout(existing);
  noteTimers.delete(id);
  void saveNote(id);
}

async function setStatus(id: string, next: TrackingStatus): Promise<void> {
  const role = findRole(id);
  if (!role) return;
  const previous = role.tracking.status;
  const status: TrackingStatus = previous === next && next !== "new" ? "new" : next;
  if (status === previous) return;
  role.tracking.status = status;
  render();
  try {
    const tracking = await patchRole(id, { status });
    role.tracking.status = status;
    role.tracking.updated_at = tracking.updated_at;
    saveStates.set(id, "saved");
    showToast(`Marked ${STATUS_LABEL[status]}`);
    render();
  } catch {
    role.tracking.status = previous;
    render();
    showToast("Could not save status", true);
  }
}

app.addEventListener("click", (event) => {
  const target = (event.target as Element | null)?.closest<HTMLElement>("[data-action]");
  if (!target || target.dataset.action === "note" || target.dataset.action === "tracked-status") return;
  const action = target.dataset.action;
  if (action === "view") {
    const next = target.dataset.view as View | undefined;
    if (!next || next === view) return;
    view = next;
    window.scrollTo(0, 0);
    render(false);
  } else if (action === "theme") {
    setTheme(theme === "dark" ? "light" : "dark", true);
    render();
  } else if (action === "status") {
    const id = target.dataset.id;
    const status = target.dataset.status as TrackingStatus | undefined;
    if (id && status) void setStatus(id, status);
  } else if (action === "tracked-filter") {
    const next = target.dataset.filter as TrackingStatus | "all" | undefined;
    if (!next) return;
    trackedFilter = next;
    render();
  }
});

app.addEventListener("change", (event) => {
  const select = (event.target as Element | null)?.closest<HTMLSelectElement>(
    'select[data-action="tracked-status"]',
  );
  if (!select) return;
  const id = select.dataset.id;
  const status = select.value as TrackingStatus;
  if (id) void setStatus(id, status);
});

app.addEventListener("input", (event) => {
  const textarea = (event.target as Element | null)?.closest<HTMLTextAreaElement>(
    'textarea[data-action="note"]',
  );
  if (!textarea) return;
  const id = textarea.dataset.id;
  const role = id ? findRole(id) : undefined;
  if (!id || !role) return;
  role.tracking.note = textarea.value;
  scheduleNoteSave(id);
});

app.addEventListener("focusout", (event) => {
  const textarea = (event.target as Element | null)?.closest<HTMLTextAreaElement>(
    'textarea[data-action="note"]',
  );
  const id = textarea?.dataset.id;
  if (id) flushNoteSave(id);
});

async function loadState(): Promise<void> {
  try {
    const response = await fetch("/api/state", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Request failed with ${response.status}`);
    const data = (await response.json()) as AppState;
    state = {
      meta: data.meta ?? {},
      site: data.site ?? {},
      roles: Array.isArray(data.roles) ? data.roles : [],
    };
    render(false);
  } catch {
    app.innerHTML = `
      <main class="page">
        <div class="error-box">Could not load the shortlist. Start the local server and reload this page.</div>
      </main>`;
  }
}

window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (event) => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    saved = null;
  }
  if (saved === "light" || saved === "dark") return;
  setTheme(event.matches ? "light" : "dark", false);
  render();
});

void loadState();
