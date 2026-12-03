/*
 * Intern tab: this round's applicants as small tiles (photo, name, one line); a tile opens the applicant with the
 * lab's interview interest (thumbs up / down, with who) and interview reviews, then the application.
 *
 * Data: interns.enc.json on the `lab-status` branch of this repository, a read-only copy of the lab dashboard's intern
 * database (self-workflow lab/lib/interns) that lab/scripts/publish-compute.js writes every couple of minutes,
 * encrypted with the portal key. Members vote and review right here: they pick their name from the lab roster once
 * (kept on this device), and each vote or review goes to the lab dashboard's /api/portal/interns (at the snapshot's
 * labUrl), sealed with the same portal key; the answer, sealed too, is the round as it stands, so the tab updates at
 * once. Voters and reviewers show with their profile photos. Nothing here uses a spreadsheet.
 *
 * Until the first copy is published, the tiles come from the applicant cards in the portal content
 *   <article class="ic-card" data-row="<form row>" data-name="<applicant>"> <div class="ic-head">…</div> … </article>
 * and the content's round table, which repeats the cards, is hidden.
 */
(function () {
  const KEY_STORE = "mnlp-internal-key";
  const REPO = "minnesotanlp/minnesotanlp.github.io", BRANCH = "lab-status", FILE = "interns.enc.json";
  const SOURCES = [
    `https://api.github.com/repos/${REPO}/contents/${FILE}?ref=${BRANCH}`,
    `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${FILE}`,
  ];
  const STATUS = { interviewing: "Interviewing", offered: "Offered", joined: "Joined", declined: "Declined", rejected: "Not moving on", withdrawn: "Withdrawn" };
  const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const get = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const initials = n => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
  const ago = iso => { const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  const when = iso => iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
  const THUMB = d => `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" style="${d ? "transform:rotate(180deg)" : ""}"><path fill="currentColor" d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3a1.5 1.5 0 0 0-.4-1L13.2 1 6.6 7.6A2 2 0 0 0 6 9v10a2 2 0 0 0 2 2h9a2 2 0 0 0 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>`;

  const CSS = `
  .ix-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:0 0 16px;font-size:16px}
  .ix-bar .ix-note{color:var(--mute);font-size:15px}
  .ix-bar select{font:inherit;font-size:15.5px;padding:4px 6px;border:1px solid #ccc;border-radius:6px;margin-left:auto}
  .ix-bar a{color:var(--maroon);font-weight:600}
  .ix-warn{font-size:15.5px;color:#444;background:#fff;border:1px dashed #ccc;border-radius:10px;padding:10px 14px;margin:0 0 16px}
  .ix-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin:0 0 22px}
  .ix-tile{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 12px 12px;cursor:pointer;font:inherit;color:inherit;transition:border-color .15s,box-shadow .15s,transform .15s}
  .ix-tile:hover{border-color:#c9a7ae;box-shadow:0 2px 10px rgba(122,0,25,.08);transform:translateY(-1px)}
  .ix-ph{width:76px;height:76px;border-radius:50%;object-fit:cover;background:#f1e6e8;color:var(--maroon);display:flex;align-items:center;justify-content:center;font-weight:600;font-size:27.5px;flex:none;border:2px solid #fff;box-shadow:0 0 0 1px var(--line)}
  .ix-nm{font-weight:600;font-size:17px;line-height:1.25}
  .ix-sub{color:var(--mute);font-size:14.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.7em}
  .ix-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:14px;margin-top:2px}
  .ix-chip{display:inline-flex;align-items:center;gap:3px;border:1px solid var(--line);border-radius:999px;padding:1px 8px;color:var(--mute)}
  .ix-chip.up{color:var(--ok);border-color:#a8d5ca} .ix-chip.dn{color:var(--err);border-color:#f0b8b2} .ix-chip.st{color:var(--maroon);border-color:#d9b8bf}
  .ix-hidden{display:none!important}
  dialog.ix-dlg{width:min(920px,calc(100vw - 24px));max-height:calc(100vh - 40px);border:0;border-radius:14px;padding:0;box-shadow:0 20px 60px rgba(0,0,0,.25)}
  dialog.ix-dlg::backdrop{background:rgba(30,10,15,.45)}
  .ix-dh{position:sticky;top:0;z-index:2;background:#fff;display:flex;gap:14px;align-items:center;padding:16px 20px;border-bottom:1px solid var(--line)}
  .ix-dh .ix-ph{width:56px;height:56px;font-size:22px}
  .ix-dh h2{margin:0;font-size:23px}
  .ix-dh > div{flex:1;min-width:0}
  .ix-dh .ix-x{background:none;border:1px solid var(--line);border-radius:8px;width:34px;height:34px;font-size:20.5px;cursor:pointer;color:var(--mute);flex:none}
  .ix-act{padding:14px 20px;background:#fffdf6;border-bottom:1px solid var(--line);font-size:16px}
  .ix-act .ix-cnt{display:flex;gap:14px;flex-wrap:wrap;align-items:center}
  .ix-act .ix-cnt span{display:inline-flex;gap:5px;align-items:center}
  .ix-go{display:inline-block;margin-top:10px;background:var(--maroon);color:#fff;text-decoration:none;border-radius:999px;padding:6px 14px;font-weight:600;font-size:16px}
  .ix-go:hover{background:var(--maroon-d)}
  .ix-sec{padding:14px 20px}
  .ix-sec h3{font-size:15px;text-transform:uppercase;letter-spacing:.04em;color:var(--maroon);margin:0 0 10px}
  .ix-rv{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:0 0 10px;font-size:16.5px;background:#fff}
  .ix-rv .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:15.5px}
  .ix-rv .h .d{margin-left:auto;color:var(--mute);font-size:14.5px}
  .ix-rv p{margin:6px 0 0;white-space:pre-line}
  .ix-muted{color:var(--mute);font-size:16px}
  .ix-full{padding:0 20px 20px;overflow-wrap:anywhere}
  .ix-full > article.ic-card{margin:0;border-radius:10px}
  .ix-me{display:inline-flex;gap:6px;align-items:center;font-size:15.5px} .ix-me select{margin-left:0}
  .ix-faces{display:flex;justify-content:center;flex-wrap:wrap;gap:2px;min-height:22px}
  .ix-fc{width:22px;height:22px;border-radius:50%;object-fit:cover;background:#f1e6e8;color:var(--maroon);font-size:11px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 0 0 1px var(--line)}
  .ix-fc.up{box-shadow:0 0 0 1.5px var(--ok)} .ix-fc.dn{box-shadow:0 0 0 1.5px var(--err)}
  .ix-who{display:flex;flex-wrap:wrap;gap:6px 12px;margin:8px 0 0}
  .ix-who span{display:inline-flex;gap:6px;align-items:center;font-size:15.5px}
  .ix-vb{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  .ix-vb button{display:inline-flex;gap:6px;align-items:center;font:inherit;font-size:16px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 14px;cursor:pointer}
  .ix-vb button[aria-pressed="true"]{background:var(--maroon);border-color:var(--maroon);color:#fff}
  .ix-vb button:disabled{opacity:.5;cursor:default}
  .ix-form{display:grid;gap:8px;margin-top:12px} .ix-form textarea{font:inherit;font-size:16px;padding:8px 10px;border:1px solid #ccc;border-radius:8px;min-height:84px}
  .ix-form .r{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap} .ix-form select{font:inherit;font-size:15.5px;padding:4px 6px;border:1px solid #ccc;border-radius:6px}
  .ix-form button{font:inherit;font-weight:600;font-size:16px;background:var(--maroon);color:#fff;border:0;border-radius:999px;padding:6px 16px;cursor:pointer}
  .ix-msg{font-size:15.5px;color:var(--maroon);margin-top:8px}
  .ix-rv .h .ix-fc{width:24px;height:24px}
  .ix-cur h3{font-size:15px;text-transform:uppercase;letter-spacing:.04em;color:var(--maroon);margin:8px 0 10px}
  .ix-cur .ix-tile{cursor:default} .ix-cur .ix-tile:hover{transform:none;box-shadow:none;border-color:var(--line)}
  .ix-full table{border-collapse:collapse} .ix-full td,.ix-full th{border:1px solid var(--line);padding:4px 6px;vertical-align:top}
  `;

  let items = [], meta = null, dlg = null, sec = null, root = null, sortBy = get("mnlp-intern-sort") || "votes";
  let roster = [], me = get("mnlp-intern-me"), busy = false;
  const RECS = ["", "Strong yes", "Yes", "Maybe", "No"];
  const api = () => meta && /^https:\/\//.test(meta.labUrl || "") ? meta.labUrl.replace(/\/$/, "") + "/api/portal/" : "";

  // ---------- writing: sealed with the portal key, answered with the round as it stands ----------
  async function portalKey() {
    const k = (() => { try { return localStorage.getItem(KEY_STORE) || sessionStorage.getItem(KEY_STORE); } catch (e) { return null; } })();
    if (!k) throw new Error("Sign in again.");
    return crypto.subtle.importKey("raw", b64d(k), "AES-GCM", false, ["encrypt", "decrypt"]);
  }
  const b64e = u => btoa(String.fromCharCode(...new Uint8Array(u)));
  async function send(op, extra = {}) {
    if (!api()) throw new Error("Voting is not connected yet.");
    if (!me) throw new Error("Pick your name first.");
    const key = await portalKey(), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify({ op, member: me, ts: Date.now(), ...extra })));
    const r = await fetch(api() + "interns", { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ iv: b64e(iv), ct: b64e(ct) }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "The lab dashboard did not answer (HTTP " + r.status + ").");
    const snap = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64d(j.iv) }, key, b64d(j.ct))));
    take(snap);
  }
  function take(snap) {
    meta = snap;
    items = snap.items.map(a => ({ ...a, photo: a.photo || ghPhoto(a.github), html: a.application_html || "" }));
  }
  async function loadRoster() {
    if (!api()) return;
    try { const r = await fetch(api() + "roster", { cache: "no-store" }); if (r.ok) roster = (await r.json()).members || []; } catch (e) {}
    if (me && !roster.some(p => p.key === me)) me = "";
  }
  const fc = (p, cls = "") => p.photo ? `<img class="ix-fc ${cls}" src="${esc(p.photo)}" alt="" title="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer" data-ini="${esc(initials(p.name))}">`
    : `<span class="ix-fc ${cls}" title="${esc(p.name)}">${esc(initials(p.name))}</span>`;

  // ---------- the database copy ----------
  async function loadSnapshot() {
    let file = null, last = "";
    for (const url of SOURCES) {
      try {
        const r = await fetch(url, { cache: "no-store", headers: url.includes("api.github.com") ? { accept: "application/vnd.github.raw+json" } : {} });
        if (r.status === 404) { last = "none"; continue; }
        if (!r.ok) { last = "HTTP " + r.status; continue; }
        file = await r.json(); break;
      } catch (e) { last = e.message; }
    }
    if (!file) { if (last === "none") return null; throw new Error("Could not reach GitHub (" + last + ")."); }
    const k = (() => { try { return localStorage.getItem(KEY_STORE) || sessionStorage.getItem(KEY_STORE); } catch (e) { return null; } })();
    if (!k) throw new Error("Sign in again to read it.");
    const key = await crypto.subtle.importKey("raw", b64d(k), "AES-GCM", false, ["decrypt"]);
    try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64d(file.iv) }, key, b64d(file.ct)))); }
    catch (e) { throw new Error("It was encrypted with an older portal password; it updates once the publisher has the new one."); }
  }

  // ---------- the portal content's cards (before the first copy) ----------
  function photoOf(card) {
    const img = card.querySelector("img[src]");
    if (img) return img.getAttribute("src");
    for (const a of card.querySelectorAll('a[href*="github.com/"]')) {
      const m = a.getAttribute("href").match(/^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/?(?:[?#].*)?$/);
      if (m && !/^(orgs|features|about|topics|sponsors|settings)$/i.test(m[1])) return `https://github.com/${m[1]}.png?size=200`;
    }
    return "";
  }
  function subOf(card, name) {
    const head = card.querySelector(".ic-head");
    let t = (head ? head.textContent : card.textContent).replace(/\s+/g, " ").trim();
    if (name && t.startsWith(name)) t = t.slice(name.length);
    return t.replace(/^[\s·|,–—:-]+/, "").slice(0, 140);
  }
  const ghPhoto = u => { const m = /^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})\/?$/.exec(u || ""); return m ? `https://github.com/${m[1]}.png?size=200` : ""; };

  const face = (c, cls = "ix-ph") => c.photo ? `<img class="${cls}" src="${esc(c.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-ini="${esc(initials(c.name))}">` : `<span class="${cls}">${esc(initials(c.name))}</span>`;
  function fixFaces(el) {
    el.querySelectorAll("img.ix-ph, img.ix-fc").forEach(img => img.addEventListener("error", () => {
      const s = document.createElement("span"); s.className = img.className; s.title = img.title; s.textContent = img.dataset.ini || "?"; img.replaceWith(s);
    }, { once: true }));
  }

  function sorted() {
    const it = [...items];
    if (sortBy === "name") it.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === "votes" && meta) it.sort((a, b) => (b.votes.up - b.votes.down) - (a.votes.up - a.votes.down) || b.reviews.length - a.reviews.length || a.name.localeCompare(b.name));
    return it;
  }
  function draw(note) {
    const live = !!meta;
    const pick = live && roster.length ? `<label class="ix-me">You are <select data-me aria-label="You are"><option value="">Pick your name…</option>${roster.map(p => `<option value="${esc(p.key)}"${p.key === me ? " selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>` : "";
    root.innerHTML = `<div class="ix-bar"><span class="ix-note">${items.length} applicant${items.length === 1 ? "" : "s"}${live ? ` · ${esc(meta.round)} · updated ${esc(ago(meta.at))}` : ""} · open one to vote, review and read the application</span>
        ${pick}
        <select data-sort aria-label="Sort">${live ? '<option value="votes">Most interest</option>' : '<option value="form">Form order</option>'}<option value="name">Name</option></select></div>
      ${note ? `<p class="ix-warn">${esc(note)}</p>` : ""}
      <div class="ix-grid">${sorted().map(c => `<button type="button" class="ix-tile" data-id="${esc(c.id)}" title="Open ${esc(c.name)}">${face(c)}
        <span class="ix-nm">${esc(c.name)}</span><span class="ix-sub">${esc(c.headline)}</span>
        ${live ? `<span class="ix-chips">${STATUS[c.status] ? `<span class="ix-chip st">${esc(STATUS[c.status])}</span>` : ""}<span class="ix-chip up">${THUMB(false)} ${c.votes.up}</span><span class="ix-chip dn">${THUMB(true)} ${c.votes.down}</span><span class="ix-chip">✎ ${c.reviews.length}</span></span>
        <span class="ix-faces">${c.votes.voters.map(v => fc(v, v.vote === "up" ? "up" : "dn")).join("")}</span>` : ""}</button>`).join("")}</div>
      ${live && (meta.joined || []).length ? `<section class="ix-cur"><h3>Current interns · ${meta.joined.length}</h3><div class="ix-grid">${meta.joined.map(j => `<div class="ix-tile">${face({ name: j.name, photo: j.photo || ghPhoto(j.github) })}<span class="ix-nm">${esc(j.name)}</span>${j.headline ? `<span class="ix-sub">${esc(j.headline)}</span>` : ""}${j.setup && j.setup.total ? `<span class="ix-chip${j.setup.done === j.setup.total ? " up" : ""}">setup ${j.setup.done}/${j.setup.total}</span>` : ""}</div>`).join("")}</div></section>` : ""}`;
    const sel = root.querySelector("[data-sort]");
    if (![...sel.options].some(o => o.value === sortBy)) sortBy = sel.options[0].value;
    sel.value = sortBy;
    sel.addEventListener("change", e => { sortBy = e.target.value; put("mnlp-intern-sort", sortBy); draw(note); });
    const who = root.querySelector("[data-me]");
    if (who) who.addEventListener("change", async e => { me = e.target.value; put("mnlp-intern-me", me); if (me) { try { await send("read"); } catch (err) { return draw(err.message); } } draw(); });
    root.querySelectorAll(".ix-tile").forEach(b => b.addEventListener("click", () => open(items.find(c => c.id === b.dataset.id))));
    fixFaces(root);
  }

  let shown = null;   // the applicant in the dialog: a borrowed content card goes back to the store on close
  function open(c) {
    if (!c) return;
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.className = "ix-dlg"; document.body.appendChild(dlg);
      dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("close", () => { if (shown && shown.card && shown.home) shown.home.appendChild(shown.card); shown = null; });
    }
    if (shown && shown.card && shown.home) shown.home.appendChild(shown.card);
    shown = c;
    const live = !!meta, can = live && !!api(), mine = (c.votes && c.votes.mine) || "";
    const who = v => (c.votes ? c.votes.voters : []).filter(x => x.vote === v).map(x => `<span>${fc(x, v === "up" ? "up" : "dn")}${esc(x.name)}</span>`).join("");
    dlg.innerHTML = `<div class="ix-dh">${face(c)}<div><h2>${esc(c.name)}</h2><div class="ix-muted">${esc(c.headline)}</div></div><button type="button" class="ix-x" aria-label="Close">×</button></div>
      <div class="ix-act">${live ? `<div class="ix-cnt">${STATUS[c.status] ? `<span class="ix-chip st">${esc(STATUS[c.status])}</span>` : ""}
          <span>${THUMB(false)} <b>${c.votes.up}</b> interested</span><span>${THUMB(true)} <b>${c.votes.down}</b> not for them</span></div>
          ${c.votes.voters.length ? `<div class="ix-who">${who("up")}${who("down")}</div>` : ""}
          ${can ? (me ? `<div class="ix-vb"><button type="button" data-v="up" aria-pressed="${mine === "up"}">${THUMB(false)} Interested in interviewing</button><button type="button" data-v="down" aria-pressed="${mine === "down"}">${THUMB(true)} Not for me</button></div>`
                      : '<div class="ix-msg">Pick your name at the top of the Intern tab to vote and review.</div>')
                : '<div class="ix-muted">Voting is not connected yet.</div>'}
          <div class="ix-msg" data-msg></div>`
        : '<div class="ix-muted">Interest and reviews appear here once the lab dashboard publishes them. Vote and review on its Interns page.</div>'}</div>
      ${live ? `<div class="ix-sec"><h3>Reviews (${c.reviews.length})</h3>${c.reviews.length ? c.reviews.map(r => `<div class="ix-rv"><div class="h">${fc(r)}<b>${esc(r.name)}</b>${r.rec ? `<span class="ix-chip">${esc(r.rec)}</span>` : ""}<span class="d">${esc(when(r.at))}</span></div><p>${esc(r.text)}</p></div>`).join("") : '<p class="ix-muted">No reviews yet.</p>'}
        ${can && me ? `<form class="ix-form" data-form><textarea required placeholder="After the interview: what stood out, concerns, fit with a project…"></textarea><div class="r"><select aria-label="Recommendation">${RECS.map(r => `<option value="${esc(r)}">${r ? esc(r) : "Recommendation (optional)"}</option>`).join("")}</select><button type="submit">Add review</button></div></form>` : ""}</div>` : ""}
      <div class="ix-sec"><h3>Application</h3></div><div class="ix-full"></div>`;
    const full = dlg.querySelector(".ix-full");
    if (c.html != null) full.innerHTML = c.html || '<p class="ix-muted">No application text.</p>';   // allowlisted by the dashboard (lib/interns sanitize)
    else if (c.card) full.appendChild(c.card);
    dlg.querySelector(".ix-x").addEventListener("click", () => dlg.close());
    const act = async (fn, done) => {
      if (busy) return; busy = true; dlg.querySelectorAll(".ix-vb button, .ix-form button").forEach(b => b.disabled = true);
      try { await fn(); draw(); open(items.find(x => x.id === c.id)); const m = dlg.querySelector("[data-msg]"); if (m && done) m.textContent = done; }
      catch (e) { const m = dlg.querySelector("[data-msg]"); if (m) m.textContent = e.message; dlg.querySelectorAll(".ix-vb button, .ix-form button").forEach(b => b.disabled = false); }
      finally { busy = false; }
    };
    dlg.querySelectorAll("[data-v]").forEach(b => b.addEventListener("click", () => act(() => send("vote", { applicant: c.id, vote: mine === b.dataset.v ? "none" : b.dataset.v }), "Saved.")));
    const form = dlg.querySelector("[data-form]");
    if (form) form.addEventListener("submit", e => { e.preventDefault(); act(() => send("review", { applicant: c.id, text: form.querySelector("textarea").value, rec: form.querySelector("select").value }), "Review saved."); });
    fixFaces(dlg);
    if (!dlg.open) dlg.showModal();
  }

  async function enhance(panels) {
    const cards = [...panels.querySelectorAll("article.ic-card[data-row]")];
    sec = (cards[0] && cards[0].closest("#panels > section")) || panels.querySelector('section[data-tab="intern"]');
    if (!sec) return;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    // the content's own pieces: cards go to a hidden store (a dialog borrows one), and the round table, which
    // lists the same applicants again, is hidden
    const store = document.createElement("div"); store.className = "ix-hidden"; store.hidden = true;
    items = cards.map(card => {
      card.querySelectorAll(".rv-bar").forEach(x => x.remove());
      const name = card.dataset.name || (card.querySelector(".ic-head") || card).textContent.trim().split("\n")[0];
      return { id: card.dataset.row, name, headline: subOf(card, name), photo: photoOf(card), card, home: store };
    });
    root = document.createElement("div"); root.className = "ix-root";
    if (cards[0]) cards[0].parentNode.insertBefore(root, cards[0]); else sec.prepend(root);   // where the cards were
    cards.forEach(card => store.appendChild(card));
    sec.querySelectorAll("table").forEach(t => t.classList.add("ix-hidden"));
    sec.appendChild(store);
    draw();
    try {
      const snap = await loadSnapshot();
      if (!snap) return;
      take(snap);
      await loadRoster();
      if (me) { try { await send("read"); } catch (e) {} }   // the live round, with this member's own votes
      // the database is the source now: the content's intern section below the tiles is not needed
      sec.prepend(root);
      [...sec.children].forEach(el => { if (el !== root) el.classList.add("ix-hidden"); });
      draw();
    } catch (e) { draw("Interest and reviews did not load: " + e.message); }
  }

  window.MNLP = { enhance };
})();
