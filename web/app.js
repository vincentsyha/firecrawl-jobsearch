var Q={title:"The Shortlist",tagline:"Top matches for you",scope:"Selected locations",footer_note:"Data lives in data/jobs.json and data/tracking.json."},D=document.querySelector("#app"),I=document.querySelector("#toast");if(!D||!I)throw Error("Missing app root");var h=D,A=I,l={meta:{},roles:[]},y="shortlist",v="all",N,U="shortlist-theme",b=document.documentElement.dataset.theme==="light"?"light":"dark",k=new Map,g=new Map,T={new:"New",interested:"Interested",applied:"Applied",not_a_fit:"Not a fit"},X=["interested","applied","not_a_fit"],Z=["new","interested","applied","not_a_fit"],tt=["all","interested","applied","not_a_fit"],et={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function s(t){return String(t??"").replace(/[&<>"']/g,(e)=>et[e]??e)}function w(t){if(!t)return"";try{let e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"?e.toString():""}catch{return""}}function L(t){if(!t)return null;let e=new Date(t);return Number.isNaN(e.getTime())?null:e}function H(t){let e=L(t);return e?e.toLocaleDateString("en-US",{month:"short",day:"numeric"}):""}function at(t){let e=L(t);if(!e)return"Not yet";return e.toLocaleDateString("en-US",{month:"short",day:"numeric"})}function P(t){let e=L(t);if(!e)return"Date not listed";let a=Math.max(0,Math.floor((Date.now()-e.getTime())/86400000));if(a===0)return"Posted today";if(a===1)return"Posted yesterday";if(a<30)return`Posted ${a}d ago`;return`Posted ${H(t)}`}function st(){if(l.meta.week_label)return l.meta.week_label;return`Week of ${(L(l.meta.generated_at)??new Date).toLocaleDateString("en-US",{month:"short",day:"numeric"})}`}function F(t,e){if(b=t,document.documentElement.dataset.theme=t,!e)return;try{localStorage.setItem(U,t)}catch{}}function j(){return{...Q,...l.site??{}}}function nt(){return{new:l.roles.filter((t)=>t.tracking.status==="new").length,interested:l.roles.filter((t)=>t.tracking.status==="interested").length,applied:l.roles.filter((t)=>t.tracking.status==="applied").length,active:l.roles.filter((t)=>t.tracking.status!=="not_a_fit").length}}function it(){return l.roles.filter((t)=>t.tracking.status!=="new"||t.tracking.note.trim()!=="").length}function rt(){let t=j(),e=nt(),a=H(l.meta.generated_at),i=(r,c,n)=>`<button type="button" class="rail-link ${y===r?"is-active":""}" data-action="view" data-view="${r}" aria-pressed="${y===r}"><span>${c}</span><span class="rail-count">${n}</span></button>`;return`
    <aside class="rail">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">TS</span>
        <div>
          <div class="brand-name">${s(t.title)}</div>
          <p class="brand-note">${s(t.tagline)}</p>
        </div>
      </div>
      <div class="issue">
        <p class="issue-week">${s(st())}</p>
        <p class="issue-updated">${a?`Updated ${s(a)}`:"Weekly issue"}</p>
      </div>
      <nav class="rail-nav" aria-label="Views">
        ${i("shortlist","Shortlist",e.active)}
        ${i("tracked","Tracked",it())}
      </nav>
      <dl class="rail-stats">
        <div><dt>Active</dt><dd>${e.active}</dd></div>
        <div><dt>New</dt><dd>${e.new}</dd></div>
        <div><dt>Interested</dt><dd>${e.interested}</dd></div>
        <div><dt>Applied</dt><dd>${e.applied}</dd></div>
      </dl>
      <div class="rail-bottom">
        <button type="button" class="theme-toggle" data-action="theme" aria-label="Switch to ${b==="dark"?"light":"dark"} mode">
          <span class="theme-swatch" aria-hidden="true"></span>
          <span>${b==="dark"?"Dark mode":"Light mode"}</span>
        </button>
        <p class="rail-foot">Runs every Monday. Your tracking stays on this machine.</p>
      </div>
    </aside>`}function q(t,e){return`
    <header class="page-head">
      <h1>${t}</h1>
      <p class="page-deck">${e}</p>
    </header>`}function B(t){let e=g.get(t);if(e==="saving")return"Saving...";if(e==="saved")return"Saved";if(e==="error")return"Save failed";return""}function ot(t){let e=g.get(t);return`<span class="${e?`save-state is-${e}`:"save-state"}" data-save-for="${s(t)}">${B(t)}</span>`}function lt(t){let e=w(t.profile_url),a=w(t.source_url),i=[e?`<a class="inline-link" href="${s(e)}" target="_blank" rel="noopener">View profile</a>`:"",a?`<a class="inline-link" href="${s(a)}" target="_blank" rel="noopener">Source</a>`:""].filter(Boolean).join("");return`
    <article class="contact">
      <div class="contact-head">
        <span class="contact-name">${s(t.name||"Contact")}</span>
        ${t.role?`<span class="contact-role">${s(t.role)}</span>`:""}
      </div>
      ${t.reason?`<p class="contact-reason">${s(t.reason)}</p>`:""}
      ${t.opener?`<p class="contact-opener"><span class="opener-label">Suggested opener</span>${s(t.opener)}</p>`:""}
      ${i?`<div class="contact-links">${i}</div>`:""}
    </article>`}function ct(t,e){let a=s(t.id),i=w(t.url),r=w(t.apply_url)||i,c=t.status==="open",n=typeof t.fit_score==="number"?t.fit_score.toFixed(1):"&ndash;",o=e===0&&(t.fit_score??0)>=8.5,d=t.match_reasons??[],_=t.gaps??[],u=t.company_info??{},S=t.contacts??[],m=t.tracking.status,O=i?`<a href="${s(i)}" target="_blank" rel="noopener">${s(t.title)}</a>`:s(t.title),J=t.location||"Location not listed",K=X.map((p)=>`<button type="button" class="status-btn ${m===p?"is-active":""}" data-action="status" data-id="${a}" data-status="${p}" aria-pressed="${m===p}">${T[p]}</button>`).join(""),M=[u.stage?`<div><dt>Stage</dt><dd>${s(u.stage)}</dd></div>`:"",u.size?`<div><dt>Size</dt><dd>${s(u.size)}</dd></div>`:""].filter(Boolean).join(""),x=(u.notes??[]).map((p)=>`<li>${s(p)}</li>`).join(""),G=S.length?`<div class="contact-list">${S.map(lt).join("")}</div>`:'<p class="muted-note">No verified contact found yet. Check the posting or company team page.</p>';return`
    <article class="role ${o?"role--lead":""}" data-role-id="${a}">
      <aside class="role-score" aria-label="Fit score ${s(n)}">
        <span class="score-number">${n}</span>
        <span class="score-caption">fit score</span>
        ${o?'<span class="top-fit">Top fit</span>':""}
      </aside>
      <div class="role-main">
        <div class="role-meta">
          <span class="company-line">
            <span class="company-mark">${s((t.company||"?").slice(0,1).toUpperCase())}</span>
            <span class="company-name">${s(t.company)}</span>
          </span>
          <span class="meta-sep" aria-hidden="true">/</span>
          <span>${s(J)}</span>
          ${t.remote?'<span class="tag tag--remote">Remote</span>':""}
          <span class="tag ${c?"tag--open":"tag--unverified"}">${c?"Open on employer board":"Unverified posting"}</span>
        </div>

        <div class="role-head">
          <div>
            <h2>${O}</h2>
            <p class="role-deck">${s(t.fit_summary||t.role_summary||"")}</p>
          </div>
          <div class="role-facts">
            <span>${s(P(t.posted_at))}</span>
            <span>${s(t.salary||"Salary not listed")}</span>
            ${t.employment_type?`<span>${s(t.employment_type)}</span>`:""}
          </div>
        </div>

        <div class="role-details">
          <section>
            <h3 class="section-label">Why it fits</h3>
            ${d.length?`<ul class="reasons">${d.map((p)=>`<li>${s(p)}</li>`).join("")}</ul>`:'<p class="muted-note">Fit notes will land with the next refresh.</p>'}
          </section>
          <section class="role-watch">
            <h3 class="section-label">Watch for</h3>
            ${_.length?`<ul class="gaps">${_.map((p)=>`<li>${s(p)}</li>`).join("")}</ul>`:'<p class="muted-note">No major gaps flagged.</p>'}
          </section>
        </div>

        <div class="role-lower">
          <section>
            <h3 class="section-label">Company</h3>
            <p class="company-description">${s(u.description||t.company_domain||"Company notes will be added after review.")}</p>
            ${M?`<dl class="company-facts">${M}</dl>`:""}
            ${u.why_now?`<p class="why-now">${s(u.why_now)}</p>`:""}
            ${x?`<ul class="company-notes">${x}</ul>`:""}
          </section>
          <section>
            <h3 class="section-label">People to contact</h3>
            ${G}
          </section>
        </div>

        <footer class="role-actions">
          <div class="status-group" role="group" aria-label="Status for ${s(t.title)}">
            ${K}
          </div>
          ${r?`<a class="posting-link" href="${s(r)}" target="_blank" rel="noopener">View posting</a>`:""}
        </footer>

        <div class="note-row">
          <label class="note-label" for="note-${a}">
            <span>Private note</span>
            ${ot(t.id)}
          </label>
          <textarea class="role-note" id="note-${a}" data-action="note" data-id="${a}" placeholder="What stood out, who you messaged, next step...">${s(t.tracking.note)}</textarea>
        </div>
      </div>
    </article>`}function V(t,e){return`
    <div class="empty-state">
      <h3>${s(t)}</h3>
      <p>${s(e)}</p>
    </div>`}function dt(){let t=[...l.roles].sort((o,d)=>(d.fit_score??0)-(o.fit_score??0)||(d.posted_at??"").localeCompare(o.posted_at??"")),e=t.filter((o)=>o.tracking.status!=="not_a_fit"),a=t.length-e.length,i=l.meta.summary||"A short weekly read on the AI and ML roles most worth your attention.",r=e.length?`${e.length} role${e.length===1?"":"s"} made the cut.`:"The shortlist is empty.",c=a>0?`<span>Sorted by fit score.</span><span>${a} dismissed, kept in Tracked.</span>`:"<span>Sorted by fit score, highest first.</span><span>Status and notes save as you go.</span>",n=e.length?e.map((o,d)=>ct(o,d)).join(""):V("No roles this week","The weekly refresh writes data/jobs.json. Run it once and the shortlist will appear here.");return`
    ${q(r,s(i))}
    <section class="shortlist" aria-label="Weekly shortlist">
      <div class="list-line">${c}</div>
      ${n}
    </section>`}function ut(){let t=l.roles.filter((n)=>n.tracking.status!=="new"||n.tracking.note.trim()!==""),e={all:t.length,interested:t.filter((n)=>n.tracking.status==="interested").length,applied:t.filter((n)=>n.tracking.status==="applied").length,not_a_fit:t.filter((n)=>n.tracking.status==="not_a_fit").length},a=(v==="all"?t:t.filter((n)=>n.tracking.status===v)).sort((n,o)=>(o.tracking.updated_at??"").localeCompare(n.tracking.updated_at??"")||(o.fit_score??0)-(n.fit_score??0)),i=tt.map((n)=>{let o=n==="all"?"All":T[n];return`<button type="button" class="filter-btn ${v===n?"is-active":""}" data-action="tracked-filter" data-filter="${n}" aria-pressed="${v===n}">${o} ${e[n]}</button>`}).join(""),r=a.map((n)=>{let o=s(n.id),d=w(n.url),_=d?`<a class="row-title" href="${s(d)}" target="_blank" rel="noopener">${s(n.title)}</a>`:`<span class="row-title">${s(n.title)}</span>`,u=typeof n.fit_score==="number"?n.fit_score.toFixed(1):"&ndash;",S=Z.map((m)=>`<option value="${m}" ${n.tracking.status===m?"selected":""}>${T[m]}</option>`).join("");return`
        <tr>
          <td>
            ${_}
            <div class="row-sub">${s(n.company)} / ${s(n.location||"Location not listed")} / ${s(P(n.posted_at))}</div>
          </td>
          <td class="num-cell">${u}</td>
          <td>
            <select class="status-select" data-action="tracked-status" data-id="${o}" aria-label="Status for ${s(n.title)}">${S}</select>
          </td>
          <td>
            <textarea class="table-note" data-action="note" data-id="${o}" aria-label="Note for ${s(n.title)}" placeholder="Notes...">${s(n.tracking.note)}</textarea>
          </td>
          <td class="updated-cell">${s(at(n.tracking.updated_at))}</td>
        </tr>`}).join(""),c=a.length?`
      <div class="ledger-wrap">
        <table class="ledger">
          <thead>
            <tr>
              <th>Role</th>
              <th>Fit</th>
              <th>Status</th>
              <th>Note</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>${r}</tbody>
        </table>
      </div>`:V(t.length?"Nothing with this status":"Nothing tracked yet",t.length?"Try another status filter to see the rest of your board.":"Mark a role Interested, Applied, or Not a fit from the shortlist and it will show up here.");return`
    ${q("Your board.","Statuses and notes live locally in data/tracking.json, separate from the weekly refresh.")}
    <section class="board-view" aria-label="Tracked roles">
      <div class="board-toolbar">
        <div class="filter-row" role="group" aria-label="Filter tracked roles">${i}</div>
      </div>
      ${c}
    </section>`}function pt(){let t=j();return`
    <footer class="page-foot">
      <span>${s(t.scope)} AI roles.</span>
      <span>${s(t.footer_note)}</span>
    </footer>`}function f(t=!0){let e=window.scrollY;if(document.title=j().title,h.innerHTML=`
    <div class="app-shell">
      ${rt()}
      <main class="main">
        <div class="main-inner">
          ${y==="shortlist"?dt():ut()}
          ${pt()}
        </div>
      </main>
    </div>`,t)requestAnimationFrame(()=>window.scrollTo(0,e))}function E(t,e=!1){if(A.textContent=t,A.className=`toast is-visible${e?" is-error":""}`,N)window.clearTimeout(N);N=window.setTimeout(()=>{A.className="toast"},1800)}function R(t){return l.roles.find((e)=>e.id===t)}async function W(t,e){let a=await fetch(`/api/jobs/${encodeURIComponent(t)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)});if(!a.ok)throw Error(`Request failed with ${a.status}`);return(await a.json()).tracking}function C(t){let e=document.querySelector(`[data-save-for="${CSS.escape(t)}"]`);if(!e)return;let a=g.get(t);e.textContent=B(t),e.className=a?`save-state is-${a}`:"save-state"}async function Y(t){let e=R(t);if(!e)return;let a=e.tracking.note;g.set(t,"saving"),C(t);try{let i=await W(t,{note:a});if(e.tracking.updated_at=i.updated_at,e.tracking.note===a)g.set(t,"saved");E("Note saved")}catch{g.set(t,"error"),E("Could not save note",!0)}C(t)}function gt(t){let e=k.get(t);if(e)window.clearTimeout(e);g.set(t,"saving"),C(t),k.set(t,window.setTimeout(()=>{k.delete(t),Y(t)},550))}function ft(t){let e=k.get(t);if(!e)return;window.clearTimeout(e),k.delete(t),Y(t)}async function z(t,e){let a=R(t);if(!a)return;let i=a.tracking.status,r=i===e&&e!=="new"?"new":e;if(r===i)return;a.tracking.status=r,f();try{let c=await W(t,{status:r});a.tracking.status=r,a.tracking.updated_at=c.updated_at,g.set(t,"saved"),E(`Marked ${T[r]}`),f()}catch{a.tracking.status=i,f(),E("Could not save status",!0)}}h.addEventListener("click",(t)=>{let e=t.target?.closest("[data-action]");if(!e||e.dataset.action==="note"||e.dataset.action==="tracked-status")return;let a=e.dataset.action;if(a==="view"){let i=e.dataset.view;if(!i||i===y)return;y=i,window.scrollTo(0,0),f(!1)}else if(a==="theme")F(b==="dark"?"light":"dark",!0),f();else if(a==="status"){let i=e.dataset.id,r=e.dataset.status;if(i&&r)z(i,r)}else if(a==="tracked-filter"){let i=e.dataset.filter;if(!i)return;v=i,f()}});h.addEventListener("change",(t)=>{let e=t.target?.closest('select[data-action="tracked-status"]');if(!e)return;let a=e.dataset.id,i=e.value;if(a)z(a,i)});h.addEventListener("input",(t)=>{let e=t.target?.closest('textarea[data-action="note"]');if(!e)return;let a=e.dataset.id,i=a?R(a):void 0;if(!a||!i)return;i.tracking.note=e.value,gt(a)});h.addEventListener("focusout",(t)=>{let a=t.target?.closest('textarea[data-action="note"]')?.dataset.id;if(a)ft(a)});async function mt(){try{let t=await fetch("/api/state",{headers:{Accept:"application/json"}});if(!t.ok)throw Error(`Request failed with ${t.status}`);let e=await t.json();l={meta:e.meta??{},site:e.site??{},roles:Array.isArray(e.roles)?e.roles:[]},f(!1)}catch{h.innerHTML=`
      <main class="page">
        <div class="error-box">Could not load the shortlist. Start the local server and reload this page.</div>
      </main>`}}window.matchMedia("(prefers-color-scheme: light)").addEventListener("change",(t)=>{let e=null;try{e=localStorage.getItem(U)}catch{e=null}if(e==="light"||e==="dark")return;F(t.matches?"light":"dark",!1),f()});mt();
