/*
 * Compute tab: the lab's GPU servers and storage, Lab Ops, and AI Credits (the lab team's spend on the UMN AI Gateway),
 * as three cards at a glance; a card opens its details below.
 *
 * Data: compute.enc.json on the `lab-status` branch of this repository. self-workflow's lab/scripts/publish-compute.js
 * writes it every couple of minutes from the lab dashboard's own readings, encrypted with the portal key, so it is
 * public only as ciphertext. This file decrypts it with the key the portal keeps after sign-in.
 * The cards and details follow self-workflow's Lab GPUs / Lab Ops / AI Gateway views.
 */
(function () {
  const KEY_STORE = "mnlp-internal-key";
  const REPO = "minnesotanlp/minnesotanlp.github.io", BRANCH = "lab-status", FILE = "compute.enc.json";
  const SOURCES = [
    `https://api.github.com/repos/${REPO}/contents/${FILE}?ref=${BRANCH}`,       // not cached by a CDN
    `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${FILE}`,               // fallback: cached up to 5 min
  ];
  const EVERY_MS = 120000;
  const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = v => v == null ? "—" : !v ? "$0" : v < 0.01 ? "<$0.01" : v >= 1000 ? "$" + Math.round(v).toLocaleString("en-US") : "$" + v.toFixed(2);
  const compact = n => n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(Math.round(n || 0));
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const ago = iso => {
    if (!iso) return "";
    const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
  };
  const when = iso => iso ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
  const unknownUser = u => /owner unknown|^unknown$/.test(u);

  let root, data = null, err = "", view = sessionStorage.getItem("mnlp-compute-view") || "", timer = null, loading = false, range = 30;

  const CSS = `
  .cp-head{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:0 0 16px}
  .cp-head h2{margin:0;font-size:25.5px}
  .cp-head .cp-meta{color:var(--mute);font-size:15.5px}
  .cp-head button{margin-left:auto;background:#fff;border:1px solid var(--line);border-radius:6px;padding:4px 12px;font-size:15.5px;cursor:pointer;color:var(--text)}
  .cp-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
  .cp-card[data-view="gpus"]{grid-row:span 2}
  @media (max-width:900px){.cp-cards{grid-template-columns:1fr}}
  .cp-card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:20px 22px 16px;box-shadow:0 1px 2px rgba(16,24,40,.04);text-align:left;font:inherit;color:inherit;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;width:100%;transition:border-color .15s,box-shadow .15s}
  .cp-card:hover{border-color:#c9a7ae;box-shadow:0 1px 6px rgba(122,0,25,.08)}
  .cp-card.on{border-color:var(--maroon);box-shadow:inset 0 3px 0 var(--maroon)}
  .cp-card h3{margin:0 0 2px;font-size:17px;display:flex;align-items:baseline;gap:8px;color:var(--maroon)}
  .cp-card h3 small{margin-left:auto;font-weight:400;color:var(--mute);font-size:14px}
  .cp-sum{font-size:15.5px;color:var(--mute);margin:2px 0 8px}
  .cp-sum b{color:var(--text);font-weight:600}
  .cp-row{display:grid;grid-template-columns:112px 72px minmax(0,1fr);gap:12px;align-items:center;border-top:1px solid var(--line);padding:7px 0;font-size:15.5px}
  .cp-row:first-child{border-top:0}
  .cp-name{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--mute);font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cp-sqs{display:flex;gap:2px;flex-wrap:wrap}
  .cp-sq{width:12px;height:12px;border-radius:2px;background:#eee;border:1px solid #ddd}
  .cp-sq.busy{background:var(--maroon);border-color:var(--maroon)}
  .cp-sq.free{background:#d9efe9;border-color:var(--ok)}
  .cp-who{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cp-off{color:var(--err)} .cp-muted{color:var(--mute)}
  .cp-lrow{display:grid;grid-template-columns:60px 128px minmax(0,1fr) auto;gap:10px;border-top:1px solid var(--line);padding:7px 0;font-size:15.5px}
  .cp-lrow:first-child{border-top:0}
  .cp-lrow>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cp-big{font-size:30px;font-weight:600;font-variant-numeric:tabular-nums}
  .cp-bar{height:7px;border-radius:999px;background:#eee;overflow:hidden;margin:6px 0 4px}
  .cp-bar i{display:block;height:100%;background:var(--maroon)}
  .cp-bar i.hot{background:var(--err)}
  .cp-today{margin-top:8px;padding-top:8px;border-top:1px solid var(--line);font-size:15.5px;color:var(--mute)}
  .cp-today b{color:var(--text)}
  .cp-warn{color:var(--err)}
  .cp-detail{margin-top:22px}
  .cp-detail h3{font-size:19.5px;margin:0 0 12px}
  .cp-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}
  .cp-stat{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 18px}
  .cp-stat .l{font-size:14px;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}
  .cp-stat .v{font-size:27.5px;font-weight:600;font-variant-numeric:tabular-nums}
  .cp-stat .s{font-size:14.5px;color:var(--mute)}
  .cp-box{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 16px;margin-bottom:14px}
  .cp-box h4{margin:0 0 10px;font-size:16px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
  .cp-box h4 span{font-weight:400;color:var(--mute);font-size:14.5px}
  .cp-nodes{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}
  .cp-node{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 14px}
  .cp-node .hd{display:flex;gap:8px;align-items:baseline;margin-bottom:8px;flex-wrap:wrap}
  .cp-node .hd b{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
  .cp-node .hd .st{margin-left:auto;font-size:14px;border-radius:999px;padding:1px 8px;border:1px solid}
  .st.up{color:var(--ok);border-color:var(--ok)} .st.down{color:var(--err);border-color:var(--err)} .st.stale{color:var(--mute);border-color:#bbb}
  .cp-gpus{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}
  .cp-gpu{border:1px solid var(--line);border-radius:6px;padding:5px 7px;font-size:14px;background:#fcfcfb}
  .cp-gpu.busy{border-color:#d7b4bc;background:#fbf3f5}
  .cp-gpu.open{border-color:#a8d5ca;background:#f1faf7}
  .cp-gpu .ix{display:flex;justify-content:space-between;color:var(--mute)}
  .cp-gpu .ix b{color:var(--text)}
  .cp-gpu .u{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:2px 0}
  .cp-mini{display:grid;gap:2px}
  .cp-mini span{display:block;height:4px;background:#eee;border-radius:2px;overflow:hidden}
  .cp-mini i{display:block;height:100%}
  .cp-stor{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(80px,1fr) auto;gap:8px;align-items:center;font-size:15px;margin-top:5px}
  .cp-stor .p{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cp-stor .n{text-align:right;font-variant-numeric:tabular-nums}
  .cp-t{width:100%;border-collapse:collapse;font-size:15.5px}
  .cp-t th{font-size:14px;text-align:left;color:var(--mute);font-weight:600;border-bottom:1px solid var(--line);padding:5px 8px}
  .cp-t td{border-bottom:1px solid #f0efed;padding:5px 8px}
  .cp-t .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  .cp-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px}
  .cp-chips{display:inline-flex;gap:4px;margin-left:auto}
  .cp-chips button{background:#fff;border:1px solid var(--line);border-radius:999px;padding:1px 10px;font-size:14px;cursor:pointer}
  .cp-chips button.on{background:var(--maroon);border-color:var(--maroon);color:#fff}
  .cp-empty{background:#fff;border:1px dashed #ccc;border-radius:10px;padding:18px 20px;color:var(--mute);font-size:16.5px}
  .cp-empty code{background:#f3f2ef;padding:1px 5px;border-radius:4px}
  .cp-svg{width:100%;height:auto;display:block}
  .cp-legend{display:flex;gap:14px;font-size:14px;color:var(--mute);margin-top:4px}
  .cp-legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
  .cp-tag{display:inline-block;font-size:13px;border:1px solid var(--line);border-radius:999px;padding:0 7px;color:var(--mute)}
  .cp-tag.open{color:var(--err);border-color:var(--err)}
  .cp-tag.resolved{color:var(--ok);border-color:var(--ok)} .cp-tag.answered{color:#0f766e;border-color:#0f766e} .cp-tag.waiting{color:#b45309;border-color:#b45309}
  .cp-hb{display:grid;grid-template-columns:minmax(80px,30%) minmax(0,1fr) 112px;gap:6px 10px;align-items:center;font-size:15.5px;margin:4px 0}
  .cp-hb .k{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .cp-hb .b{height:12px;border-radius:3px;background:#f3e6e9;overflow:hidden} .cp-hb .b i{display:block;height:100%;background:var(--maroon);border-radius:3px}
  .cp-hb .b i.p{background:#0f766e}
  .cp-hb .v{font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right;color:var(--mute);font-size:14.5px} .cp-hb .v b{color:var(--ink,#222);font-weight:600}
  .cp-mt{font-size:14px;color:var(--mute);margin:10px 0 2px;text-transform:uppercase;letter-spacing:.04em}
  .cp-conv{border-top:1px solid var(--line);padding:10px 0;display:grid;gap:6px}
  .cp-conv:first-child{border-top:0}
  .cp-conv .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:15px}
  .cp-conv .h .d{margin-left:auto;color:var(--mute);font-size:14px;white-space:nowrap}
  .cp-q{font-size:16px;line-height:1.45;padding:6px 10px;border-radius:8px;background:#faf7f3;overflow-wrap:anywhere}
  .cp-q.labops{background:#f6eef0} .cp-q small{display:block;font-size:13px;color:var(--mute);margin-bottom:2px}
  .cp-fu{font-size:15px;color:var(--mute)} .cp-fu b{color:var(--ok)}
  .cp-one{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:baseline;border-top:1px solid var(--line);padding:7px 0;font-size:15.5px}
  .cp-one:first-child{border-top:0} .cp-one .g{overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .cp-one .d{color:var(--mute);font-size:14px;white-space:nowrap}
  .cp-one .g i{font-style:normal;color:var(--mute)}
  details.cp-more{margin-top:8px} details.cp-more summary{cursor:pointer;font-size:15.5px;color:var(--maroon);font-weight:600}
  details.cp-x summary{list-style:none;cursor:pointer} details.cp-x summary::-webkit-details-marker{display:none}
  details.cp-x[open] .cp-one{border-bottom:0} details.cp-x .cp-q{margin:4px 0 6px}
  .cp-legend{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 0 0;font-size:14.5px;color:var(--mute)}
  .cp-legend span{display:inline-flex;align-items:center;gap:6px} .cp-legend b{color:var(--text);font-weight:600}
  .cp-legend i{width:12px;height:12px;border-radius:3px;display:inline-block}
  .cp-spark{display:block;width:100%;height:64px;margin:6px 0 2px}
  `;

  async function decryptWith(file) {
    const k = (() => { try { return localStorage.getItem(KEY_STORE) || sessionStorage.getItem(KEY_STORE); } catch (e) { return null; } })();
    if (!k) throw new Error("Sign in again to read the server status.");
    const key = await crypto.subtle.importKey("raw", b64d(k), "AES-GCM", false, ["decrypt"]);
    try {
      return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64d(file.iv) }, key, b64d(file.ct))));
    } catch (e) {
      throw new Error("The latest status was encrypted with an older portal password. It updates once the publisher has the new one.");
    }
  }

  async function fetchFile() {
    let last = "";
    for (const url of SOURCES) {
      try {
        const r = await fetch(url, { cache: "no-store", headers: url.includes("api.github.com") ? { accept: "application/vnd.github.raw+json" } : {} });
        if (r.status === 404) { last = "none"; continue; }
        if (!r.ok) { last = "HTTP " + r.status; continue; }
        return await r.json();
      } catch (e) { last = e.message; }
    }
    if (last === "none") return null;
    throw new Error("Could not reach GitHub for the status (" + last + ").");
  }

  async function load() {
    if (loading) return; loading = true;
    try {
      const f = await fetchFile();
      if (!f) { data = null; err = ""; }
      else { data = await decryptWith(f); err = ""; }
    } catch (e) { err = e.message || String(e); }
    loading = false;
    draw();
  }

  // ---------- cards (the glance) ----------
  function gpuCard(G) {
    if (!G || !G.nodes || !G.nodes.length) return `<div class="cp-sum">${esc((G && G.error) || "No GPU servers read yet.")}</div>`;
    const live = G.nodes.filter(n => n.up && !n.stale), gpus = live.flatMap(n => n.gpus), busy = gpus.filter(g => g.users.length);
    const people = new Set(busy.flatMap(g => g.users).filter(u => !unknownUser(u)));
    const order = [...G.nodes].sort((a, b) => (b.up && !b.stale) - (a.up && !a.stale) || b.gpus.filter(g => g.users.length).length - a.gpus.filter(g => g.users.length).length || a.id.localeCompare(b.id));
    const full = G.nodes.flatMap(n => n.storage.filter(s => s.pct >= (G.warnPct || 90)));
    const row = n => {
      const ok = n.up && !n.stale, users = [...new Set(n.gpus.flatMap(g => g.users))], named = users.filter(u => !unknownUser(u));
      const sq = n.gpus.map(g => `<span class="cp-sq${ok ? (g.users.length ? " busy" : " free") : ""}" title="GPU ${g.index}${g.users.length ? ": " + esc(g.users.join(", ")) : ""}"></span>`).join("");
      const who = !ok ? `<span class="cp-off">not answering${n.minutesAgo != null ? " · " + esc(ago(n.lastSeen)) : ""}</span>`
        : users.length ? esc(named.join(", ") + (named.length < users.length ? (named.length ? ", " : "") + "docker (owner unknown)" : "")) : '<span class="cp-muted">free</span>';
      return `<div class="cp-row"><span class="cp-name">${esc(n.id)}</span><span class="cp-sqs">${sq}</span><span class="cp-who">${who}</span></div>`;
    };
    return `<div class="cp-sum"><b>${busy.length}</b> of ${gpus.length} GPUs busy · <b>${gpus.length - busy.length}</b> free · ${plural(people.size, "person").replace("persons", "people")}${G.nodes.length > live.length ? ` · <span class="cp-warn">${G.nodes.length - live.length} not answering</span>` : ""}${full.length ? ` · <span class="cp-warn">${plural(full.length, "volume")} ≥ ${G.warnPct || 90}%</span>` : ""}</div>
      <div>${order.map(row).join("")}</div>`;
  }
  const KIND = { case: "idle GPU", request: "request", channel: "#server-admins", notice: "notice" };
  const STATUS_L = { resolved: "resolved", open: "open", answered: "answered", waiting: "no answer yet", sent: "sent" };
  const tag = st => st && st !== "sent" ? `<span class="cp-tag ${esc(st)}">${esc(STATUS_L[st] || st)}</span>` : "";
  // horizontal bars, largest first: [name, value]; label(value) is the number shown at the end
  const hbars = (list, n, label, cls = "") => {
    const L = (list || []).filter(x => x.spend > 0).slice(0, n), max = Math.max(1e-9, ...L.map(x => x.spend)), tot = (list || []).reduce((a, x) => a + (x.spend || 0), 0);
    return L.length ? L.map(x => `<div class="cp-hb" title="${esc(x.name)}: ${esc(money(x.spend))} · ${compact(x.requests)} requests"><span class="k">${esc(x.name)}</span><span class="b"><i class="${cls}" style="width:${Math.max(2, x.spend / max * 100).toFixed(1)}%"></i></span><span class="v"><b>${esc(money(x.spend))}</b>${tot ? ` · ${Math.round(x.spend / tot * 100)}%` : ""}</span></div>`).join("") : '<p class="cp-muted" style="margin:4px 0">Nothing yet.</p>';
  };
  const who = t => t.person || (t.kind === "channel" ? "#server-admins" : "someone");
  const gist = (x, n) => { const t = (x && x.text) || ""; return t.length > n ? t.slice(0, n - 1) + "…" : t; };
  const needs = L => L.threads.filter(t => t.kind !== "notice" && (t.status === "waiting" || t.status === "open"));
  function labopsCard(L) {
    if (!L || L.error) return `<div class="cp-sum">${esc((L && L.error) || "No Lab Ops reading yet.")}</div>`;
    if (!L.threads.length) return '<div class="cp-sum">No Lab Ops conversations yet.</div>';
    const N = needs(L), fu = L.followups || [];
    return `<div class="cp-sum"><b class="${N.length ? "cp-warn" : ""}">${N.length}</b> need attention · <b>${L.totals.resolved || 0}</b> resolved${fu.length ? ` · follow-ups <b>${fu.filter(f => f.done).length}/${fu.length}</b> done` : ""}</div>
      <div>${N.slice(0, 3).map(t => `<div class="cp-one">${tag(t.status)}<span class="g">${esc(who(t))}: ${esc(gist(t.ask, 70))}</span><span class="d">${esc(ago(t.last))}</span></div>`).join("") || '<p class="cp-muted" style="margin:6px 0 0">Nothing waiting.</p>'}</div>`;
  }
  function creditsCard(C) {
    if (!C || C.error) return `<div class="cp-sum">${esc((C && C.error) || "No AI Gateway reading yet.")}</div>`;
    const b = C.budget || {}, month = new Date().toISOString().slice(0, 7);
    const days = (C.days || []).filter(d => String(d.name).startsWith(month)), spent = days.reduce((n, d) => n + (d.spend || 0), 0);
    const W = 300, H = 64, max = Math.max(0.01, ...days.map(d => d.spend)), n = new Date(new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, 0).getDate(), bw = W / n;
    const bars = days.map(d => { const k = Number(String(d.name).slice(8, 10)) - 1, h = Math.max(1, d.spend / max * (H - 4)); return `<rect x="${(k * bw + bw * .15).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw * .7).toFixed(1)}" height="${h.toFixed(1)}" fill="#7a0019"><title>${esc(d.name)}: ${esc(money(d.spend))}</title></rect>`; }).join("");
    return `<div><span class="cp-big">${esc(money(spent))}</span> <span class="cp-muted">this month${b.max ? ` · ${esc(money(b.period_spend))} of ${esc(money(b.max))} this budget period` : ""}</span></div>
      <svg class="cp-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Spend per day this month"><line x1="0" x2="${W}" y1="${H - .5}" y2="${H - .5}" stroke="#ddd"/>${bars}</svg>
      <div class="cp-sum">${days.length ? `peak ${esc(money(max))} a day` : "no spend yet this month"} · open for projects and people</div>`;
  }

  // ---------- details ----------
  const stat = (l, v, s) => `<div class="cp-stat"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
  const mini = (v, c, label) => `<span title="${label} ${v == null ? "—" : v + "%"}"><i style="width:${v || 0}%;background:${c}"></i></span>`;

  function lineChart(H) {
    if (!H || !H.timestamps || H.timestamps.length < 2) return "";
    const W = 900, Hh = 200, P = { l: 34, r: 34, t: 10, b: 22 }, n = H.timestamps.length, tot = Math.max(1, H.totalGpus || Math.max(...H.allocated));
    const x = i => P.l + i * (W - P.l - P.r) / (n - 1), y1 = v => Hh - P.b - (v || 0) / tot * (Hh - P.t - P.b), y2 = v => Hh - P.b - (v || 0) / 100 * (Hh - P.t - P.b);
    const bw = Math.max(1, (W - P.l - P.r) / n - 1);
    const bars = H.allocated.map((v, i) => `<rect x="${(x(i) - bw / 2).toFixed(1)}" y="${y1(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Hh - P.b - y1(v)).toFixed(1)}" fill="#7a001933"/>`).join("");
    const path = (arr, f) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${f(v).toFixed(1)}`).join("");
    const ticks = [0, Math.floor(n / 4), Math.floor(n / 2), Math.floor(3 * n / 4), n - 1].map(i => `<text x="${x(i).toFixed(1)}" y="${Hh - 6}" font-size="11" fill="#666" text-anchor="middle">${esc(new Date(H.timestamps[i]).toLocaleTimeString("en-US", { hour: "numeric" }))}</text>`).join("");
    return `<svg class="cp-svg" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="GPUs held and utilization over the last ${H.range === "1d" ? "day" : "hour"}">
      <line x1="${P.l}" x2="${W - P.r}" y1="${Hh - P.b}" y2="${Hh - P.b}" stroke="#ddd"/>
      <text x="4" y="${P.t + 8}" font-size="11" fill="#666">${tot}</text><text x="${W - 30}" y="${P.t + 8}" font-size="11" fill="#666">100%</text>
      ${bars}<path d="${path(H.sm, y2)}" fill="none" stroke="#0f766e" stroke-width="1.6"/><path d="${path(H.mem, y2)}" fill="none" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4 3"/>${ticks}</svg>
      <div class="cp-legend"><span><i style="background:#7a001933"></i>GPUs held</span><span><i style="background:#0f766e"></i>Compute %</span><span><i style="background:#b45309"></i>Memory %</span></div>`;
  }

  function gpuDetail(G) {
    if (!G || !G.nodes || !G.nodes.length) return `<div class="cp-empty">${esc((G && G.error) || "No GPU servers read yet.")}</div>`;
    const warn = G.warnPct || 90, nodes = G.nodes;
    const gpus = nodes.flatMap(n => n.gpus.map(g => ({ ...g, node: n.id, up: n.up && !n.stale })));
    const open = gpus.filter(g => g.up && g.state === "open"), busy = gpus.filter(g => g.up && g.state === "busy");
    const vols = nodes.flatMap(n => n.storage.map(s => ({ ...s, node: n.id }))), full = vols.filter(s => s.pct >= warn);
    const upN = nodes.filter(n => n.up && !n.stale), downN = nodes.filter(n => !n.up && !n.stale), staleN = nodes.filter(n => n.stale);
    const people = new Set(busy.flatMap(g => g.users).filter(u => !unknownUser(u)));
    const tile = (g, n) => `<div class="cp-gpu ${n.up && !n.stale ? g.state : ""}" title="${esc([g.name, g.memory].filter(Boolean).join(" · "))}">
        <div class="ix"><b>GPU ${g.index}</b><span>${esc(g.memory || "")}</span></div>
        <div class="u">${g.state === "open" && n.up ? '<span style="color:var(--ok)">open</span>' : g.users.length ? esc(g.users.map(u => unknownUser(u) ? "unknown" : u).join(", ")) : '<span class="cp-muted">no data</span>'}</div>
        <div class="cp-mini">${mini(g.mem, "#7a0019", "memory")}${mini(g.sm, "#0f766e", "compute")}</div>
        ${g.avg24 ? `<div class="cp-muted" style="margin-top:2px">24 h ${g.avg24.sm ?? "—"}% · ${g.avg24.mem ?? "—"}%</div>` : ""}</div>`;
    const node = n => {
      const st = n.up && !n.stale ? "up" : n.stale ? "stale" : "down", o = n.gpus.filter(g => g.state === "open").length;
      return `<div class="cp-node"><div class="hd"><b>${esc(n.id)}</b><span class="cp-muted" style="font-size:14.5px">${n.gpus[0] && n.gpus[0].name ? esc(n.gpus[0].name) + " · " : ""}${plural(n.gpus.length, "GPU")}${st === "up" ? ` · ${o} open` : ""}</span>
        <span class="st ${st}" title="last reading ${esc(when(n.lastSeen))}">${st === "up" ? "up" : st === "stale" ? "no fresh reading" : "down"}</span></div>
        <div class="cp-gpus">${n.gpus.map(g => tile(g, n)).join("") || '<span class="cp-muted">No GPU records.</span>'}</div>
        ${n.storage.length ? `<div style="margin-top:10px">${n.storage.map(s => `<div class="cp-stor"><span class="p" title="${esc(s.path)}">${esc(s.path)}</span><span class="cp-bar" style="margin:0"><i class="${s.pct >= warn ? "hot" : ""}" style="width:${Math.min(100, s.pct || 0)}%"></i></span><span class="n">${s.pct == null ? "—" : s.pct + "%"}</span></div>`).join("")}</div>` : ""}</div>`;
    };
    return `<div class="cp-stats">
        ${stat("Total GPUs", gpus.length, `on ${plural(nodes.length, "node")}`)}
        ${stat("In use", busy.length, plural(people.size, "person").replace("persons", "people"))}
        ${stat("Open now", open.length, open.length ? esc(open.slice(0, 4).map(g => g.node + ":" + g.index).join(", ") + (open.length > 4 ? ", …" : "")) : "every GPU is held")}
        ${stat("Nodes up", `${upN.length}<small style="font-size:.5em">/${nodes.length}</small>`, downN.length ? "down: " + esc(downN.map(n => n.id).join(", ")) : staleN.length ? `${staleN.length} without a fresh reading` : "all reporting")}
        ${stat(`Storage ≥ ${warn}%`, full.length, full.length ? esc(full.map(s => s.node + ":" + s.path).join(", ")) : "no volume near full")}
      </div>
      ${G.history ? `<div class="cp-box"><h4>GPU usage over time <span>GPUs held, and average compute / memory, every node · last ${G.history.range === "1d" ? "24 hours" : "hour"}</span></h4>${lineChart(G.history)}</div>` : ""}
      <div class="cp-box"><h4>Storage by volume <span>fullest first</span></h4>${vols.length ? [...vols].sort((a, b) => b.pct - a.pct).slice(0, 14).map(v => `<div class="cp-stor"><span class="p" title="${esc(v.node + ":" + v.path)}">${esc(v.node)}:${esc(v.path)}</span><span class="cp-bar" style="margin:0"><i class="${v.pct >= warn ? "hot" : ""}" style="width:${Math.min(100, v.pct || 0)}%"></i></span><span class="n">${v.pct}%${v.size ? ` <span class="cp-muted">of ${esc(v.size)}</span>` : ""}</span></div>`).join("") : '<p class="cp-muted">No volumes read.</p>'}</div>
      <div class="cp-nodes">${nodes.map(node).join("")}</div>
      <p class="cp-muted" style="font-size:14.5px;margin-top:10px">Read from each server${G.everySeconds ? ` every ${Math.round(G.everySeconds / 60)} min` : ""} · ${esc(when(G.at))}. A GPU is open when it has no process; bars show memory (maroon) and compute (green) right now.</p>`;
  }

  function labopsDetail(L) {
    if (!L || L.error) return `<div class="cp-empty">${esc((L && L.error) || "No Lab Ops reading yet.")}</div>`;
    const T = L.totals, cases = L.threads.filter(t => t.kind === "case");
    const outcomes = {};
    for (const t of cases) outcomes[t.outcome || "—"] = (outcomes[t.outcome || "—"] || 0) + 1;
    return `<div class="cp-stats">
        ${stat("Threads", T.threads, "conversations with the Lab Ops bot")}
        ${stat("Open idle-GPU cases", T.open, "warned, not yet resolved")}
        ${stat("Idle-GPU cases", cases.length, Object.entries(outcomes).map(([k, v]) => `${esc(k)} ${v}`).join(" · ") || "none")}
        ${stat("Resolved", T.resolved || 0, `${T.waiting || 0} open or unanswered · ${T.replies} replies`)}
      </div>
      ${(L.followups || []).length ? `<div class="cp-box"><h4>Follow-up actions <span>what Lab Ops promised to do, and whether it is done</span></h4><table class="cp-t"><tbody>${L.followups.map(f => `<tr><td>${f.done ? '<span class="cp-tag resolved">done</span>' : '<span class="cp-tag open">open</span>'}</td><td>${esc(f.what)}</td><td class="cp-name">${esc(f.host)}</td><td class="cp-muted" style="white-space:nowrap">${f.done ? esc(when(f.done)) : ""}</td></tr>`).join("")}</tbody></table></div>` : ""}
      ${(() => {
        const row = t => `<details class="cp-x"><summary class="cp-one">${tag(t.status)}<span class="g"><b>${esc(who(t))}</b> · ${esc(KIND[t.kind] || t.kind)}: ${esc(gist(t.ask, 90))}${t.answer ? ` <i>→ ${esc(gist(t.answer, 70))}</i>` : ""}</span><span class="d">${esc(when(t.first))}</span></summary>
            <div class="cp-q ${t.ask.by}"><small>${t.ask.by === "labops" ? "Lab Ops" : esc(t.person || "Member")}</small>${esc(t.ask.text)}</div>
            ${t.answer ? `<div class="cp-q ${t.answer.by}"><small>${t.answer.by === "labops" ? "Lab Ops" : esc(t.person || "Member")} · ${esc(when(t.answer.at))}</small>${esc(t.answer.text)}</div>` : ""}
            ${(t.followups || []).map(f => `<div class="cp-fu">Follow-up: ${esc(f.what)} — ${f.done ? `<b>done ${esc(when(f.done))}</b>` : "open"}</div>`).join("")}</details>`;
        const conv = L.threads.filter(t => t.ask && t.ask.text && t.kind !== "notice"), N = conv.filter(t => t.status === "waiting" || t.status === "open"), rest = conv.filter(t => !N.includes(t));
        const notices = L.threads.filter(t => t.kind === "notice").length;
        return `<div class="cp-box"><h4>Needs attention <span>asked, not answered or not resolved yet · click a row for the messages</span></h4>${N.map(row).join("") || '<p class="cp-muted">Nothing waiting.</p>'}
          ${rest.length ? `<details class="cp-more"><summary>Answered and resolved (${rest.length})</summary>${rest.map(row).join("")}</details>` : ""}
          ${notices ? `<p class="cp-muted" style="font-size:14.5px;margin:8px 0 0">Plus ${notices} one-way notices from Lab Ops (idle GPUs, usage).</p>` : ""}</div>`;
      })()}
      <p class="cp-muted" style="font-size:14.5px">Lab Ops watches the GPU servers: it messages whoever holds an idle GPU, answers requests, and posts to #server-admins.</p>`;
  }

  function creditsDetail(C) {
    if (!C || C.error) return `<div class="cp-empty">${esc((C && C.error) || "No AI Gateway reading yet.")}</div>`;
    const days = C.days || [], since = new Date(Date.now() - (range - 1) * 864e5).toISOString().slice(0, 10);
    const rows = days.filter(d => d.name >= since);
    const sum = k => rows.reduce((n, d) => n + (d[k] || 0), 0);
    const W = 900, H = 180, P = { l: 44, r: 8, t: 10, b: 22 }, max = Math.max(0.01, ...rows.map(d => d.spend));
    const bw = rows.length ? (W - P.l - P.r) / rows.length : 0;
    // stacked by project: the top six in this range get their own color, the rest are "Other"
    const tot = {}; for (const d of rows) for (const [k, v] of Object.entries(d.byProject || {})) tot[k] = (tot[k] || 0) + v;
    const top = Object.keys(tot).sort((a, b) => tot[b] - tot[a]).slice(0, 6);
    const COL = ["#7a0019", "#2563eb", "#0f766e", "#d97706", "#7c3aed", "#db2777"], OTHER = "#9ca3af";
    const colOf = k => top.includes(k) ? COL[top.indexOf(k)] : OTHER;
    const parts = d => { const bp = d.byProject; if (!bp) return [["", d.spend]]; const o = {}; for (const [k, v] of Object.entries(bp)) { const g = top.includes(k) ? k : "Other"; o[g] = (o[g] || 0) + v; } return [...top, "Other"].filter(k => o[k]).map(k => [k, o[k]]); };
    const bars = rows.map((d, i) => { let y = H - P.b; const x = (P.l + i * bw + bw * 0.1).toFixed(1), w = Math.max(1, bw * 0.8).toFixed(1);
      const tip = `${d.name}: ${money(d.spend)} · ${d.requests} requests` + parts(d).filter(p => p[0]).map(([k, v]) => `\n${k}: ${money(v)}`).join("");
      return `<g><title>${esc(tip)}</title>${parts(d).map(([k, v]) => { const h = v / max * (H - P.t - P.b); y -= h; return `<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" fill="${k ? colOf(k) : "#7a0019"}"/>`; }).join("")}</g>`; }).join("");
    const legend = top.length ? `<div class="cp-legend">${[...top, ...(Object.keys(tot).length > top.length ? ["Other"] : [])].map(k => `<span><i style="background:${colOf(k)}"></i>${esc(k)} <b>${esc(money(k === "Other" ? Object.keys(tot).filter(x => !top.includes(x)).reduce((n, x) => n + tot[x], 0) : tot[k]))}</b></span>`).join("")}</div>` : "";
    const ticks = rows.length ? [0, Math.floor(rows.length / 2), rows.length - 1].map(i => `<text x="${(P.l + i * bw + bw / 2).toFixed(1)}" y="${H - 6}" font-size="11" fill="#666" text-anchor="middle">${esc(rows[i].name.slice(5))}</text>`).join("") : "";
    const chart = `<svg class="cp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Spend per day"><line x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}" stroke="#ddd"/><text x="4" y="${P.t + 9}" font-size="11" fill="#666">${esc(money(max))}</text>${bars}${ticks}</svg>`;
    const tbl = (title, list, note) => `<div class="cp-box"><h4>${title} <span>${note}</span></h4>${list && list.length ? `<div style="overflow:auto"><table class="cp-t"><thead><tr><th></th><th class="num">Spend</th><th class="num">Requests</th><th class="num">Failed</th><th class="num">Tokens</th></tr></thead><tbody>${list.slice(0, 15).map(x => `<tr><td>${esc(x.name)}</td><td class="num">${esc(money(x.spend))}</td><td class="num">${compact(x.requests)}</td><td class="num">${x.failed ? compact(x.failed) : ""}</td><td class="num">${compact(x.tokens)}</td></tr>`).join("")}</tbody></table></div>${list.length > 15 ? `<p class="cp-muted" style="font-size:14.5px;margin:6px 0 0">15 of ${list.length}</p>` : ""}` : '<p class="cp-muted">Nothing yet.</p>'}</div>`;
    const b = C.budget || {};
    return `<div class="cp-stats">
        ${stat("This period", esc(money(b.period_spend)), b.max ? `of ${esc(money(b.max))}${b.duration ? " per " + esc(b.duration) : ""}` : "no team budget")}
        ${stat("Today (UTC)", esc(money(C.today && C.today.spend)), C.today ? `${compact(C.today.requests)} requests` : "—")}
        ${stat(`Last ${range} days`, esc(money(sum("spend"))), `${compact(sum("requests"))} requests · ${compact(sum("tokens"))} tokens`)}
        ${stat("Failed", compact(sum("failed")), sum("requests") ? `${Math.round(sum("failed") / sum("requests") * 100)}% of requests` : "—")}
      </div>
      <div class="cp-box"><h4>Spend per day <span>UTC days</span><span class="cp-chips">${[[30, "1M"], [90, "90D"], [365, "1Y"]].map(([d, l]) => `<button type="button" data-range="${d}" class="${d === range ? "on" : ""}">${l}</button>`).join("")}</span></h4>${rows.length ? chart + legend : '<p class="cp-muted">No usage in this range.</p>'}</div>
      <div class="cp-two"><div class="cp-box"><h4>By project <span>a key's project, else its alias · whole window</span></h4>${hbars(C.projects, 15)}</div>
        ${C.users ? `<div class="cp-box"><h4>By person <span>the key's owner · whole window</span></h4>${hbars(C.users, 15, null, "p")}</div>` : ""}</div>
      ${tbl("By model", C.models, "whole window")}
      <p class="cp-muted" style="font-size:14.5px">The lab team's credit on the UMN AI Gateway (LiteLLM). Read ${esc(ago(C.liveAt || C.fetchedAt))}${C.window ? ` · window ${esc(C.window.start)} to ${esc(C.window.end)}` : ""}.</p>`;
  }

  function draw() {
    if (!root) return;
    const at = data && data.at;
    let body;
    if (err && !data) body = `<div class="cp-empty">${esc(err)}</div>`;
    else if (!data) body = `<div class="cp-empty">Waiting for the first status from the lab dashboard. It appears here once <code>lab/scripts/publish-compute.js</code> runs on the self-workflow host (with the portal ID and password in <code>lab/.env</code>).</div>`;
    else {
      const card = (id, title, sub, html) => `<button type="button" class="cp-card${view === id ? " on" : ""}" data-view="${id}" aria-expanded="${view === id}"><h3>${title}<small>${sub}</small></h3>${html}</button>`;
      const detail = view === "gpus" ? ["GPU servers and storage", gpuDetail(data.gpus)] : view === "labops" ? ["Lab Ops", labopsDetail(data.labops)] : view === "credits" ? ["AI Credits", creditsDetail(data.credits)] : null;
      body = `<div class="cp-cards">
          ${card("gpus", "Lab GPUs", esc(ago(data.gpus && data.gpus.at)), gpuCard(data.gpus))}
          ${card("labops", "Lab Ops", "idle GPUs · requests", labopsCard(data.labops))}
          ${card("credits", "AI Credits", "UMN AI Gateway", creditsCard(data.credits))}
        </div>
        ${detail ? `<div class="cp-detail" id="cp-detail"><h3>${detail[0]}</h3>${detail[1]}</div>` : '<p class="cp-muted" style="font-size:15.5px;margin-top:12px">Open a card for its details.</p>'}
        ${err ? `<p class="cp-warn" style="font-size:15px">${esc(err)} Showing the last good reading.</p>` : ""}`;
    }
    root.innerHTML = `<div class="cp-head"><h2>Compute</h2><span class="cp-meta">${at ? `Updated ${esc(ago(at))} · ${esc(when(at))}` : ""}${loading ? " · reading…" : ""}</span><button type="button" data-refresh>Refresh</button></div>${body}`;
  }

  function start(sec) {
    if (root) { load(); return; }
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement("div"); sec.appendChild(root);
    root.addEventListener("click", e => {
      const c = e.target.closest("[data-view]"), r = e.target.closest("[data-range]");
      if (e.target.closest("[data-refresh]")) { load(); return; }
      if (r) { range = Number(r.dataset.range); draw(); return; }
      if (c) {
        view = view === c.dataset.view ? "" : c.dataset.view;
        try { sessionStorage.setItem("mnlp-compute-view", view); } catch (x) {}
        draw();
        const d = document.getElementById("cp-detail"); if (d) d.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    draw(); load();
    timer = setInterval(() => { if (!document.hidden && !sec.hidden) load(); }, EVERY_MS);
    setInterval(() => { if (!document.hidden && !sec.hidden && !loading) draw(); }, 30000);  // keep "x min ago" honest
  }

  window.MNLPCompute = { start };
})();
