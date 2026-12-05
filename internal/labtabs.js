/*
 * Handbook tab. Data: lab.enc.json on the `lab-status` branch, written every couple of minutes by
 * self-workflow's lab/scripts/publish-compute.js (lib/portal_lab) and encrypted with the portal key.
 *   Handbook:  Start here, First reads and Starting a new project (from the lab Drive), and the key links.
 */
(function () {
  const KEY_STORE = "mnlp-internal-key";
  const REPO = "minnesotanlp/minnesotanlp.github.io", BRANCH = "lab-status", FILE = "lab.enc.json";
  const SOURCES = [`https://api.github.com/repos/${REPO}/contents/${FILE}?ref=${BRANCH}`, `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${FILE}`];
  const TABS = [["handbook", "Handbook"]];
  const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safe = u => /^https:\/\//.test(u || "") ? u : "";
  let data = null, err = "", loading = null;

  const CSS = `
  .lt h2{font-size:25.5px;margin:0 0 14px} .lt h3{font-size:15px;text-transform:uppercase;letter-spacing:.04em;color:var(--maroon);margin:0 0 10px}
  .lt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin:0 0 16px}
  .lt-box{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 16px}
  .lt-box p{margin:0 0 6px;font-size:16.5px} .lt-muted{color:var(--mute);font-size:15.5px}
  .lt-md{font-size:17px;line-height:1.6;overflow-wrap:anywhere} .lt-md h1,.lt-md h2,.lt-md h3,.lt-md h4{font-size:18.5px;margin:14px 0 6px;text-transform:none;letter-spacing:0;color:var(--text)}
  .lt-md ul,.lt-md ol{padding-left:22px;margin:4px 0 8px} .lt-md p{margin:0 0 8px}
  .lt-md table{width:100%;border-collapse:collapse;font-size:16px;margin:4px 0 12px} .lt-md td,.lt-md th{text-align:left;padding:6px 8px;border-top:1px solid var(--line);vertical-align:top} .lt-md th{font-weight:600;border-top:0} .lt-md hr{border:0;border-top:1px solid var(--line);margin:12px 0}
  details.lt-doc{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px 16px;margin:0 0 12px}
  details.lt-doc summary{cursor:pointer;font-weight:600;font-size:18.5px}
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

  // a small markdown reader for the handbook docs (Google Drive's markdown export): headings, lists, tables,
  // links, bold, italics, backslash escapes, paragraphs. Drive quotes some blocks with "> "; they read as plain text.
  function md(src) {
    const keep = [];   // backslash-escaped characters (\< \& \_ ...) are shown as they are
    const inline = t => esc(String(t).replace(/\\([\\`*_{}\[\]()#+\-.!<>&|~])/g, (m, c) => `\u0000${keep.push(c) - 1}\u0001`))
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*\s][^*]*)\*/g, "<i>$1</i>")
      .replace(/\[([^\]]+)\]\(((?:https:\/\/|mailto:)[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\u0000(\d+)\u0001/g, (m, i) => esc(keep[i]));
    let html = "", open = "", rows = [];
    const to = kind => {   // close the open block unless the next line continues it
      if (open === kind) return;
      if (open === "table") { html += `<table>${rows.join("")}</table>`; rows = []; } else if (open) html += `</${open}>`;
      if (kind && kind !== "table") html += `<${kind}>`;
      open = kind;
    };
    for (const raw of String(src || "").split("\n")) {
      const line = raw.replace(/^\s*>\s?/, "");
      const h = /^(#{1,4})\s+(.*)$/.exec(line), ul = /^\s*[-*]\s+(?:\[[ x]\]\s+)?(.*)$/.exec(line),
        ol = /^\s*\d+[.)]\s+(.*)$/.exec(line), tr = /^\s*\|(.*)\|\s*$/.exec(line);
      if (tr) {
        to("table");
        if (!/^[\s|:-]+$/.test(tr[1])) { const c = rows.length ? "td" : "th"; rows.push(`<tr>${tr[1].split(/(?<!\\)\|/).map(x => `<${c}>${inline(x.trim())}</${c}>`).join("")}</tr>`); }
        continue;
      }
      if (ul) { to("ul"); html += `<li>${inline(ul[1])}</li>`; continue; }
      if (ol) { to("ol"); html += `<li>${inline(ol[1])}</li>`; continue; }
      to("");
      if (/^\s*-{3,}\s*$/.test(line)) html += "<hr>";
      else if (h) html += `<h4>${inline(h[2])}</h4>`; else if (line.trim()) html += `<p>${inline(line)}</p>`;
    }
    to("");
    return html;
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
      : handbook(data.handbook);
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
