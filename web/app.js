var et={title:"The Shortlist",tagline:"Top matches for you",scope:"Selected locations",footer_note:"Data lives in data/jobs.json and data/tracking.json."},U=document.querySelector("#app"),H=document.querySelector("#toast");if(!U||!H)throw Error("Missing app root");var m=U,P=H,c={meta:{},roles:[]},y="shortlist",v="all",N,B="shortlist-theme",E=document.documentElement.dataset.theme==="light"?"light":"dark",k=new Map,g=new Map,L={new:"New",interested:"Interested",applied:"Applied",not_a_fit:"Not a fit"},F={aligned:"Aligned",partial:"Partly aligned",mismatch:"Not aligned"},st=["interested","applied","not_a_fit"],at=["new","interested","applied","not_a_fit"],nt=["all","interested","applied","not_a_fit"],rt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function a(t){return String(t??"").replace(/[&<>"']/g,(e)=>rt[e]??e)}function w(t){if(!t)return"";try{let e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"?e.toString():""}catch{return""}}function C(t){if(!t)return null;let e=new Date(t);return Number.isNaN(e.getTime())?null:e}function q(t){let e=C(t);return e?e.toLocaleDateString("en-US",{month:"short",day:"numeric"}):""}function it(t){let e=C(t);if(!e)return"Not yet";return e.toLocaleDateString("en-US",{month:"short",day:"numeric"})}function V(t){let e=C(t);if(!e)return"Date not listed";let s=Math.max(0,Math.floor((Date.now()-e.getTime())/86400000));if(s===0)return"Posted today";if(s===1)return"Posted yesterday";if(s<30)return`Posted ${s}d ago`;return`Posted ${q(t)}`}function ot(){if(c.meta.week_label)return c.meta.week_label;return`Week of ${(C(c.meta.generated_at)??new Date).toLocaleDateString("en-US",{month:"short",day:"numeric"})}`}function z(t,e){if(E=t,document.documentElement.dataset.theme=t,!e)return;try{localStorage.setItem(B,t)}catch{}}function M(){return{...et,...c.site??{}}}function ct(){return{new:c.roles.filter((t)=>t.tracking.status==="new").length,interested:c.roles.filter((t)=>t.tracking.status==="interested").length,applied:c.roles.filter((t)=>t.tracking.status==="applied").length,active:c.roles.filter((t)=>t.tracking.status!=="not_a_fit").length}}function lt(){return c.roles.filter((t)=>t.tracking.status!=="new"||t.tracking.note.trim()!=="").length}function dt(){let t=M(),e=ct(),s=q(c.meta.generated_at),r=(i,l,n)=>`<button type="button" class="rail-link ${y===i?"is-active":""}" data-action="view" data-view="${i}" aria-pressed="${y===i}"><span>${l}</span><span class="rail-count">${n}</span></button>`;return`
    <aside class="rail">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">TS</span>
        <div>
          <div class="brand-name">${a(t.title)}</div>
          <p class="brand-note">${a(t.tagline)}</p>
        </div>
      </div>
      <div class="issue">
        <p class="issue-week">${a(ot())}</p>
        <p class="issue-updated">${s?`Updated ${a(s)}`:"Weekly issue"}</p>
      </div>
      <nav class="rail-nav" aria-label="Views">
        ${r("shortlist","Shortlist",e.active)}
        ${r("tracked","Tracked",lt())}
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
    </aside>`}function W(t,e){return`
    <header class="page-head">
      <h1>${t}</h1>
      <p class="page-deck">${e}</p>
    </header>`}function Y(t){let e=g.get(t);if(e==="saving")return"Saving...";if(e==="saved")return"Saved";if(e==="error")return"Save failed";return""}function ut(t){let e=g.get(t);return`<span class="${e?`save-state is-${e}`:"save-state"}" data-save-for="${a(t)}">${Y(t)}</span>`}function R(t){return t==="partial"||t==="mismatch"||t==="aligned"?t:"aligned"}function G(t){let e=t.preferences?.status;if(e==="aligned"||e==="partial"||e==="mismatch")return e;let s=t.preferences?.checks??[];if(s.some((r)=>R(r.status)==="mismatch"))return"mismatch";if(s.some((r)=>R(r.status)==="partial"))return"partial";return"aligned"}function pt(t){let e=t.preferences,s=e?.checks??[];if(!s.length)return"";let r=G(t),i=s.map((l)=>`
        <li class="pref-check pref-check--${R(l.status)}">
          <span class="pref-check-label">${a(l.label||"Preference")}</span>
          <span class="pref-check-detail">${a(l.detail||"")}</span>
        </li>`).join("");return`
    <section class="preference-band preference-band--${r}" aria-label="Preference alignment">
      <div class="pref-band-head">
        <h3 class="section-label">Aligns with your preferences</h3>
        <span class="pref-status pref-status--${r}">${F[r]}</span>
      </div>
      ${e?.summary?`<p class="pref-summary">${a(e.summary)}</p>`:""}
      <ul class="pref-checks">${i}</ul>
    </section>`}function gt(t){let e=w(t.profile_url),s=w(t.source_url),r=[e?`<a class="inline-link" href="${a(e)}" target="_blank" rel="noopener">View profile</a>`:"",s?`<a class="inline-link" href="${a(s)}" target="_blank" rel="noopener">Source</a>`:""].filter(Boolean).join("");return`
    <article class="contact">
      <div class="contact-head">
        <span class="contact-name">${a(t.name||"Contact")}</span>
        ${t.role?`<span class="contact-role">${a(t.role)}</span>`:""}
      </div>
      ${t.reason?`<p class="contact-reason">${a(t.reason)}</p>`:""}
      ${t.opener?`<p class="contact-opener"><span class="opener-label">Suggested opener</span>${a(t.opener)}</p>`:""}
      ${r?`<div class="contact-links">${r}</div>`:""}
    </article>`}function ft(t,e){let s=a(t.id),r=w(t.url),i=w(t.apply_url)||r,l=t.status==="open",n=typeof t.fit_score==="number"?t.fit_score.toFixed(1):"&ndash;",o=e===0&&(t.fit_score??0)>=8.5,p=pt(t),S=t.match_reasons??[],b=t.gaps??[],d=t.company_info??{},_=t.contacts??[],T=t.tracking.status,h=r?`<a href="${a(r)}" target="_blank" rel="noopener">${a(t.title)}</a>`:a(t.title),X=t.location||"Location not listed",Z=st.map((u)=>`<button type="button" class="status-btn ${T===u?"is-active":""}" data-action="status" data-id="${s}" data-status="${u}" aria-pressed="${T===u}">${L[u]}</button>`).join(""),D=[d.stage?`<div><dt>Stage</dt><dd>${a(d.stage)}</dd></div>`:"",d.size?`<div><dt>Size</dt><dd>${a(d.size)}</dd></div>`:""].filter(Boolean).join(""),I=(d.notes??[]).map((u)=>`<li>${a(u)}</li>`).join(""),tt=_.length?`<div class="contact-list">${_.map(gt).join("")}</div>`:'<p class="muted-note">No verified contact found yet. Check the posting or company team page.</p>';return`
    <article class="role ${o?"role--lead":""}" data-role-id="${s}">
      <aside class="role-score" aria-label="Good fit score ${a(n)}">
        <span class="score-number">${n}</span>
        <span class="score-caption">good fit</span>
        ${o?'<span class="top-fit">Top fit</span>':""}
      </aside>
      <div class="role-main">
        <div class="role-meta">
          <span class="company-line">
            <span class="company-mark">${a((t.company||"?").slice(0,1).toUpperCase())}</span>
            <span class="company-name">${a(t.company)}</span>
          </span>
          <span class="meta-sep" aria-hidden="true">/</span>
          <span>${a(X)}</span>
          ${t.remote?'<span class="tag tag--remote">Remote</span>':""}
          <span class="tag ${l?"tag--open":"tag--unverified"}">${l?"Open on employer board":"Unverified posting"}</span>
        </div>

        <div class="role-head">
          <div>
            <h2>${h}</h2>
            <p class="role-deck">${a(t.fit_summary||t.role_summary||"")}</p>
          </div>
          <div class="role-facts">
            <span>${a(V(t.posted_at))}</span>
            <span>${a(t.salary||"Salary not listed")}</span>
            ${t.employment_type?`<span>${a(t.employment_type)}</span>`:""}
          </div>
        </div>

        ${p}

        <div class="role-details">
          <section>
            <h3 class="section-label">Good fit</h3>
            ${S.length?`<ul class="reasons">${S.map((u)=>`<li>${a(u)}</li>`).join("")}</ul>`:'<p class="muted-note">Fit notes will land with the next refresh.</p>'}
          </section>
          <section class="role-watch">
            <h3 class="section-label">Watch for</h3>
            ${b.length?`<ul class="gaps">${b.map((u)=>`<li>${a(u)}</li>`).join("")}</ul>`:'<p class="muted-note">No major gaps flagged.</p>'}
          </section>
        </div>

        <div class="role-lower">
          <section>
            <h3 class="section-label">Company</h3>
            <p class="company-description">${a(d.description||t.company_domain||"Company notes will be added after review.")}</p>
            ${D?`<dl class="company-facts">${D}</dl>`:""}
            ${d.why_now?`<p class="why-now">${a(d.why_now)}</p>`:""}
            ${I?`<ul class="company-notes">${I}</ul>`:""}
          </section>
          <section>
            <h3 class="section-label">People to contact</h3>
            ${tt}
          </section>
        </div>

        <footer class="role-actions">
          <div class="status-group" role="group" aria-label="Status for ${a(t.title)}">
            ${Z}
          </div>
          ${i?`<a class="posting-link" href="${a(i)}" target="_blank" rel="noopener">View posting</a>`:""}
        </footer>

        <div class="note-row">
          <label class="note-label" for="note-${s}">
            <span>Private note</span>
            ${ut(t.id)}
          </label>
          <textarea class="role-note" id="note-${s}" data-action="note" data-id="${s}" placeholder="What stood out, who you messaged, next step...">${a(t.tracking.note)}</textarea>
        </div>
      </div>
    </article>`}function O(t,e){return`
    <div class="empty-state">
      <h3>${a(t)}</h3>
      <p>${a(e)}</p>
    </div>`}function mt(){let t=[...c.roles].sort((o,p)=>(p.fit_score??0)-(o.fit_score??0)||(p.posted_at??"").localeCompare(o.posted_at??"")),e=t.filter((o)=>o.tracking.status!=="not_a_fit"),s=t.length-e.length,r=c.meta.summary||"A short weekly read on the AI and ML roles most worth your attention.",i=e.length?`${e.length} role${e.length===1?"":"s"} made the cut.`:"The shortlist is empty.",l=s>0?`<span>Sorted by good fit.</span><span>${s} dismissed, kept in Tracked.</span>`:"<span>Sorted by good fit, highest first.</span><span>Status and notes save as you go.</span>",n=e.length?e.map((o,p)=>ft(o,p)).join(""):O("No roles this week","The weekly refresh writes data/jobs.json. Run it once and the shortlist will appear here.");return`
    ${W(i,a(r))}
    <section class="shortlist" aria-label="Weekly shortlist">
      <div class="list-line">${l}</div>
      ${n}
    </section>`}function ht(){let t=c.roles.filter((n)=>n.tracking.status!=="new"||n.tracking.note.trim()!==""),e={all:t.length,interested:t.filter((n)=>n.tracking.status==="interested").length,applied:t.filter((n)=>n.tracking.status==="applied").length,not_a_fit:t.filter((n)=>n.tracking.status==="not_a_fit").length},s=(v==="all"?t:t.filter((n)=>n.tracking.status===v)).sort((n,o)=>(o.tracking.updated_at??"").localeCompare(n.tracking.updated_at??"")||(o.fit_score??0)-(n.fit_score??0)),r=nt.map((n)=>{let o=n==="all"?"All":L[n];return`<button type="button" class="filter-btn ${v===n?"is-active":""}" data-action="tracked-filter" data-filter="${n}" aria-pressed="${v===n}">${o} ${e[n]}</button>`}).join(""),i=s.map((n)=>{let o=a(n.id),p=w(n.url),S=p?`<a class="row-title" href="${a(p)}" target="_blank" rel="noopener">${a(n.title)}</a>`:`<span class="row-title">${a(n.title)}</span>`,b=typeof n.fit_score==="number"?n.fit_score.toFixed(1):"&ndash;",d=(n.preferences?.checks??[]).length?G(n):null,_=d?` <span class="row-pref row-pref--${d}">prefs: ${F[d].toLowerCase()}</span>`:"",T=at.map((h)=>`<option value="${h}" ${n.tracking.status===h?"selected":""}>${L[h]}</option>`).join("");return`
        <tr>
          <td>
            ${S}
            <div class="row-sub">${a(n.company)} / ${a(n.location||"Location not listed")} / ${a(V(n.posted_at))}${_}</div>
          </td>
          <td class="num-cell">${b}</td>
          <td>
            <select class="status-select" data-action="tracked-status" data-id="${o}" aria-label="Status for ${a(n.title)}">${T}</select>
          </td>
          <td>
            <textarea class="table-note" data-action="note" data-id="${o}" aria-label="Note for ${a(n.title)}" placeholder="Notes...">${a(n.tracking.note)}</textarea>
          </td>
          <td class="updated-cell">${a(it(n.tracking.updated_at))}</td>
        </tr>`}).join(""),l=s.length?`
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
    ${W("Your board.","Statuses and notes live locally in data/tracking.json, separate from the weekly refresh.")}
    <section class="board-view" aria-label="Tracked roles">
      <div class="board-toolbar">
        <div class="filter-row" role="group" aria-label="Filter tracked roles">${r}</div>
      </div>
      ${l}
    </section>`}function $t(){let t=M();return`
    <footer class="page-foot">
      <span>${a(t.scope)} AI roles.</span>
      <span>${a(t.footer_note)}</span>
    </footer>`}function f(t=!0){let e=window.scrollY;if(document.title=M().title,m.innerHTML=`
    <div class="app-shell">
      ${dt()}
      <main class="main">
        <div class="main-inner">
          ${y==="shortlist"?mt():ht()}
          ${$t()}
        </div>
      </main>
    </div>`,t)requestAnimationFrame(()=>window.scrollTo(0,e))}function A(t,e=!1){if(P.textContent=t,P.className=`toast is-visible${e?" is-error":""}`,N)window.clearTimeout(N);N=window.setTimeout(()=>{P.className="toast"},1800)}function x(t){return c.roles.find((e)=>e.id===t)}async function J(t,e){let s=await fetch(`/api/jobs/${encodeURIComponent(t)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)});if(!s.ok)throw Error(`Request failed with ${s.status}`);return(await s.json()).tracking}function j(t){let e=document.querySelector(`[data-save-for="${CSS.escape(t)}"]`);if(!e)return;let s=g.get(t);e.textContent=Y(t),e.className=s?`save-state is-${s}`:"save-state"}async function K(t){let e=x(t);if(!e)return;let s=e.tracking.note;g.set(t,"saving"),j(t);try{let r=await J(t,{note:s});if(e.tracking.updated_at=r.updated_at,e.tracking.note===s)g.set(t,"saved");A("Note saved")}catch{g.set(t,"error"),A("Could not save note",!0)}j(t)}function vt(t){let e=k.get(t);if(e)window.clearTimeout(e);g.set(t,"saving"),j(t),k.set(t,window.setTimeout(()=>{k.delete(t),K(t)},550))}function kt(t){let e=k.get(t);if(!e)return;window.clearTimeout(e),k.delete(t),K(t)}async function Q(t,e){let s=x(t);if(!s)return;let r=s.tracking.status,i=r===e&&e!=="new"?"new":e;if(i===r)return;s.tracking.status=i,f();try{let l=await J(t,{status:i});s.tracking.status=i,s.tracking.updated_at=l.updated_at,g.set(t,"saved"),A(`Marked ${L[i]}`),f()}catch{s.tracking.status=r,f(),A("Could not save status",!0)}}m.addEventListener("click",(t)=>{let e=t.target?.closest("[data-action]");if(!e||e.dataset.action==="note"||e.dataset.action==="tracked-status")return;let s=e.dataset.action;if(s==="view"){let r=e.dataset.view;if(!r||r===y)return;y=r,window.scrollTo(0,0),f(!1)}else if(s==="theme")z(E==="dark"?"light":"dark",!0),f();else if(s==="status"){let r=e.dataset.id,i=e.dataset.status;if(r&&i)Q(r,i)}else if(s==="tracked-filter"){let r=e.dataset.filter;if(!r)return;v=r,f()}});m.addEventListener("change",(t)=>{let e=t.target?.closest('select[data-action="tracked-status"]');if(!e)return;let s=e.dataset.id,r=e.value;if(s)Q(s,r)});m.addEventListener("input",(t)=>{let e=t.target?.closest('textarea[data-action="note"]');if(!e)return;let s=e.dataset.id,r=s?x(s):void 0;if(!s||!r)return;r.tracking.note=e.value,vt(s)});m.addEventListener("focusout",(t)=>{let s=t.target?.closest('textarea[data-action="note"]')?.dataset.id;if(s)kt(s)});async function yt(){try{let t=await fetch("/api/state",{headers:{Accept:"application/json"}});if(!t.ok)throw Error(`Request failed with ${t.status}`);let e=await t.json();c={meta:e.meta??{},site:e.site??{},roles:Array.isArray(e.roles)?e.roles:[]},f(!1)}catch{m.innerHTML=`
      <main class="page">
        <div class="error-box">Could not load the shortlist. Start the local server and reload this page.</div>
      </main>`}}window.matchMedia("(prefers-color-scheme: light)").addEventListener("change",(t)=>{let e=null;try{e=localStorage.getItem(B)}catch{e=null}if(e==="light"||e==="dark")return;z(t.matches?"light":"dark",!1),f()});yt();
