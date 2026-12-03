/* ==========================================================================
   Rin-Rokkhok — Round-1 static prototype
   Reads window.RR (synthetic dataset). No network calls, no backend.
   Every screen is labelled as a prototype; scores are decision-support only.
   ========================================================================== */
(() => {
  "use strict";

  const DB = window.RR;
  const M = DB.meta;

  /* ------------------------------------------------------------- helpers */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nf = new Intl.NumberFormat("en-US");
  const num = n => nf.format(Math.round(n ?? 0));
  const money = n => "৳" + num(n);
  /* Bangladeshi short scale: crore / lakh / thousand */
  const short = n => {
    const v = Math.abs(n);
    if (v >= 1e7) return (n / 1e7).toFixed(v >= 1e8 ? 0 : 1).replace(/\.0$/, "") + "Cr";
    if (v >= 1e5) return (n / 1e5).toFixed(v >= 1e6 ? 0 : 1).replace(/\.0$/, "") + "L";
    if (v >= 1e3) return Math.round(n / 1e3) + "k";
    return String(Math.round(n));
  };
  const moneyShort = n => "৳" + short(n);
  const pct = (n, d = 0) => (n * 100).toFixed(d) + "%";

  const TIER = {
    confirmed: { label: "Confirmed", cls: "confirmed" },
    high: { label: "High", cls: "high" },
    watch: { label: "Watch", cls: "watch" },
    low: { label: "Low", cls: "low" },
  };
  const SEV = { critical: "Critical", high: "High", medium: "Medium", low: "Low" };
  const TYPE_LABEL = {
    lending_app: "Lending app", community_fund: "Community fund", mfs: "MFS",
    nbfi: "NBFI", retail: "Retail", ecommerce: "E-commerce", food: "Food",
    services: "Services", ride: "Ride-hailing", utility: "Utility",
    telecom: "Telecom", isp: "ISP", payroll: "Payroll",
    payment_aggregator: "Payment aggregator",
  };

  const ENT = DB.entities;
  const byId = Object.fromEntries(ENT.map(e => [e.id, e]));
  const ranked = [...ENT].sort((a, b) => b.risk_score - a.risk_score);
  const flagged = ranked.filter(e => e.risk_tier !== "low");

  /* --------------------------------------------------------------- icons */
  const svg = (d, sz = 15) =>
    `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = {
    grid: svg(`<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`),
    list: svg(`<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>`),
    bell: svg(`<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>`),
    shield: svg(`<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`),
    cpu: svg(`<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/>`),
    search: svg(`<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>`, 13),
    download: svg(`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>`, 13),
    arrow: svg(`<path d="M5 12h14M13 6l6 6-6 6"/>`, 13),
    back: svg(`<path d="M19 12H5M11 18l-6-6 6-6"/>`, 13),
    alert: svg(`<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>`, 13),
    check: svg(`<path d="M20 6 9 17l-5-5"/>`, 13),
    x: svg(`<path d="M18 6 6 18M6 6l12 12"/>`, 15),
    json: svg(`<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/><path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>`, 13),
    link: svg(`<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>`, 13),
  };

  /* ---------------------------------------------------------------- logo */
  const logoSvg = (sz = 30) => `
    <svg class="mk" width="${sz}" height="${sz}" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <rect width="100" height="100" rx="22" fill="#0B1220"/>
      <path d="M50 15 L78 24 V49 C78 65 66 77 50 84 C34 77 22 65 22 49 V24 Z"
            fill="#2DD4BF" fill-opacity=".09" stroke="#2DD4BF" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M12 49 H22" stroke="#2DD4BF" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M78 49 H84" stroke="#F87171" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="89" cy="49" r="4" fill="#F87171"/>
      <path d="M36 62 V54 M46 68 V46 M56 60 V50" stroke="#2DD4BF" stroke-width="3.2" stroke-linecap="round" stroke-opacity=".6"/>
    </svg>`;

  /* --------------------------------------------------------------- state */
  const state = {
    page: "overview",
    id: null,
    q: "", tier: "all", ch: "all", sort: "risk", epage: 1,
    aq: "", asev: "all", apage: 1,
    wq: "", wfilter: "all",
    drawer: null,
  };
  let searchTimer = null;
  const onSearch = (fn, delay = 130) => { clearTimeout(searchTimer); searchTimer = setTimeout(fn, delay); };

  /* ---------------------------------------------------------------- shell */
  function nav() {
    const tiers = M.tier_counts;
    const item = (key, icon, label, count, cls = "") => `
      <button data-nav="${key}" class="${state.page === key || (key === "entities" && state.page === "entity") ? "on" : ""}">
        <span class="ic">${icon}</span><span>${label}</span>
        ${count != null ? `<span class="cnt ${cls}">${count}</span>` : ""}
      </button>`;
    return `
    <aside class="side">
      <div class="brand">
        ${logoSvg(32)}
        <div>
          <div class="wm">Rin-Rokkhok</div>
          <div class="bn">ঋণ-রক্ষক</div>
          <div class="kick">LOAN INTELLIGENCE</div>
        </div>
      </div>
      <nav class="nav">
        <div class="nav-h">Console</div>
        ${item("overview", I.grid, "Overview")}
        ${item("entities", I.list, "Entity triage", tiers.confirmed + tiers.high + tiers.watch)}
        ${item("alerts", I.bell, "Alert feed", DB.alerts.length)}
        <div class="nav-h" style="margin-top:14px">Reference</div>
        ${item("watchlist", I.shield, "BFIU watchlist", M.watchlist_hits)}
        ${item("method", I.cpu, "Planned method")}
      </nav>
      <div class="side-foot">
        <div class="notice">
          <b>SYNTHETIC PROTOTYPE</b>
          <p>Transactions are generated for demonstration. The BFIU public list is used as labelled reference data only.</p>
        </div>
        <div class="ver">Round 1 · build ${esc(M.generated_at)}</div>
      </div>
    </aside>`;
  }

  const CRUMB = {
    overview: "Overview", entities: "Entity triage", entity: "Entity",
    alerts: "Alert feed", watchlist: "BFIU watchlist", method: "Planned method",
  };

  function topbar() {
    const c = state.page === "entity"
      ? `Entity triage / <b>${esc(byId[state.id]?.name || "")}</b>`
      : `<b>${CRUMB[state.page]}</b>`;
    return `
    <header class="top">
      <div class="crumb">Rin-Rokkhok / ${c}</div>
      <div class="sp"></div>
      <span class="status"><span class="dot"></span>Static prototype · sample data</span>
      <span class="status">Window ${esc(M.window_start)} → ${esc(M.window_end)}</span>
      <button class="btn" data-act="export-csv">${I.download} Export triage CSV</button>
    </header>`;
  }

  /* ------------------------------------------------------------- overview */
  function pageOverview() {
    const k = M.kpis;
    const top7 = flagged.slice(0, 7);
    /* one alert per entity, strongest first — otherwise the feed opens with
       the same watchlist alert repeated once for every hit */
    const totalFlags = k.confirmed + k.high + k.watch;
    const share = k.volume_reviewed / k.volume_total;

    return `
    <div class="hd">
      <div>
        <div class="eyebrow">Round-1 prototype · synthetic dataset</div>
        <h1 class="page">Compliance overview</h1>
        <div class="sub">Predatory-lending signals across ${num(M.data_counts.transactions)} synthetic transactions from ${num(M.data_counts.entities)} merchant entities on bank, MFS and PSP rails — screened against the BFIU unauthorised-lending list.</div>
      </div>
      <div class="sp"></div>
      <button class="btn pri" data-nav="entities">Open triage queue ${I.arrow}</button>
    </div>

    <div class="kpis">
      <div class="kpi">
        <div class="lbl">Entities screened</div>
        <div class="val">${num(k.entities_scanned)}</div>
        <div class="foot">${pct(1)} of merchant base in window</div>
      </div>
      <div class="kpi">
        <div class="lbl">Entities flagged</div>
        <div class="val">${num(totalFlags)}<small>of ${num(k.entities_scanned)}</small></div>
        <div class="foot"><span class="a">${num(k.confirmed)} confirmed</span> · ${num(k.high)} high · ${num(k.watch)} watch</div>
      </div>
      <div class="kpi">
        <div class="lbl">Exposure under review</div>
        <div class="val">${moneyShort(k.volume_reviewed)}</div>
        <div class="foot">${pct(share, 1)} of ${moneyShort(k.volume_total)} settled in window</div>
      </div>
      <div class="kpi">
        <div class="lbl">BFIU watchlist hits</div>
        <div class="val">${num(k.watchlist_hits)}</div>
        <div class="foot">exact name match on ${esc(M.watchlist_source.published)} list</div>
      </div>
    </div>

    <div class="grid g21" style="margin-bottom:14px">
      <div class="card">
        <div class="card-h">
          <h3>Highest-risk entities</h3>
          <span class="hint">ranked by composite score</span>
          <div class="sp"></div>
          <button class="btn quiet sm" data-nav="entities">View all ${I.arrow}</button>
        </div>
        <div class="tbl-wrap">
          <table class="t">
            <thead><tr>
              <th>Entity</th><th>Channel</th><th>Tier</th><th>Score</th><th>Watchlist</th>
            </tr></thead>
            <tbody>
              ${top7.map(e => `
                <tr data-open="${e.id}">
                  <td>${entCell(e)}</td>
                  <td><span class="chip">${esc(e.channel)}</span></td>
                  <td><span class="tier ${TIER[e.risk_tier].cls}">${TIER[e.risk_tier].label}</span></td>
                  <td>${scoreBar(e.risk_score)}</td>
                  <td>${e.watchlist_exact ? `<span class="chip red">exact</span>`
                       : e.watchlist_sim >= 0.8 ? `<span class="chip">~${pct(e.watchlist_sim)}</span>`
                       : `<span style="color:var(--ink-4);font-size:11px">—</span>`}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-h"><h3>Tier distribution</h3><span class="hint">${num(M.data_counts.entities)} entities</span></div>
        <div class="card-b">
          ${tierDonut()}
          <div style="height:12px"></div>
          ${tierRails()}
          <div style="height:12px"></div>
          <div class="kv"><span class="k">Window</span><span class="v mono">${esc(M.window_start)} → ${esc(M.window_end)}</span></div>
          <div class="kv"><span class="k">Transactions</span><span class="v mono">${num(M.data_counts.transactions)}</span></div>
          <div class="kv"><span class="k">Rules fired</span><span class="v mono">${num(DB.alerts.length)}</span></div>
          
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:14px">
      <div class="card-h">
        <h3>Settlement activity</h3>
        <span class="hint">flagged entities · weekly, full screening window</span>
        <div class="sp"></div>
        <span class="lg"><i style="background:var(--mint)"></i>disbursement</span><span class="lg"><i style="background:#60A5FA"></i>repayment</span>
      </div>
      <div class="card-b" style="padding:14px 16px 10px">${activityChart()}</div>
    </div>

    <div class="grid g21">
      <div class="card">
        <div class="card-h"><h3>Signals that fired</h3><span class="hint">grouped by rule</span><div class="sp"></div>
          <button class="btn quiet sm" data-nav="alerts">Alert feed ${I.arrow}</button></div>
        <div class="tbl-wrap">
          <table class="t">
            <thead><tr><th>Rule</th><th>Severity</th><th style="text-align:right">Entities</th><th style="text-align:right">Fired</th></tr></thead>
            <tbody>
              ${ruleSummary().map(r => `
                <tr style="cursor:default">
                  <td><div style="font-weight:650">${esc(r.title)}</div>
                      <div style="font-size:10.5px;color:var(--ink-3);margin-top:1px" class="mono">${esc(r.badge)}</div></td>
                  <td><span class="sev ${r.severity}">${SEV[r.severity]}</span></td>
                  <td class="num" style="text-align:right">${r.entities}</td>
                  <td class="num" style="text-align:right">${r.fired}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-h"><h3>How to read this</h3></div>
        <div class="card-b" style="display:flex;flex-direction:column;gap:11px">
          <div class="infobox"><b>Prototype notice.</b> Every number on this screen is computed from a synthetic transaction set built for demonstration. The UI is the Round-1 deliverable; the scoring service is scheduled for the build phase (11–20 Dec).</div>
          <div class="notebox"><b>Decision support, not a finding.</b> Risk scores order a human analyst's queue. They are not evidence of an offence and must not be used as the sole basis for account action.</div>
          <div class="kv"><span class="k">Watchlist snapshot</span><span class="v mono">${esc(M.watchlist_source.published)}</span></div>
          <div class="kv"><span class="k">Names on list</span><span class="v mono">${M.watchlist_source.apps.length} unique</span></div>
        </div>
      </div>
    </div>

    ${footerNote()}`;
  }

  const entCell = e => `
    <div class="ent">
      <div class="logo" style="background:${logoBg(e)};color:${logoFg(e)};font-size:12.5px;line-height:1">${initials(e.name)}</div>
      <div style="min-width:0">
        <div class="nm">${esc(e.name)}</div>
        <div class="ty">${TYPE_LABEL[e.type] || e.type} · ${esc(e.id)}</div>
      </div>
    </div>`;

  const initials = n => n.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase().slice(0, 2);
  const logoBg = e => e.risk_tier === "confirmed" ? "rgba(244,63,94,.13)" : e.risk_tier === "high" ? "rgba(248,113,113,.10)" : e.risk_tier === "watch" ? "rgba(251,191,36,.10)" : "var(--surface-3)";
  const logoFg = e => e.risk_tier === "confirmed" ? "#FDA4AF" : e.risk_tier === "high" ? "#FCA5A5" : e.risk_tier === "watch" ? "#FCD34D" : "var(--ink-2)";

  const scoreBar = s => {
    const c = s >= .9 ? "var(--rose)" : s >= .75 ? "#FB923C" : s >= .55 ? "var(--amber)" : "var(--green)";
    return `<div class="scorebar"><div class="bar"><i style="width:${(s * 100).toFixed(0)}%;background:${c}"></i></div><span class="v">${s.toFixed(2)}</span></div>`;
  };

  function tierDonut() {
    const t = M.tier_counts, total = M.data_counts.entities;
    const segs = [
      { k: "confirmed", v: t.confirmed, c: "#F43F5E" },
      { k: "high", v: t.high, c: "#F87171" },
      { k: "watch", v: t.watch, c: "#FBBF24" },
      { k: "low", v: t.low, c: "#34D399" },
    ];
    const R = 42, C = 2 * Math.PI * R;
    let off = 0;
    const arcs = segs.map(s => {
      const len = (s.v / total) * C;
      const el = `<circle cx="52" cy="52" r="${R}" fill="none" stroke="${s.c}" stroke-width="11"
        stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}"
        stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 52 52)" stroke-opacity="${s.k === "low" ? ".35" : "1"}"/>`;
      off += len; return el;
    }).join("");
    return `
    <div class="gauge-wrap">
      <div class="gauge" style="width:104px;height:104px">
        <svg width="104" height="104" viewBox="0 0 104 104">${arcs}</svg>
        <div class="cap"><b>${t.confirmed + t.high + t.watch}</b><span>flagged</span></div>
      </div>
      <div class="legend">
        ${segs.map(s => `<div class="k"><span><span class="tier ${s.k}">${TIER[s.k].label}</span></span><b>${s.v}</b></div>`).join("")}
      </div>
    </div>`;
  }

  /* share-of-total rails beneath the donut: where the flagged base sits */
  function tierRails() {
    const t = M.tier_counts, total = M.data_counts.entities;
    const ch = flagged.reduce((m, e) => (m[e.channel] = (m[e.channel] || 0) + 1, m), {});
    const order = ["bkash", "nagad", "upay"];
    const max = Math.max(...order.map(c => ch[c] || 0), 1);
    return `
      <div class="label-row">Distribution by channel</div>
      ${order.map(c => `
        <div class="rail">
          <span class="rk">${c}</span>
          <span class="rb"><i style="width:${((ch[c] || 0) / max * 100).toFixed(0)}%"></i></span>
          <span class="rv">${ch[c] || 0}</span>
        </div>`).join("")}`;
  }

  /* weekly settlement volume for the flagged cohort across the full window.
     Disbursements front-load and repayments trail, which is the pattern the
     product exists to surface — so bucket by week, not by day. */
  function activityChart() {
    const start = new Date(M.window_start + "T00:00:00");
    const end = new Date(M.window_end + "T00:00:00");
    const weeks = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 7)) weeks.push(new Date(d));
    const key = d => Math.floor((new Date(d + "T00:00:00") - start) / 6048e5);
    const out = weeks.map(() => 0), inn = weeks.map(() => 0);
    flagged.forEach(e => (e.daily || []).forEach(r => {
      const i = key(r.d);
      if (i >= 0 && i < weeks.length) { out[i] += r.out; inn[i] += r.in; }
    }));
    const max = Math.max(...out, ...inn, 1);
    const W = 900, H = 120, n = weeks.length;
    const gap = W / n;
    const bw = Math.max(4, gap * 0.3);
    const bars = weeks.map((w, i) => {
      const x = i * gap + gap / 2;
      const ho = (out[i] / max) * H, hi = (inn[i] / max) * H;
      return `<rect x="${(x - bw - 1).toFixed(1)}" y="${(H - ho).toFixed(1)}" width="${bw.toFixed(1)}" height="${ho.toFixed(1)}" rx="1.5" fill="var(--mint)" opacity=".8"/>
              <rect x="${(x + 1).toFixed(1)}" y="${(H - hi).toFixed(1)}" width="${bw.toFixed(1)}" height="${hi.toFixed(1)}" rx="1.5" fill="#60A5FA" opacity=".5"/>`;
    }).join("");
    const ticks = weeks.map((w, i) => {
      if (i % 3 !== 0) return "";
      const x = i * gap + gap / 2;
      return `<text x="${x.toFixed(1)}" y="${H + 16}" text-anchor="middle" font-size="9.5" fill="var(--ink-4)" font-family="ui-monospace,monospace">${w.toISOString().slice(5, 10)}</text>`;
    }).join("");
    const peak = out.indexOf(Math.max(...out));
    return `
      <svg viewBox="0 0 ${W} ${H + 22}" width="100%" height="146" preserveAspectRatio="none" role="img" aria-label="Weekly settlement volume for flagged entities">
        <line x1="0" y1="${H}" x2="${W}" y2="${H}" stroke="var(--line)" stroke-width="1"/>
        ${bars}${ticks}
        ${peak >= 0 ? `<text x="${(peak * gap + gap / 2).toFixed(1)}" y="${Math.max(10, H - (out[peak] / max) * H - 7).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="var(--ink-3)" font-family="ui-monospace,monospace">peak</text>` : ""}
      </svg>`;
  }

  /* shared pagination control */
  function pager(cur, pages, total, attr) {
    if (pages <= 1) return "";
    const btn = (p, label, dis) =>
      `<button class="btn sm ${dis ? "quiet" : ""}" ${dis ? "disabled" : ""} ${attr}="${p}"
        style="${dis ? "opacity:.4;cursor:default" : ""}">${label}</button>`;
    return `
      <div class="pager">
        <span class="count">page ${cur} of ${pages} · ${total} rows</span>
        <div class="sp"></div>
        ${btn(1, "First", cur === 1)}
        ${btn(cur - 1, "Prev", cur === 1)}
        ${btn(cur + 1, "Next", cur === pages)}
        ${btn(pages, "Last", cur === pages)}
      </div>`;
  }

  /* collapse 100 alert rows into one row per rule — this is what an analyst
     reads first; the per-entity feed lives on its own page */
  function ruleSummary() {
    const m = {};
    DB.alerts.forEach(a => {
      const k = a.badge;
      if (!m[k]) m[k] = { badge: k, title: a.title, severity: a.severity, ents: new Set(), fired: 0 };
      m[k].ents.add(a.entity); m[k].fired++;
      const rank = { critical: 0, high: 1, medium: 2, low: 3 };
      if (rank[a.severity] < rank[m[k].severity]) m[k].severity = a.severity;
    });
    const rank = { critical: 0, high: 1, medium: 2, low: 3 };
    return Object.values(m)
      .map(r => ({ ...r, entities: r.ents.size }))
      .sort((a, b) => rank[a.severity] - rank[b.severity] || b.fired - a.fired);
  }

  const alertRow = a => {
    /* most watchlist details already name the entity — don't repeat it */
    const tail = a.detail.includes(a.name) ? "" : ` <span style="opacity:.6">· ${esc(a.name)}</span>`;
    return `
    <div class="alert ${a.severity}" data-open="${a.entity}" role="button" tabindex="0">
      <div class="ic">${I.alert}</div>
      <div style="min-width:0;flex:1">
        <div class="ti">${esc(a.title)} <span class="sev ${a.severity}" style="margin-left:5px">${esc(a.badge)}</span></div>
        <div class="dt">${esc(a.detail)}${tail}</div>
      </div>
    </div>`;
  };

  const footerNote = () => `
    <div class="footer-note">
      <b>Rin-Rokkhok</b> — Round-1 static prototype for Aethermind 2026, category 2.4 Fintech &amp; Financial Inclusion.
      <span class="sep">|</span> All ${num(M.data_counts.transactions)} transactions are <b>synthetic</b>.
      <span class="sep">|</span> BFIU public list used as labelled reference (snapshot ${esc(M.watchlist_source.published)}); re-verify against the current circular before any action.
      <span class="sep">|</span> Risk scores are decision-support signals, not legal findings.
    </div>`;

  /* --------------------------------------------------------- entities list */
  function pageEntities() {
    const q = state.q.trim().toLowerCase();
    let rows = ENT.slice();
    if (state.tier !== "all") rows = rows.filter(e => e.risk_tier === state.tier);
    if (state.ch !== "all") rows = rows.filter(e => e.channel === state.ch);
    if (q) rows = rows.filter(e =>
      e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.channel.includes(q));
    rows.sort(state.sort === "risk" ? (a, b) => b.risk_score - a.risk_score
      : state.sort === "volume" ? (a, b) => b.volume - a.volume
      : (a, b) => b.onboarded_days - a.onboarded_days);

    const PER = 25;
    const pages = Math.max(1, Math.ceil(rows.length / PER));
    const cur = Math.min(state.epage, pages);
    const viewRows = rows.slice((cur - 1) * PER, cur * PER);

    const t = M.tier_counts;
    const seg = (k, label, n) => `<button data-tier="${k}" class="${state.tier === k ? "on " + k : ""}">${label}<span class="n">${n}</span></button>`;

    return `
    <div class="hd">
      <div>
        <div class="eyebrow">Triage queue</div>
        <h1 class="page">Entity triage</h1>
        <div class="sub">Every merchant entity in the window, ranked by composite risk. Open an entity to see the signals that fired and the recommended analyst action.</div>
      </div>
    </div>

    <div class="card">
      <div class="filters">
        <label class="search">${I.search}<input id="q" placeholder="Search name, entity ID or channel…" value="${esc(state.q)}" autocomplete="off"></label>
        <div class="segs">
          ${seg("all", "All", ENT.length)}
          ${seg("confirmed", "Confirmed", t.confirmed)}
          ${seg("high", "High", t.high)}
          ${seg("watch", "Watch", t.watch)}
          ${seg("low", "Low", t.low)}
        </div>
        <select class="sel" id="ch">
          <option value="all">All channels</option>
          ${["bkash", "nagad", "upay"].map(c => `<option value="${c}" ${state.ch === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
        <select class="sel" id="sort">
          <option value="risk" ${state.sort === "risk" ? "selected" : ""}>Risk score</option>
          <option value="volume" ${state.sort === "volume" ? "selected" : ""}>Volume</option>
          <option value="tenure" ${state.sort === "tenure" ? "selected" : ""}>Days onboard</option>
        </select>
        <div class="sp"></div>
        <span class="count">${rows.length} of ${ENT.length}</span>
      </div>
      <div class="tbl-wrap">
        <table class="t">
          <thead><tr>
            <th>Entity</th><th>Channel</th><th>Tier</th><th>Score</th><th>Volume</th>
            <th>Repay ratio</th><th>Implied APR</th><th>Watchlist</th>
          </tr></thead>
          <tbody>
            ${viewRows.length ? viewRows.map(e => `
              <tr data-open="${e.id}">
                <td>${entCell(e)}</td>
                <td><span class="chip">${esc(e.channel)}</span></td>
                <td><span class="tier ${TIER[e.risk_tier].cls}">${TIER[e.risk_tier].label}</span></td>
                <td>${scoreBar(e.risk_score)}</td>
                <td class="num">${moneyShort(e.volume)}</td>
                <td class="num">${e.stats.repay_ratio ? e.stats.repay_ratio.toFixed(2) + "×" : "—"}</td>
                <td class="num">${e.stats.implied_apr ? num(e.stats.implied_apr) + "%" : "—"}</td>
                <td>${e.watchlist_exact ? `<span class="chip red">exact</span>`
                     : e.watchlist_sim >= 0.8 ? `<span class="chip">~${pct(e.watchlist_sim)}</span>`
                     : `<span style="color:var(--ink-4);font-size:11px">—</span>`}</td>
              </tr>`).join("") : `<tr><td colspan="8"><div class="empty">No entities match these filters.</div></td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
    ${footerNote()}`;
  }

  /* ------------------------------------------------------- entity detail */
  function pageEntity() {
    const e = byId[state.id];
    if (!e) return `<div class="empty">Entity not found. <button class="btn sm" data-nav="entities">Back to triage</button></div>`;
    const s = e.stats;
    const linked = (e.linked || []).map(id => byId[id]).filter(Boolean);
    return `
    <div class="row" style="margin-bottom:16px">
      <button class="btn quiet sm" data-nav="entities">${I.back} Triage queue</button>
    </div>

    <div class="card" style="margin-bottom:14px">
      <div class="card-b">
        <div class="dt-head">
          <div class="dt-logo" style="background:${logoBg(e)};color:${logoFg(e)}">${initials(e.name)}</div>
          <div style="flex:1;min-width:220px">
            <div class="row" style="gap:9px;margin-bottom:5px">
              <h1 class="page">${esc(e.name)}</h1>
              <span class="tier ${TIER[e.risk_tier].cls}">${TIER[e.risk_tier].label}</span>
              ${e.watchlist_exact ? `<span class="chip red">BFIU exact match</span>` : ""}
            </div>
            <div class="sub" style="margin:0">
              ${TYPE_LABEL[e.type] || e.type} · ${esc(e.id)} · settled via <b>${esc(e.channel)}</b> · onboarded ${e.onboarded_days} days ago
            </div>
          </div>
          <div style="text-align:right">
            <div class="eyebrow" style="justify-content:flex-end;margin-bottom:4px">Composite score</div>
            <div style="font-size:31px;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:${logoFg(e)}">${e.risk_score.toFixed(2)}</div>
          </div>
        </div>

        <div style="height:16px"></div>
        <div class="stat-grid">
          <div class="stat"><div class="l">Volume</div><div class="v">${moneyShort(e.volume)}</div></div>
          <div class="stat"><div class="l">Transactions</div><div class="v">${num(s.n_tx)}</div></div>
          <div class="stat"><div class="l">Borrowers</div><div class="v">${num(s.borrowers)}</div></div>
          <div class="stat ${s.repay_ratio >= 1.35 ? "warn" : ""}"><div class="l">Repay / principal</div><div class="v">${s.repay_ratio ? s.repay_ratio.toFixed(2) + "<small>×</small>" : "—"}</div></div>
          <div class="stat ${s.implied_apr >= 100 ? "warn" : ""}"><div class="l">Implied APR</div><div class="v">${s.implied_apr ? num(s.implied_apr) + "<small>%</small>" : "—"}</div></div>
          <div class="stat"><div class="l">Median repayment delay</div><div class="v">${s.delay_days ? s.delay_days.toFixed(1) + "<small>days</small>" : "—"}</div></div>
          <div class="stat"><div class="l">Device concentration</div><div class="v">${s.device_share != null ? pct(s.device_share) : "—"}</div></div>
          <div class="stat"><div class="l">Rule score</div><div class="v">${(e.rule_score).toFixed(2)}</div></div>
        </div>

        <div class="reco"><b>Recommended analyst action.</b> ${esc(e.recommended_action)}</div>
      </div>
    </div>

    <div class="grid g21" style="margin-bottom:14px">
      <div class="card">
        <div class="card-h"><h3>Signals that fired</h3><span class="hint">${e.alerts.length} of 19 features</span></div>
        <div class="card-b">
          ${e.alerts.map(a => `
            <div class="alert ${a.severity}" style="cursor:default">
              <div class="ic">${a.severity === "critical" ? I.alert : a.severity === "high" ? I.alert : I.check}</div>
              <div style="min-width:0;flex:1">
                <div class="ti">${esc(a.title)} <span class="sev ${a.severity}" style="margin-left:5px">${esc(a.badge)}</span></div>
                <div class="dt">${esc(a.detail)}</div>
              </div>
            </div>`).join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-h"><h3>Why it scored this way</h3></div>
        <div class="card-b">
          ${e.explanation.map((x, i) => `<div class="explain"><div class="n">${i + 1}</div><div>${esc(x)}</div></div>`).join("")}
        </div>
      </div>
    </div>

    <div class="grid g21">
      <div class="card">
        <div class="card-h"><h3>Recent transactions</h3><span class="hint">sample of ${num(s.n_tx)}</span></div>
        <div class="tbl-wrap">
          <table class="t">
            <thead><tr><th>Tx ID</th><th>Timestamp</th><th>Direction</th><th>Channel</th><th>Amount</th></tr></thead>
            <tbody>
              ${(e.tx || []).slice(0, 8).map(t => `
                <tr style="cursor:default">
                  <td class="num">${esc(t.id)}</td>
                  <td class="num">${esc(t.ts.replace("T", " "))}</td>
                  <td><span class="chip ${t.dir === "repayment" ? "mint" : ""}">${esc(t.dir)}</span></td>
                  <td><span class="chip">${esc(t.ch)}</span></td>
                  <td class="num">${money(t.amt)}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-h"><h3>Evidence &amp; linkage</h3></div>
        <div class="card-b" style="display:flex;flex-direction:column;gap:11px">
          <div class="kv"><span class="k">Entity ID</span><span class="v mono">${esc(e.id)}</span></div>
          <div class="kv"><span class="k">P(illegal lending)</span><span class="v mono">${e.p_illegal.toFixed(4)}</span></div>
          <div class="kv"><span class="k">Anomaly score</span><span class="v mono">${e.anomaly.toFixed(4)}</span></div>
          <div class="kv"><span class="k">Nearest watchlist name</span><span class="v">${e.watchlist_nearest ? esc(e.watchlist_nearest) : "—"}</span></div>
          <div class="kv"><span class="k">Linked entities</span><span class="v mono">${linked.length}</span></div>
          ${linked.length ? `<div class="badges">${linked.map(l => `<span class="chip" data-open="${l.id}" role="button" tabindex="0" style="cursor:pointer">${esc(l.name)}</span>`).join("")}</div>` : ""}
          <button class="btn" data-act="evidence" data-id="${e.id}">${I.json} Build evidence bundle</button>
        </div>
      </div>
    </div>
    ${footerNote()}`;
  }

  /* ----------------------------------------------------------- alert feed */
  function pageAlerts() {
    const q = state.aq.trim().toLowerCase();
    let rows = DB.alerts.slice();
    if (state.asev !== "all") rows = rows.filter(a => a.severity === state.asev);
    if (q) rows = rows.filter(a => (a.title + a.detail + a.name + a.badge).toLowerCase().includes(q));
    const PER = 25;
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / PER));
    const cur = Math.min(state.apage, pages);
    const view = rows.slice((cur - 1) * PER, cur * PER);
    const counts = DB.alerts.reduce((m, a) => (m[a.severity]++, m), { critical: 0, high: 0, medium: 0, low: 0 });
    const seg = (k, l) => `<button data-sev="${k}" class="${state.asev === k ? "on" : ""}">${l}<span class="n">${counts[k] ?? DB.alerts.length}</span></button>`;
    return `
    <div class="hd">
      <div>
        <div class="eyebrow">Rule engine</div>
        <h1 class="page">Alert feed</h1>
        <div class="sub">Every rule that fired in the window, newest first. Alerts are grouped by entity severity; open one to see the entity that triggered it.</div>
      </div>
    </div>

    <div class="card">
      <div class="filters">
        <label class="search">${I.search}<input id="aq" placeholder="Search alerts…" value="${esc(state.aq)}" autocomplete="off"></label>
        <div class="segs">
          <button data-sev="all" class="${state.asev === "all" ? "on" : ""}">All<span class="n">${DB.alerts.length}</span></button>
          ${seg("critical", "Critical")}${seg("high", "High")}${seg("medium", "Medium")}${seg("low", "Low")}
        </div>
        <div class="sp"></div>
        <span class="count">${total} alerts</span>
      </div>
      <div class="tbl-wrap">
        <table class="t">
          <thead><tr><th style="width:96px">Severity</th><th>Alert</th><th>Entity</th><th>Tier</th><th>Rule</th></tr></thead>
          <tbody>
            ${view.length ? view.map(a => `
              <tr data-open="${a.entity}">
                <td><span class="sev ${a.severity}">${SEV[a.severity]}</span></td>
                <td style="max-width:520px"><div style="font-weight:650">${esc(a.title)}</div><div style="color:var(--ink-3);font-size:11px;margin-top:2px">${esc(a.detail)}</div></td>
                <td style="white-space:nowrap">${esc(a.name)}</td>
                <td><span class="tier ${TIER[a.tier].cls}">${TIER[a.tier].label}</span></td>
                <td><span class="chip">${esc(a.badge)}</span></td>
              </tr>`).join("") : `<tr><td colspan="5"><div class="empty">No alerts match these filters.</div></td></tr>`}
          </tbody>
        </table>
      </div>
      ${pager(cur, pages, total, "data-apage")}
    </div>
    ${footerNote()}`;
  }

  /* ------------------------------------------------------------ watchlist */
  function pageWatchlist() {
    const src = M.watchlist_source;
    const q = state.wq.trim().toLowerCase();
    let rows = DB.watchlist.slice();
    if (state.wfilter === "hit") rows = rows.filter(w => w.screened);
    if (state.wfilter === "miss") rows = rows.filter(w => !w.screened);
    if (q) rows = rows.filter(w => w.app.toLowerCase().includes(q));
    const hits = DB.watchlist.filter(w => w.screened);

    return `
    <div class="hd">
      <div>
        <div class="eyebrow">Reference data</div>
        <h1 class="page">BFIU unauthorised-lending watchlist</h1>
        <div class="sub">The public regulatory list is the labelled reference for this prototype. Each listed app is screened against entities observed on the rails; a hit is an exact or high-similarity name match.</div>
      </div>
    </div>

    <div class="grid g21" style="margin-bottom:14px">
      <div class="card">
        <div class="card-h"><h3>Source</h3><span class="hint">public regulatory notice</span></div>
        <div class="card-b" style="display:flex;flex-direction:column;gap:10px">
          <div class="kv"><span class="k">Issued by</span><span class="v">Bangladesh Financial Intelligence Unit (BFIU)</span></div>
          <div class="kv"><span class="k">Published</span><span class="v mono">${esc(src.published)}</span></div>
          <div class="kv"><span class="k">Names in snapshot</span><span class="v mono">${src.apps.length} unique</span></div>
          <div class="kv"><span class="k">Entities matched</span><span class="v mono">${hits.length} of ${DB.watchlist.length}</span></div>
          <div class="notebox"><b>Re-verify before action.</b> ${esc(src.note)}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-h"><h3>Companion enforcement</h3></div>
        <div class="card-b" style="display:flex;flex-direction:column;gap:10px">
          <div class="step" style="padding-top:0">
            <div class="n">1</div>
            <div><div class="tt">BFIU warning — ${esc(src.published)}</div>
            <div class="dd">Public list of unauthorised digital-lending apps; unauthorised lending is a predicate offence under the Money Laundering Prevention Act 2012.</div></div>
          </div>
          <div class="step">
            <div class="n">2</div>
            <div><div class="tt">Bangladesh Bank directive — Sep 2026</div>
            <div class="dd">Banks, MFS providers and PSPs instructed to suspend payment services for listed apps, citing the Payment and Settlement Systems Act 2024 (s.15(2), s.19(4)).</div></div>
          </div>
          <div class="step">
            <div class="n">3</div>
            <div><div class="tt">BTRC delisting request</div>
            <div class="dd">Telecom regulator asked to delist the apps from distribution platforms. A payment rail that keeps settling for them is a co-channel of the offence.</div></div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="filters">
        <label class="search">${I.search}<input id="wq" placeholder="Search listed app…" value="${esc(state.wq)}" autocomplete="off"></label>
        <div class="segs">
          <button data-wf="all" class="${state.wfilter === "all" ? "on" : ""}">All<span class="n">${DB.watchlist.length}</span></button>
          <button data-wf="hit" class="${state.wfilter === "hit" ? "on" : ""}">Matched<span class="n">${hits.length}</span></button>
          <button data-wf="miss" class="${state.wfilter === "miss" ? "on" : ""}">No entity<span class="n">${DB.watchlist.length - hits.length}</span></button>
        </div>
        <div class="sp"></div>
        <span class="count">${rows.length} shown</span>
      </div>
      <div class="card-b">
        <div class="wl-grid">
          ${rows.map(w => {
            const e = w.entity ? byId[w.entity] : null;
            /* an entity is 'exact' when the merchant name is the listed name;
               otherwise report how close the closest observed variant came */
            const exact = e && e.watchlist_exact;
            const st = !w.screened
              ? `no entity observed on rails`
              : exact
                ? `${I.check} exact entity match · ${esc(e.name)}`
                : `${I.check} closest variant ${esc(e?.name || w.entity)}${
                    w.similarity != null ? " · " + pct(w.similarity) : ""}`;
            return `
            <div class="wl ${w.screened ? "hit" : "clean"}" ${w.entity ? `data-open="${w.entity}" role="button" tabindex="0"` : ""}>
              <div class="nm">${esc(w.app)}</div>
              <div class="st">${st}</div>
            </div>`;
          }).join("")}
        </div>
      </div>
    </div>

    <div class="notebox" style="margin-top:14px">
      <b>Name-collision caution.</b> Some listed app names match ordinary words or well-known institutions — for example the entry <b>“Sonali”</b> does not refer to Sonali Bank, and <b>“Taka Nao” / “Taka Now”</b> appear as loan-app brands. Screening therefore requires entity resolution against the merchant record (onboarding documents, settlement account, app listing), not name matching alone. A name hit is a lead for investigation, not a conclusion.
    </div>
    ${footerNote()}`;
  }

  /* --------------------------------------------------------------- method */
  function pageMethod() {
    return `
    <div class="hd">
      <div>
        <div class="eyebrow">Planned approach</div>
        <h1 class="page">Planned method</h1>
        <div class="sub">Nothing on this page is running. It describes how the scoring service is designed to work and what will be built during the Round-3 build window (11–20 December). Round 1 ships the interface and the method, not a trained model.</div>
      </div>
    </div>

    <div class="notebox" style="margin-bottom:14px">
      <b>Round-1 scope.</b> Under the competition rules the repository may contain only a static Round-1 frontend and documentation until 11 December. No backend, database, model or scoring pipeline exists in this repository, and none is claimed.
    </div>

    <div class="grid g21">
      <div class="card">
        <div class="card-h"><h3>Pipeline as designed</h3><span class="hint">six stages</span></div>
        <div class="card-b">
          <div class="stack">
            ${[
              ["Ingest transaction events", "Merchant-tagged disbursement and repayment events arrive from the bank, MFS or PSP rail with channel, device and timestamp fields."],
              ["Resolve entity", "Events are grouped into a merchant entity using onboarding records and settlement accounts, so name variants collapse to one actor."],
              ["Screen the watchlist", "Entity names are compared to the BFIU public list with exact match plus normalised fuzzy match, to catch spacing and spelling variants."],
              ["Compute behavioural features", "Per-entity aggregates: repayment-to-principal ratio, implied APR, repayment delay distribution, borrower fan-out and fan-in, device concentration, round-amount share."],
              ["Score and rank", "A deterministic rule score is blended with an unsupervised anomaly score, producing a composite score and a triage tier."],
              ["Explain and export", "Each alert carries the feature values that fired, so an analyst can see why an entity ranked where it did, and export a review bundle."],
            ].map(([t, d], i) => `
              <div class="step"><div class="n">0${i + 1}</div>
                <div><div class="tt">${t}</div><div class="dd">${d}</div></div></div>`).join("")}
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="card">
          <div class="card-h"><h3>Feature set</h3><span class="hint">19 features, grouped</span></div>
          <div class="card-b">
            <div class="siggrid">
              ${["repay_ratio", "implied_apr", "delay_days", "delay_7_15", "salary_share", "device_share", "round_share", "borrowers", "payers", "n_disb", "n_rep", "median_disb", "median_rep", "fan_out", "fan_in", "tenure_days", "amount_entropy", "night_share", "watchlist_sim"]
                .map(f => `<div class="sig" style="border-color:var(--line)"><span class="d" style="background:var(--mint)"></span>${f}</div>`).join("")}
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-h"><h3>Tier policy</h3></div>
          <div class="card-b" style="display:flex;flex-direction:column;gap:8px">
            <div class="kv"><span class="tier confirmed">Confirmed</span><span class="v">exact watchlist match</span></div>
            <div class="kv"><span class="tier high">High</span><span class="v">score ≥ 0.80</span></div>
            <div class="kv"><span class="tier watch">Watch</span><span class="v">score 0.45 – 0.80</span></div>
            <div class="kv"><span class="tier low">Low</span><span class="v">score &lt; 0.45</span></div>
          </div>
        </div>
        <div class="card">
          <div class="card-h"><h3>What is deliberately excluded</h3></div>
          <div class="card-b" style="font-size:12px;color:var(--ink-2);line-height:1.65">
            No scraping of personal contact books, no SMS or photo capture, no borrower-level identification. The system works on merchant-side settlement patterns that a rail already holds. This keeps the product inside data-minimisation rules and out of the surveillance behaviour that made the apps abusive in the first place.
          </div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:14px">
      <div class="card-h"><h3>Build plan — 11 to 20 December</h3><span class="hint">Round 3</span></div>
      <div class="card-b">
        <div class="stack">
          ${[
            ["Days 1–2 · Data and entities", "Synthetic generator committed with a fixed seed, plus the entity-resolution step. Feature module with unit tests."],
            ["Days 3–5 · Scoring service", "Rule engine, anomaly model, composite scoring and tier policy behind a small HTTP API. Reproducible training run with metrics written to disk."],
            ["Days 6–8 · Interface", "The static prototype on this site is wired to the live service; triage actions, evidence export and audit trail become functional."],
            ["Days 9–10 · Validation", "Hold-out evaluation, false-positive review on non-lending merchants, and end-to-end tests. Documentation and demo recording."],
          ].map(([t, d], i) => `
            <div class="step"><div class="n">${i + 1}</div>
              <div><div class="tt">${t}</div><div class="dd">${d}</div></div></div>`).join("")}
        </div>
      </div>
    </div>
    ${footerNote()}`;
  }

  /* -------------------------------------------------------- evidence drawer */
  function openEvidence(id) {
    const e = byId[id];
    if (!e) return;
    const bundle = {
      bundle_version: "1.0",
      generated_at: new Date().toISOString().slice(0, 16).replace("T", " "),
      build: "round1-static-prototype",
      notice: "SYNTHETIC DATA. Prototype export — not a regulatory filing.",
      entity: {
        id: e.id, name: e.name, type: e.type, channel: e.channel,
        onboarded_days: e.onboarded_days, volume_bdt: e.volume,
        risk_tier: e.risk_tier, risk_score: e.risk_score,
      },
      scores: { p_illegal: e.p_illegal, anomaly: e.anomaly, rule_score: e.rule_score },
      features: e.stats,
      signals: e.alerts.map(a => ({ rule: a.rule, severity: a.severity, badge: a.badge, detail: a.detail })),
      watchlist: {
        exact: e.watchlist_exact, similarity: e.watchlist_sim, nearest: e.watchlist_nearest,
        source: M.watchlist_source.published, names_in_snapshot: M.watchlist_source.apps.length,
      },
      recommended_action: e.recommended_action,
      linked_entities: e.linked || [],
      disclaimer: "Risk scores are decision-support signals produced from synthetic data. They are not evidence of an offence and must not be the sole basis for account action.",
    };
    state.drawer = { id, text: JSON.stringify(bundle, null, 2) };
    renderDrawer();
  }

  function renderDrawer() {
    const host = $("#drawer");
    if (!state.drawer) { if (host) host.innerHTML = ""; return; }
    const e = byId[state.drawer.id];
    const html = `
      <div class="drawer" data-close-drawer>
        <div class="pane" role="dialog" aria-modal="true" aria-label="Evidence bundle">
          <div class="dh">
            <div style="flex:1">
              <div style="font-weight:700;font-size:13px">Evidence bundle · ${esc(e.name)}</div>
              <div style="font-size:10.5px;color:var(--ink-3);margin-top:2px">Synthetic data · prototype export · not a regulatory filing</div>
            </div>
            <button class="btn sm" data-act="copy-bundle">Copy JSON</button>
            <button class="btn sm" data-act="download-bundle">${I.download} Download</button>
            <button class="btn sm quiet" data-act="close-drawer" aria-label="Close">${I.x}</button>
          </div>
          <div class="db"><div class="code" id="bundle-text">${esc(state.drawer.text)}</div></div>
        </div>
      </div>`;
    if (host) host.innerHTML = html; else {
      const d = document.createElement("div"); d.id = "drawer"; d.innerHTML = html; document.body.appendChild(d);
    }
  }

  const closeDrawer = () => {
    state.drawer = null;
    const host = $("#drawer");
    if (host) { host.innerHTML = ""; host.remove(); }
  };

  /* ------------------------------------------------------------- render */
  function render() {
    const page = {
      overview: pageOverview, entities: pageEntities, entity: pageEntity,
      alerts: pageAlerts, watchlist: pageWatchlist, method: pageMethod,
    }[state.page] || pageOverview;

    $("#app").innerHTML = `<div class="shell">${nav()}<div class="main">${topbar()}<main class="content">${page()}</main></div></div>`;

    if (state.page === "entities") {
      const q = $("#q");
      if (q) { q.addEventListener("input", ev => { const v = ev.target.value; onSearch(() => { state.q = v; state.epage = 1; render(); }); }); }
      const ch = $("#ch"); if (ch) ch.addEventListener("change", ev => { state.ch = ev.target.value; state.epage = 1; render(); });
      const so = $("#sort"); if (so) so.addEventListener("change", ev => { state.sort = ev.target.value; state.epage = 1; render(); });
    }
    if (state.page === "alerts") {
      const q = $("#aq");
      if (q) q.addEventListener("input", ev => { const v = ev.target.value; onSearch(() => { state.aq = v; state.apage = 1; render(); }); });
    }
    if (state.page === "watchlist") {
      const q = $("#wq");
      if (q) q.addEventListener("input", ev => { const v = ev.target.value; onSearch(() => { state.wq = v; render(); }); });
    }
  }

  /* -------------------------------------------------------------- events */
  document.addEventListener("click", ev => {
    const navEl = ev.target.closest("[data-nav]");
    if (navEl) {
      state.page = navEl.dataset.nav; state.id = null;
      history.replaceState(null, "", "#/" + state.page);
      render(); window.scrollTo(0, 0); return;
    }
    const tierEl = ev.target.closest("[data-tier]");
    if (tierEl) { state.tier = tierEl.dataset.tier; state.epage = 1; render(); return; }
    const sevEl = ev.target.closest("[data-sev]");
    if (sevEl) { state.asev = sevEl.dataset.sev; state.apage = 1; render(); return; }
    const wfEl = ev.target.closest("[data-wf]");
    if (wfEl) { state.wfilter = wfEl.dataset.wf; render(); return; }

    const apEl = ev.target.closest("[data-apage]");
    if (apEl && !apEl.disabled) { state.apage = +apEl.dataset.apage; render(); window.scrollTo(0, 0); return; }
    const epEl = ev.target.closest("[data-epage]");
    if (epEl && !epEl.disabled) { state.epage = +epEl.dataset.epage; render(); window.scrollTo(0, 0); return; }

    const openEl = ev.target.closest("[data-open]");
    if (openEl) {
      state.page = "entity"; state.id = openEl.dataset.open;
      history.replaceState(null, "", "#/entity/" + state.id);
      render(); window.scrollTo(0, 0); return;
    }

    const actEl = ev.target.closest("[data-act]");
    if (!actEl) return;
    const act = actEl.dataset.act;

    if (act === "export-csv") {
      const head = "entity_id,name,type,channel,tier,risk_score,volume_bdt,repay_ratio,implied_apr,watchlist_exact";
      const body = flagged.map(e => [e.id, `"${e.name}"`, e.type, e.channel, e.risk_tier,
        e.risk_score, e.volume, e.stats.repay_ratio ?? "", e.stats.implied_apr ?? "", e.watchlist_exact].join(","));
      download("rin-rokkhok-triage.csv", [head, ...body].join("\n"), "text/csv");
    }
    if (act === "evidence") openEvidence(actEl.dataset.id);
    if (act === "close-drawer") closeDrawer();
    if (act === "copy-bundle" && state.drawer) {
      navigator.clipboard?.writeText(state.drawer.text).then(() => {
        actEl.textContent = "Copied";
        setTimeout(() => (actEl.textContent = "Copy JSON"), 1400);
      });
    }
    if (act === "download-bundle" && state.drawer) {
      download(`rin-rokkhok-evidence-${state.drawer.id}.json`, state.drawer.text, "application/json");
    }
  });

  document.addEventListener("keydown", ev => {
    if (ev.key === "Escape" && state.drawer) closeDrawer();
  });

  function download(name, text, mime) {
    const url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* ------------------------------------------------------------- routing */
  function boot() {
    const h = location.hash.replace(/^#\/?/, "");
    if (h.startsWith("entity/")) { state.page = "entity"; state.id = h.split("/")[1]; }
    else if (["overview", "entities", "alerts", "watchlist", "method"].includes(h)) state.page = h;
    render();
  }
  window.addEventListener("hashchange", boot);
  boot();
})();
