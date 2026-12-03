/*
 * Schedule, This week and Handbook tabs. Data: lab.enc.json on the `lab-status` branch, written every couple of
 * minutes by self-workflow's lab/scripts/publish-compute.js (lib/portal_lab) and encrypted with the portal key.
 *   Schedule:  the group meeting, paper clinic and 1:1 slots, the next meeting and the coming presenters, teams,
 *              deadlines and who is away.
 *   This week: each member's GitHub and Drive work since the last group meeting, and how much they wrote on Slack
 *              (a count; no Slack text), to prepare the meeting.
 *   Handbook:  Start here, First reads and Starting a new project (from the lab Drive), and the key links.
 */
(function () {
  const KEY_STORE = "mnlp-internal-key";
  const REPO = "minnesotanlp/minnesotanlp.github.io", BRANCH = "lab-status", FILE = "lab.enc.json";
  const SOURCES = [`https://api.github.com/repos/${REPO}/contents/${FILE}?ref=${BRANCH}`, `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${FILE}`];
  const TABS = [["schedule", "Schedule"], ["week", "This week"], ["handbook", "Handbook"]];
  const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safe = u => /^https:\/\//.test(u || "") ? u : "";
  const day = d => d ? new Date(String(d).slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "";
  const initials = n => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
  let data = null, err = "", loading = null;

  const CSS = `
  .lt h2{font-size:22px;margin:0 0 14px} .lt h3{font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--maroon);margin:0 0 10px}
  .lt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin:0 0 16px}
  .lt-box{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 16px}
  .lt-box p{margin:0 0 6px;font-size:14.5px} .lt-muted{color:var(--mute);font-size:13.5px}
  .lt-t{width:100%;border-collapse:collapse;font-size:14px} .lt-t td,.lt-t th{text-align:left;padding:6px 8px;border-top:1px solid var(--line);vertical-align:top} .lt-t th{font-size:12px;color:var(--mute);font-weight:600;border-top:0}
  .lt-off{color:var(--mute);font-style:italic}
  .lt-pp{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
  .lt-p{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 14px;display:grid;gap:6px;font-size:14px}
  .lt-p .h{display:flex;gap:10px;align-items:center} .lt-p .h b{font-size:15px}
  .lt-ph{width:38px;height:38px;border-radius:50%;object-fit:cover;background:#f1e6e8;color:var(--maroon);display:inline-flex;align-items:center;justify-content:center;font-weight:600;flex:none}
  .lt-n{display:flex;gap:10px;flex-wrap:wrap;font-size:13px;color:var(--mute)} .lt-n b{color:var(--text)}
  .lt-p ul{margin:0;padding-left:18px;font-size:13.5px}
  .lt-md{font-size:15px;line-height:1.6;overflow-wrap:anywhere} .lt-md h1,.lt-md h2,.lt-md h3,.lt-md h4{font-size:16px;margin:14px 0 6px;text-transform:none;letter-spacing:0;color:var(--text)}
  .lt-md ul{padding-left:20px;margin:4px 0 8px} .lt-md p{margin:0 0 8px}
  details.lt-doc{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 16px;margin:0 0 12px}
  details.lt-doc summary{cursor:pointer;font-weight:600;font-size:16px}
  `;

  async function load() {
    let file = null;
    for (const url of SOURCES) {
      try { const r = await fetch(url, { cache: "no-store", headers: url.includes("api.github.com") ? { accept: "application/vnd.github.raw+json" } : {} }); if (r.ok) { file = await r.json(); break; } } catch (e) {}
    }
    if (!file) { err = "Not published yet."; return; }
    const k = (() => { try { return localStorage.getItem(KEY_STORE) || sessionStorage.getItem(KEY_STORE); } catch (e) { return null; } })();
    if (!k) { err = "Sign in again."; return; }
    try {
      const key = await crypto.subtle.importKey("raw", b64d(k), "AES-GCM", false, ["decrypt"]);
      data = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64d(file.iv) }, key, b64d(file.ct)))); err = "";
    } catch (e) { err = "It was encrypted with an older portal password; it updates once the publisher has the new one."; }
  }

  // a small markdown reader for the handbook docs: headings, lists, links, bold, paragraphs
  function md(src) {
    const inline = t => esc(t).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    let html = "", list = false;
    for (const line of String(src || "").split("\n")) {
      const h = /^(#{1,4})\s+(.*)$/.exec(line), li = /^\s*[-*]\s+(?:\[[ x]\]\s+)?(.*)$/.exec(line);
      if (li) { if (!list) { html += "<ul>"; list = true; } html += `<li>${inline(li[1])}</li>`; continue; }
      if (list) { html += "</ul>"; list = false; }
      if (h) html += `<h4>${inline(h[2])}</h4>`; else if (line.trim()) html += `<p>${inline(line)}</p>`;
    }
    return html + (list ? "</ul>" : "");
  }
  const face = p => safe(p.photo) ? `<img class="lt-ph" src="${esc(p.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="lt-ph">${esc(initials(p.name))}</span>`;

  function schedule(S) {
    if (!S) return '<p class="lt-muted">No schedule read yet.</p>';
    const slot = (t, x) => x ? `<div class="lt-box"><h3>${t}</h3><p><b>${esc(x.label || "")}</b> ${esc(x.when || "")}</p>${x.room ? `<p class="lt-muted">${esc(x.room)}${safe(x.zoom) ? ` · <a href="${esc(x.zoom)}" target="_blank" rel="noopener">Zoom</a>` : ""}</p>` : ""}${x.note || x.format ? `<p class="lt-muted">${esc(x.note || x.format)}</p>` : ""}</div>` : "";
    const row = r => `<tr><td style="white-space:nowrap">${esc(day(r.date))}</td><td>${r.off ? '<span class="lt-off">no meeting</span>' : esc(r.presenter)}${r.team ? ` <span class="lt-muted">· ${esc(r.team)}</span>` : ""}</td><td>${esc(r.type)}${r.topic ? ` · ${esc(r.topic)}` : ""}${safe(r.slides) ? ` · <a href="${esc(r.slides)}" target="_blank" rel="noopener">slides</a>` : ""}</td><td class="lt-muted">${esc(r.coordinator)}</td></tr>`;
    const coming = (S.coming || []);
    return `<div class="lt-grid">${slot("Group meeting", S.meeting)}${slot("Paper clinic", S.paperClinic)}${slot("1:1s", S.oneOnOne)}</div>
      <div class="lt-box" style="margin-bottom:16px"><h3>Coming meetings${S.semester ? ` · ${esc(S.semester)}` : ""}</h3>${coming.length ? `<table class="lt-t"><thead><tr><th>Date</th><th>Presenter</th><th>What</th><th>Coordinator</th></tr></thead><tbody>${coming.map(row).join("")}</tbody></table>` : '<p class="lt-muted">No meetings scheduled ahead.</p>'}
        ${safe(S.sheet) ? `<p class="lt-muted" style="margin-top:8px"><a href="${esc(S.sheet)}" target="_blank" rel="noopener">The schedule sheet →</a></p>` : ""}</div>
      <div class="lt-grid">
        <div class="lt-box"><h3>Teams</h3>${(S.teams || []).map(t => `<p><b>${esc(t.name)}</b>${t.lead ? ` · lead ${esc(t.lead)}` : ""}<br><span class="lt-muted">${esc((t.members || []).join(", "))}</span></p>`).join("") || '<p class="lt-muted">No teams listed.</p>'}</div>
        <div class="lt-box"><h3>Deadlines</h3>${(S.deadlines || []).map(d => `<p><b>${esc(d.name || d.title || "")}</b> <span class="lt-muted">${esc(day(d.date))}</span></p>`).join("") || '<p class="lt-muted">No deadlines listed.</p>'}</div>
        <div class="lt-box"><h3>Away</h3>${(S.away || []).map(a => `<p>${esc(a.name || a.who || "")} <span class="lt-muted">${esc(day(a.from || a.start))}${a.to || a.end ? " – " + esc(day(a.to || a.end)) : ""}</span></p>`).join("") || '<p class="lt-muted">Nobody away.</p>'}</div>
      </div>`;
  }
  function week(W) {
    if (!W) return '<p class="lt-muted">No activity read yet.</p>';
    const card = p => `<div class="lt-p"><div class="h">${face(p)}<div><b>${esc(p.name)}</b>${p.role ? `<div class="lt-muted">${esc(p.role)}</div>` : ""}</div></div>
      <div class="lt-n">${p.commits ? `<span><b>${p.commits}</b> commits</span>` : ""}${p.prs ? `<span><b>${p.prs}</b> PRs</span>` : ""}${p.issues ? `<span><b>${p.issues}</b> issues</span>` : ""}${p.drive ? `<span><b>${p.drive}</b> Drive edits</span>` : ""}${p.slack ? `<span><b>${p.slack}</b> Slack messages</span>` : ""}</div>
      ${p.repos.length ? `<div class="lt-muted">${p.repos.map(r => `${esc(r.repo)} (${r.n})`).join(" · ")}</div>` : ""}
      ${p.titles.length ? `<ul>${p.titles.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div>`;
    return `<p class="lt-muted" style="margin:0 0 12px">Since the last group meeting (${esc(day(W.since))}) · ${W.people.length} people with activity · GitHub and Drive work, and a count of Slack messages</p>
      <div class="lt-pp">${W.people.map(card).join("") || '<p class="lt-muted">No activity yet.</p>'}</div>`;
  }
  function handbook(H) {
    if (!H) return '<p class="lt-muted">No handbook read yet.</p>';
    const doc = (d, open) => d ? `<details class="lt-doc"${open ? " open" : ""}><summary>${esc(d.title)}</summary><div class="lt-md">${md(d.markdown)}</div>${safe(d.url) ? `<p class="lt-muted"><a href="${esc(d.url)}" target="_blank" rel="noopener">Open in Drive →</a></p>` : ""}</details>` : "";
    const groups = {}; for (const l of H.links || []) (groups[l.group] = groups[l.group] || []).push(l);
    return `<div class="lt-grid">${Object.entries(groups).map(([g, L]) => `<div class="lt-box"><h3>${esc(g)}</h3>${L.map(l => `<p>${safe(l.url) ? `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>` : esc(l.name)}${l.note ? ` <span class="lt-muted">· ${esc(l.note)}</span>` : ""}</p>`).join("")}</div>`).join("")}</div>
      ${doc(H.start, true)}${doc(H.firstReads)}${doc(H.newProject)}`;
  }

  function draw(id) {
    const sec = document.getElementById("tab-" + id); if (!sec) return;
    const title = (TABS.find(t => t[0] === id) || [])[1];
    let body = err && !data ? `<p class="lt-muted">${esc(err)}</p>` : !data ? '<p class="lt-muted">Loading…</p>'
      : id === "schedule" ? schedule(data.schedule) : id === "week" ? week(data.week) : handbook(data.handbook);
    sec.innerHTML = `<div class="lt"><h2>${esc(title)}</h2>${body}</div>`;
  }
  function add(bar, panels) {
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    for (const [id, label] of TABS) {
      const b = document.createElement("button");
      b.type = "button"; b.role = "tab"; b.dataset.tab = id; b.textContent = label;
      b.onclick = () => { location.hash = id; window.MNLPShow(id); };
      bar.appendChild(b);
      const sec = document.createElement("section"); sec.dataset.tab = id; sec.className = "panel"; sec.id = "tab-" + id; panels.appendChild(sec);
    }
  }
  async function start(id) { draw(id); if (!loading) loading = load(); await loading; draw(id); }
  window.MNLPLab = { add, start, ids: TABS.map(t => t[0]) };
})();
