var st={title:"The Shortlist",tagline:"Top matches for you",scope:"Selected locations",footer_note:"Data lives in data/jobs.json and data/tracking.json."},H=document.querySelector("#app"),B=document.querySelector("#toast");if(!H||!B)throw Error("Missing app root");var v=H,P=B,o={meta:{},roles:[]},S="shortlist",y="all",R,F="shortlist-theme",E=document.documentElement.dataset.theme==="light"?"light":"dark",w=new Map,f=new Map,L={new:"New",interested:"Interested",applied:"Applied",not_a_fit:"Not a fit"},q={aligned:"Aligned",partial:"Partly aligned",mismatch:"Not aligned"},at=["interested","applied","not_a_fit"],nt=["new","interested","applied","not_a_fit"],rt=["all","interested","applied","not_a_fit"],it={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function a(t){return String(t??"").replace(/[&<>"']/g,(e)=>it[e]??e)}function b(t){if(!t)return"";try{let e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"?e.toString():""}catch{return""}}function N(t){if(!t)return null;let e=new Date(t);return Number.isNaN(e.getTime())?null:e}function V(t){let e=N(t);return e?e.toLocaleDateString("en-US",{month:"short",day:"numeric"}):""}function ot(t){let e=N(t);if(!e)return"Not yet";return e.toLocaleDateString("en-US",{month:"short",day:"numeric"})}function z(t){let e=N(t);if(!e)return"Date not listed";let s=Math.max(0,Math.floor((Date.now()-e.getTime())/86400000));if(s===0)return"Posted today";if(s===1)return"Posted yesterday";if(s<30)return`Posted ${s}d ago`;return`Posted ${V(t)}`}function ct(){if(o.meta.week_label)return o.meta.week_label;return`Week of ${(N(o.meta.generated_at)??new Date).toLocaleDateString("en-US",{month:"short",day:"numeric"})}`}function W(t,e){if(E=t,document.documentElement.dataset.theme=t,!e)return;try{localStorage.setItem(F,t)}catch{}}function M(){return{...st,...o.site??{}}}function lt(){return{new:o.roles.filter((t)=>t.tracking.status==="new").length,interested:o.roles.filter((t)=>t.tracking.status==="interested").length,applied:o.roles.filter((t)=>t.tracking.status==="applied").length,active:o.roles.filter((t)=>t.tracking.status!=="not_a_fit").length}}function dt(){return o.roles.filter((t)=>t.tracking.status!=="new"||t.tracking.note.trim()!=="").length}function ut(){let t=M(),e=lt(),s=V(o.meta.generated_at),n=(i,c,r)=>`<button type="button" class="rail-link ${S===i?"is-active":""}" data-action="view" data-view="${i}" aria-pressed="${S===i}"><span>${c}</span><span class="rail-count">${r}</span></button>`;return`
    <aside class="rail">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">TS</span>
        <div>
          <div class="brand-name">${a(t.title)}</div>
          <p class="brand-note">${a(t.tagline)}</p>
        </div>
      </div>
      <div class="issue">
        <p class="issue-week">${a(ct())}</p>
        <p class="issue-updated">${s?`Updated ${a(s)}`:"Weekly issue"}</p>
      </div>
      <nav class="rail-nav" aria-label="Views">
        ${n("shortlist","Shortlist",e.active)}
        ${n("tracked","Tracked",dt())}
      </nav>
      <dl class="rail-stats">
        <div><dt>Active</dt><dd>${e.active}</dd></div>
        <div><dt>New</dt><dd>${e.new}</dd></div>
        <div><dt>Interested</dt><dd>${e.interested}</dd></div>
        <div><dt>Applied</dt><dd>${e.applied}</dd></div>
      </dl>
      <div class="rail-bottom">
        <button type="button" class="theme-toggle" data-action="theme" aria-label="Switch to ${E==="dark"?"light":"dark"} mode">
          <span class="theme-swatch" aria-hidden="true"></span>
          <span>${E==="dark"?"Dark mode":"Light mode"}</span>
        </button>
        <p class="rail-foot">Runs every Monday. Your tracking stays on this machine.</p>
      </div>
    </aside>`}function Y(t,e){return`
    <header class="page-head">
      <h1>${t}</h1>
      <p class="page-deck">${e}</p>
    </header>`}function G(t){let e=f.get(t);if(e==="saving")return"Saving...";if(e==="saved")return"Saved";if(e==="error")return"Save failed";return""}function pt(t){let e=f.get(t);return`<span class="${e?`save-state is-${e}`:"save-state"}" data-save-for="${a(t)}">${G(t)}</span>`}function C(t){return t==="partial"||t==="mismatch"||t==="aligned"?t:"aligned"}function K(t){let e=t.preferences?.status;if(e==="aligned"||e==="partial"||e==="mismatch")return e;let s=t.preferences?.checks??[];if(s.some((n)=>C(n.status)==="mismatch"))return"mismatch";if(s.some((n)=>C(n.status)==="partial"))return"partial";return"aligned"}function gt(t){let e=t.preferences,s=e?.checks??[];if(!s.length)return"";let n=K(t),i=s.map((c)=>`
        <li class="pref-check pref-check--${C(c.status)}">
          <span class="pref-check-label">${a(c.label||"Preference")}</span>
          <span class="pref-check-detail">${a(c.detail||"")}</span>
        </li>`).join("");return`
    <section class="preference-band preference-band--${n}" aria-label="Preference alignment">
      <div class="pref-band-head">
        <h3 class="section-label">Aligns with your preferences</h3>
        <span class="pref-status pref-status--${n}">${q[n]}</span>
      </div>
      ${e?.summary?`<p class="pref-summary">${a(e.summary)}</p>`:""}
      <ul class="pref-checks">${i}</ul>
    </section>`}function ft(t){let e=b(t.profile_url),s=b(t.source_url),n=[e?`<a class="inline-link" href="${a(e)}" target="_blank" rel="noopener">View profile</a>`:"",s?`<a class="inline-link" href="${a(s)}" target="_blank" rel="noopener">Source</a>`:""].filter(Boolean).join("");return`
    <article class="contact">
      <div class="contact-head">
        <span class="contact-name">${a(t.name||"Contact")}</span>
        ${t.role?`<span class="contact-role">${a(t.role)}</span>`:""}
      </div>
      ${t.reason?`<p class="contact-reason">${a(t.reason)}</p>`:""}
      ${t.opener?`<p class="contact-opener"><span class="opener-label">Suggested opener</span>${a(t.opener)}</p>`:""}
      ${n?`<div class="contact-links">${n}</div>`:""}
    </article>`}function mt(t,e){let s=a(t.id),n=b(t.url),i=b(t.apply_url)||n,c=t.status==="open",r=typeof t.fit_score==="number"?t.fit_score.toFixed(1):"&ndash;",d=e===0&&(t.fit_score??0)>=8.5,h=gt(t),l=t.match_reasons??[],u=t.gaps??[],p=t.company_info??{},_=t.contacts??[],T=t.tracking.status,k=n?`<a href="${a(n)}" target="_blank" rel="noopener">${a(t.title)}</a>`:a(t.title),Z=t.location||"Location not listed",tt=at.map((g)=>`<button type="button" class="status-btn ${T===g?"is-active":""}" data-action="status" data-id="${s}" data-status="${g}" aria-pressed="${T===g}">${L[g]}</button>`).join(""),D=[p.stage?`<div><dt>Stage</dt><dd>${a(p.stage)}</dd></div>`:"",p.size?`<div><dt>Size</dt><dd>${a(p.size)}</dd></div>`:""].filter(Boolean).join(""),I=(p.notes??[]).map((g)=>`<li>${a(g)}</li>`).join(""),et=_.length?`<div class="contact-list">${_.map(ft).join("")}</div>`:'<p class="muted-note">No verified contact found yet. Check the posting or company team page.</p>';return`
    <article class="role ${d?"role--lead":""}" data-role-id="${s}">
      <aside class="role-score" aria-label="Good fit score ${a(r)}">
        <span class="score-number">${r}</span>
        <span class="score-caption">good fit</span>
        ${d?'<span class="top-fit">Top fit</span>':""}
      </aside>
      <div class="role-main">
        <div class="role-meta">
          <span class="company-line">
            <span class="company-mark">${a((t.company||"?").slice(0,1).toUpperCase())}</span>
            <span class="company-name">${a(t.company)}</span>
          </span>
          <span class="meta-sep" aria-hidden="true">/</span>
          <span>${a(Z)}</span>
          ${t.remote?'<span class="tag tag--remote">Remote</span>':""}
          <span class="tag ${c?"tag--open":"tag--unverified"}">${c?"Open on employer board":"Unverified posting"}</span>
        </div>

        <div class="role-head">
          <div>
            <h2>${k}</h2>
            <p class="role-deck">${a(t.fit_summary||t.role_summary||"")}</p>
          </div>
          <div class="role-facts">
            <span>${a(z(t.posted_at))}</span>
            <span>${a(t.salary||"Salary not listed")}</span>
            ${t.employment_type?`<span>${a(t.employment_type)}</span>`:""}
          </div>
        </div>

        ${h}

        <div class="role-details">
          <section>
            <h3 class="section-label">Good fit</h3>
            ${l.length?`<ul class="reasons">${l.map((g)=>`<li>${a(g)}</li>`).join("")}</ul>`:'<p class="muted-note">Fit notes will land with the next refresh.</p>'}
          </section>
          <section class="role-watch">
            <h3 class="section-label">Watch for</h3>
            ${u.length?`<ul class="gaps">${u.map((g)=>`<li>${a(g)}</li>`).join("")}</ul>`:'<p class="muted-note">No major gaps flagged.</p>'}
          </section>
        </div>

        <div class="role-lower">
          <section>
            <h3 class="section-label">Company</h3>
            <p class="company-description">${a(p.description||t.company_domain||"Company notes will be added after review.")}</p>
            ${D?`<dl class="company-facts">${D}</dl>`:""}
            ${p.why_now?`<p class="why-now">${a(p.why_now)}</p>`:""}
            ${I?`<ul class="company-notes">${I}</ul>`:""}
          </section>
          <section>
            <h3 class="section-label">People to contact</h3>
            ${et}
          </section>
        </div>

        <footer class="role-actions">
          <div class="status-group" role="group" aria-label="Status for ${a(t.title)}">
            ${tt}
          </div>
          ${i?`<a class="posting-link" href="${a(i)}" target="_blank" rel="noopener">View posting</a>`:""}
        </footer>

        <div class="note-row">
          <label class="note-label" for="note-${s}">
            <span>Private note</span>
            ${pt(t.id)}
          </label>
          <textarea class="role-note" id="note-${s}" data-action="note" data-id="${s}" placeholder="What stood out, who you messaged, next step...">${a(t.tracking.note)}</textarea>
        </div>
      </div>
    </article>`}function O(t,e){return`
    <div class="empty-state">
      <h3>${a(t)}</h3>
      <p>${a(e)}</p>
    </div>`}function U(t){let e=t.fit_score??0,s=(t.preferences?.checks??[]).find((i)=>(i.label||"").toLowerCase()==="compensation");if(!s)return e;let n=C(s.status);if(n==="aligned")return e+0.1;if(n==="mismatch")return e-0.1;return e}function ht(){let t=[...o.roles].sort((l,u)=>U(u)-U(l)||(u.fit_score??0)-(l.fit_score??0)||(u.posted_at??"").localeCompare(l.posted_at??"")),e=t.filter((l)=>l.tracking.status!=="not_a_fit"),s=t.length-e.length,n=o.roles.some((l)=>(l.preferences?.checks??[]).some((u)=>(u.label||"").toLowerCase()==="compensation")),i=o.meta.summary||"A short weekly read on the AI and ML roles most worth your attention.",c=e.length?`${e.length} role${e.length===1?"":"s"} made the cut.`:"The shortlist is empty.",r=n?"Sorted by good fit, with compensation as a light tie-breaker.":"Sorted by good fit, highest first.",d=s>0?`<span>Sorted by good fit.</span><span>${s} dismissed, kept in Tracked.</span>`:`<span>${r}</span><span>Status and notes save as you go.</span>`,h=e.length?e.map((l,u)=>mt(l,u)).join(""):O("No roles this week","The weekly refresh writes data/jobs.json. Run it once and the shortlist will appear here.");return`
    ${Y(c,a(i))}
    <section class="shortlist" aria-label="Weekly shortlist">
      <div class="list-line">${d}</div>
      ${h}
    </section>`}function $t(){let t=o.roles.filter((r)=>r.tracking.status!=="new"||r.tracking.note.trim()!==""),e={all:t.length,interested:t.filter((r)=>r.tracking.status==="interested").length,applied:t.filter((r)=>r.tracking.status==="applied").length,not_a_fit:t.filter((r)=>r.tracking.status==="not_a_fit").length},s=(y==="all"?t:t.filter((r)=>r.tracking.status===y)).sort((r,d)=>(d.tracking.updated_at??"").localeCompare(r.tracking.updated_at??"")||(d.fit_score??0)-(r.fit_score??0)),n=rt.map((r)=>{let d=r==="all"?"All":L[r];return`<button type="button" class="filter-btn ${y===r?"is-active":""}" data-action="tracked-filter" data-filter="${r}" aria-pressed="${y===r}">${d} ${e[r]}</button>`}).join(""),i=s.map((r)=>{let d=a(r.id),h=b(r.url),l=h?`<a class="row-title" href="${a(h)}" target="_blank" rel="noopener">${a(r.title)}</a>`:`<span class="row-title">${a(r.title)}</span>`,u=typeof r.fit_score==="number"?r.fit_score.toFixed(1):"&ndash;",p=(r.preferences?.checks??[]).length?K(r):null,_=p?` <span class="row-pref row-pref--${p}">prefs: ${q[p].toLowerCase()}</span>`:"",T=nt.map((k)=>`<option value="${k}" ${r.tracking.status===k?"selected":""}>${L[k]}</option>`).join("");return`
        <tr>
          <td>
            ${l}
            <div class="row-sub">${a(r.company)} / ${a(r.location||"Location not listed")} / ${a(z(r.posted_at))}${_}</div>
          </td>
          <td class="num-cell">${u}</td>
          <td>
            <select class="status-select" data-action="tracked-status" data-id="${d}" aria-label="Status for ${a(r.title)}">${T}</select>
          </td>
          <td>
            <textarea class="table-note" data-action="note" data-id="${d}" aria-label="Note for ${a(r.title)}" placeholder="Notes...">${a(r.tracking.note)}</textarea>
          </td>
          <td class="updated-cell">${a(ot(r.tracking.updated_at))}</td>
        </tr>`}).join(""),c=s.length?`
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
          <tbody>${i}</tbody>
        </table>
      </div>`:O(t.length?"Nothing with this status":"Nothing tracked yet",t.length?"Try another status filter to see the rest of your board.":"Mark a role Interested, Applied, or Not a fit from the shortlist and it will show up here.");return`
    ${Y("Your board.","Statuses and notes live locally in data/tracking.json, separate from the weekly refresh.")}
    <section class="board-view" aria-label="Tracked roles">
      <div class="board-toolbar">
        <div class="filter-row" role="group" aria-label="Filter tracked roles">${n}</div>
      </div>
      ${c}
    </section>`}function vt(){let t=M();return`
    <footer class="page-foot">
      <span>${a(t.scope)} AI roles.</span>
      <span>${a(t.footer_note)}</span>
    </footer>`}function m(t=!0){let e=window.scrollY;if(document.title=M().title,v.innerHTML=`
    <div class="app-shell">
      ${ut()}
      <main class="main">
        <div class="main-inner">
          ${S==="shortlist"?ht():$t()}
          ${vt()}
        </div>
      </main>
    </div>`,t)requestAnimationFrame(()=>window.scrollTo(0,e))}function A(t,e=!1){if(P.textContent=t,P.className=`toast is-visible${e?" is-error":""}`,R)window.clearTimeout(R);R=window.setTimeout(()=>{P.className="toast"},1800)}function x(t){return o.roles.find((e)=>e.id===t)}async function J(t,e){let s=await fetch(`/api/jobs/${encodeURIComponent(t)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)});if(!s.ok)throw Error(`Request failed with ${s.status}`);return(await s.json()).tracking}function j(t){let e=document.querySelector(`[data-save-for="${CSS.escape(t)}"]`);if(!e)return;let s=f.get(t);e.textContent=G(t),e.className=s?`save-state is-${s}`:"save-state"}async function Q(t){let e=x(t);if(!e)return;let s=e.tracking.note;f.set(t,"saving"),j(t);try{let n=await J(t,{note:s});if(e.tracking.updated_at=n.updated_at,e.tracking.note===s)f.set(t,"saved");A("Note saved")}catch{f.set(t,"error"),A("Could not save note",!0)}j(t)}function kt(t){let e=w.get(t);if(e)window.clearTimeout(e);f.set(t,"saving"),j(t),w.set(t,window.setTimeout(()=>{w.delete(t),Q(t)},550))}function yt(t){let e=w.get(t);if(!e)return;window.clearTimeout(e),w.delete(t),Q(t)}async function X(t,e){let s=x(t);if(!s)return;let n=s.tracking.status,i=n===e&&e!=="new"?"new":e;if(i===n)return;s.tracking.status=i,m();try{let c=await J(t,{status:i});s.tracking.status=i,s.tracking.updated_at=c.updated_at,f.set(t,"saved"),A(`Marked ${L[i]}`),m()}catch{s.tracking.status=n,m(),A("Could not save status",!0)}}v.addEventListener("click",(t)=>{let e=t.target?.closest("[data-action]");if(!e||e.dataset.action==="note"||e.dataset.action==="tracked-status")return;let s=e.dataset.action;if(s==="view"){let n=e.dataset.view;if(!n||n===S)return;S=n,window.scrollTo(0,0),m(!1)}else if(s==="theme")W(E==="dark"?"light":"dark",!0),m();else if(s==="status"){let n=e.dataset.id,i=e.dataset.status;if(n&&i)X(n,i)}else if(s==="tracked-filter"){let n=e.dataset.filter;if(!n)return;y=n,m()}});v.addEventListener("change",(t)=>{let e=t.target?.closest('select[data-action="tracked-status"]');if(!e)return;let s=e.dataset.id,n=e.value;if(s)X(s,n)});v.addEventListener("input",(t)=>{let e=t.target?.closest('textarea[data-action="note"]');if(!e)return;let s=e.dataset.id,n=s?x(s):void 0;if(!s||!n)return;n.tracking.note=e.value,kt(s)});v.addEventListener("focusout",(t)=>{let s=t.target?.closest('textarea[data-action="note"]')?.dataset.id;if(s)yt(s)});async function wt(){try{let t=await fetch("/api/state",{headers:{Accept:"application/json"}});if(!t.ok)throw Error(`Request failed with ${t.status}`);let e=await t.json();o={meta:e.meta??{},site:e.site??{},roles:Array.isArray(e.roles)?e.roles:[]},m(!1)}catch{v.innerHTML=`
      <main class="page">
        <div class="error-box">Could not load the shortlist. Start the local server and reload this page.</div>
      </main>`}}window.matchMedia("(prefers-color-scheme: light)").addEventListener("change",(t)=>{let e=null;try{e=localStorage.getItem(F)}catch{e=null}if(e==="light"||e==="dark")return;W(t.matches?"light":"dark",!1),m()});wt();
