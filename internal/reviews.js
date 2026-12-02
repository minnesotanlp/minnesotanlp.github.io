/*
 * Intern tab: applicants as small cards (photo, name, one line); a card opens the full application with
 * interview interest (thumbs up / down) and interview reviews, written and read right there.
 *
 * The portal content (decrypted in index.html) carries the applicant cards and the lab's interview sheet:
 *   <div hidden data-results-sheet="<spreadsheet id>" data-interest-gid="1" data-reviews-gid="2"></div>
 *   <article class="ic-card" data-row="<form row>" data-name="<applicant>"> <div class="ic-head">…</div> … </article>
 *
 * Votes and reviews go to a small Apps Script web app (tools/intern-votes.gs) that keeps them in the same sheet
 * (tabs "Portal votes" and "Portal reviews"). Its URL is in intern-api.js; requests carry a key derived from the
 * portal key, so only people who can sign in can read or write. Until the script is deployed, the buttons open
 * the sheet instead, as before.
 */
(function () {
  const KEY_STORE = "mnlp-internal-key", ME = "mnlp-me";
  const RECS = ["Strong yes", "Yes", "Maybe", "No"];
  const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const get = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const api = () => (window.MNLP_INTERN_API || "").trim();
  const initials = n => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
  const THUMB = d => `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="${d ? "transform:rotate(180deg)" : ""}"><path fill="currentColor" d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3a1.5 1.5 0 0 0-.4-1L13.2 1 6.6 7.6A2 2 0 0 0 6 9v10a2 2 0 0 0 2 2h9a2 2 0 0 0 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>`;

  const CSS = `
  .ix-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:0 0 16px;font-size:14px}
  .ix-bar input{font:inherit;font-size:14px;padding:5px 9px;border:1px solid #ccc;border-radius:6px;min-width:200px}
  .ix-bar .ix-note{color:var(--mute);font-size:13px}
  .ix-bar select{font:inherit;font-size:13.5px;padding:4px 6px;border:1px solid #ccc;border-radius:6px;margin-left:auto}
  .ix-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin:0 0 22px}
  .ix-tile{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 12px 12px;cursor:pointer;font:inherit;color:inherit;transition:border-color .15s,box-shadow .15s,transform .15s}
  .ix-tile:hover{border-color:#c9a7ae;box-shadow:0 2px 10px rgba(122,0,25,.08);transform:translateY(-1px)}
  .ix-ph{width:76px;height:76px;border-radius:50%;object-fit:cover;background:#f1e6e8;color:var(--maroon);display:flex;align-items:center;justify-content:center;font-weight:600;font-size:24px;flex:none;border:2px solid #fff;box-shadow:0 0 0 1px var(--line)}
  .ix-nm{font-weight:600;font-size:15px;line-height:1.25}
  .ix-sub{color:var(--mute);font-size:12.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.7em}
  .ix-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:12px;margin-top:2px}
  .ix-chip{display:inline-flex;align-items:center;gap:3px;border:1px solid var(--line);border-radius:999px;padding:1px 8px;color:var(--mute)}
  .ix-chip.up{color:var(--ok);border-color:#a8d5ca} .ix-chip.dn{color:var(--err);border-color:#f0b8b2} .ix-chip.me{background:#fff8e1;border-color:#f3d77a;color:#7a5b00}
  .ix-hidden{display:none!important}
  dialog.ix-dlg{width:min(920px,calc(100vw - 24px));max-height:calc(100vh - 40px);border:0;border-radius:14px;padding:0;box-shadow:0 20px 60px rgba(0,0,0,.25)}
  dialog.ix-dlg::backdrop{background:rgba(30,10,15,.45)}
  .ix-dh{position:sticky;top:0;z-index:2;background:#fff;display:flex;gap:14px;align-items:center;padding:16px 20px;border-bottom:1px solid var(--line)}
  .ix-dh .ix-ph{width:56px;height:56px;font-size:19px}
  .ix-dh h2{margin:0;font-size:20px}
  .ix-dh .ix-x{margin-left:auto;background:none;border:1px solid var(--line);border-radius:8px;width:34px;height:34px;font-size:18px;cursor:pointer;color:var(--mute)}
  .ix-act{padding:14px 20px;background:#fffdf6;border-bottom:1px solid var(--line)}
  .ix-votes{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .ix-vb{text-decoration:none;display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #ccc;border-radius:999px;padding:6px 14px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;color:var(--text)}
  .ix-vb.up.on{background:var(--ok);border-color:var(--ok);color:#fff} .ix-vb.dn.on{background:var(--err);border-color:var(--err);color:#fff}
  .ix-vb[disabled]{opacity:.6;cursor:wait}
  .ix-who{font-size:13.5px;color:#444;margin-top:8px}
  .ix-who b{font-weight:600}
  .ix-msg{color:var(--err);font-size:13.5px;margin-top:6px}
  .ix-sec{padding:14px 20px}
  .ix-sec h3{font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--maroon);margin:0 0 10px}
  .ix-rv{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:0 0 10px;font-size:14.5px;background:#fff}
  .ix-rv .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13.5px}
  .ix-rv .h .d{margin-left:auto;color:var(--mute);font-size:12.5px}
  .ix-rv p{margin:6px 0 0;white-space:pre-line}
  .ix-form{display:grid;gap:8px;margin-top:6px}
  .ix-form textarea{font:inherit;font-size:14.5px;padding:8px 10px;border:1px solid #ccc;border-radius:8px;min-height:90px;resize:vertical}
  .ix-form .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .ix-form select{font:inherit;font-size:14px;padding:5px 8px;border:1px solid #ccc;border-radius:6px}
  .ix-form button{background:var(--maroon);color:#fff;border:0;border-radius:6px;padding:7px 16px;font-size:14px;font-weight:600;cursor:pointer}
  .ix-form button[disabled]{opacity:.6;cursor:wait}
  .ix-full{padding:0 20px 20px}
  .ix-full > article.ic-card{margin:0;border-radius:10px}
  .ix-setup{font-size:13.5px;color:#444;background:#fff;border:1px dashed #ccc;border-radius:10px;padding:10px 14px;margin:0 0 16px}
  .ix-setup summary{cursor:pointer;font-weight:600;color:var(--maroon)}
  .ix-setup ol{margin:8px 0 4px 18px;padding:0}
  .ix-setup code{background:#f3f2ef;padding:1px 5px;border-radius:4px;word-break:break-all}
  `;

  let state = { votes: {}, reviews: {} }, cfg = null, sheetBase = "", cards = [], dlg = null, current = null, sortBy = get("mnlp-intern-sort") || "form";

  async function secret() {
    const k = (() => { try { return localStorage.getItem(KEY_STORE) || sessionStorage.getItem(KEY_STORE); } catch (e) { return null; } })();
    if (!k) throw new Error("Sign in again first.");
    const key = await crypto.subtle.importKey("raw", b64d(k), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("mnlp-intern-votes-v1"));
    return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
  }

  async function call(body) {
    // text/plain keeps this a "simple" request, which an Apps Script web app accepts from another origin
    const r = await fetch(api(), { method: "POST", headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...body, secret: await secret() }) });
    const d = await r.json();
    if (!d.ok) throw new Error(d.error || "The interview sheet did not answer.");
    state = { votes: d.votes || {}, reviews: d.reviews || {} };
    return d;
  }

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
  const face = (c, cls = "ix-ph") => c.photo ? `<img class="${cls}" src="${esc(c.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-ini="${esc(initials(c.name))}">` : `<span class="${cls}">${esc(initials(c.name))}</span>`;
  // a photo that does not load becomes the initials
  function fixFaces(root) {
    root.querySelectorAll("img.ix-ph").forEach(img => img.addEventListener("error", () => {
      const s = document.createElement("span"); s.className = "ix-ph"; s.textContent = img.dataset.ini || "?"; img.replaceWith(s);
    }, { once: true }));
  }

  const votesFor = c => state.votes[c.row] || {};   // { member: "up" | "down" }
  const reviewsFor = c => state.reviews[c.row] || [];
  function tally(c) {
    const v = votesFor(c), up = Object.keys(v).filter(k => v[k] === "up"), dn = Object.keys(v).filter(k => v[k] === "down");
    return { up, dn, mine: v[get(ME)] || "" };
  }

  function tileHtml(c) {
    const t = tally(c), n = reviewsFor(c).length;
    return `${face(c)}<div class="ix-nm">${esc(c.name)}</div><div class="ix-sub">${esc(c.sub)}</div>
      <div class="ix-chips">${t.up.length ? `<span class="ix-chip up">${THUMB(false)} ${t.up.length}</span>` : ""}${t.dn.length ? `<span class="ix-chip dn">${THUMB(true)} ${t.dn.length}</span>` : ""}${n ? `<span class="ix-chip">${n} review${n === 1 ? "" : "s"}</span>` : ""}${t.mine ? '<span class="ix-chip me">you voted</span>' : ""}${!t.up.length && !t.dn.length && !n ? '<span class="ix-chip">no votes yet</span>' : ""}</div>`;
  }
  function drawTiles() {
    for (const c of cards) c.tile.innerHTML = tileHtml(c);
    // order inside each grid
    const score = c => { const t = tally(c); return t.up.length - t.dn.length; };
    const grids = new Set(cards.map(c => c.grid));
    for (const g of grids) {
      const list = cards.filter(c => c.grid === g);
      const sorted = sortBy === "votes" ? [...list].sort((a, b) => score(b) - score(a) || a.i - b.i) : sortBy === "name" ? [...list].sort((a, b) => a.name.localeCompare(b.name)) : [...list].sort((a, b) => a.i - b.i);
      sorted.forEach(c => g.appendChild(c.tile));
    }
    cards.forEach(c => fixFaces(c.tile));
  }

  function sheetLink(gid) { return sheetBase ? sheetBase + "#gid=" + encodeURIComponent(gid) : ""; }

  function dialogHtml(c) {
    const t = tally(c), rv = reviewsFor(c), me = get(ME), live = !!api();
    const names = l => l.length ? l.map(esc).join(", ") : "nobody yet";
    const votes = live ? `<div class="ix-votes">
          <button type="button" class="ix-vb up${t.mine === "up" ? " on" : ""}" data-vote="up">${THUMB(false)} Interested in interviewing</button>
          <button type="button" class="ix-vb dn${t.mine === "down" ? " on" : ""}" data-vote="down">${THUMB(true)} Not for me</button>
          ${me ? `<span class="ix-note" style="color:var(--mute);font-size:13px">as <b>${esc(me)}</b></span>` : ""}</div>
        <div class="ix-who"><span style="color:var(--ok)">${THUMB(false)}</span> <b>${t.up.length}</b> ${names(t.up)} &nbsp; · &nbsp; <span style="color:var(--err)">${THUMB(true)}</span> <b>${t.dn.length}</b> ${names(t.dn)}</div>`
      : `<div class="ix-votes">${sheetLink(cfg && cfg.interestGid) ? `<a class="ix-vb up" href="${esc(sheetLink(cfg.interestGid))}" target="_blank" rel="noopener">${THUMB(false)} Interested · open the sheet</a>` : ""}
          <span class="ix-note" style="color:var(--mute);font-size:13px">In-page votes start once the lab's interview script is connected (see Setup above the cards).</span></div>`;
    const reviews = rv.length ? rv.map(r => `<div class="ix-rv"><div class="h"><b>${esc(r.reviewer)}</b>${r.rec ? `<span class="rv-rec rv-${esc(r.rec.toLowerCase().replace(/\s+/g, ""))}">${esc(r.rec)}</span>` : ""}<span class="d">${esc((r.submitted || "").slice(0, 10))}</span></div><p>${esc(r.text)}</p></div>`).join("")
      : '<p style="color:var(--mute);font-size:14px;margin:0 0 8px">No reviews yet.</p>';
    const form = live ? `<form class="ix-form" data-review>
          <textarea name="text" placeholder="How did the interview go? Strengths, concerns, a project or mentor that fits." required maxlength="5000"></textarea>
          <div class="row"><select name="rec"><option value="">Recommendation (optional)</option>${RECS.map(x => `<option>${x}</option>`).join("")}</select><button type="submit">Post review</button><span class="ix-note" style="color:var(--mute);font-size:12.5px">Visible to everyone who signs in.</span></div></form>`
      : sheetLink(cfg && cfg.reviewsGid) ? `<a class="rv-int" href="${esc(sheetLink(cfg.reviewsGid))}" target="_blank" rel="noopener">Write a review in the sheet</a>` : "";
    return `<div class="ix-dh">${face(c)}<div><h2>${esc(c.name)}</h2><div style="color:var(--mute);font-size:13.5px">${esc(c.sub)}</div></div><button type="button" class="ix-x" data-close aria-label="Close">×</button></div>
      <div class="ix-act">${votes}<div class="ix-msg" data-msg></div></div>
      <div class="ix-sec"><h3>Interview reviews · ${rv.length}</h3>${reviews}${form}</div>
      <div class="ix-sec" style="padding-bottom:6px"><h3>Application</h3></div>
      <div class="ix-full" data-full></div>`;
  }

  function open(c) {
    current = c;
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.className = "ix-dlg"; document.body.appendChild(dlg);
      dlg.addEventListener("close", () => { if (current) current.home.appendChild(current.card); current = null; drawTiles(); });
      dlg.addEventListener("click", onDialogClick);
      dlg.addEventListener("submit", onReview);
    }
    render();
    dlg.showModal();
    dlg.scrollTop = 0;
  }
  function render() {
    if (!dlg || !current) return;
    if (current.card.parentNode && dlg.contains(current.card)) current.home.appendChild(current.card);
    dlg.innerHTML = dialogHtml(current);
    dlg.querySelector("[data-full]").appendChild(current.card);
    fixFaces(dlg);
  }
  function msg(t) { const m = dlg && dlg.querySelector("[data-msg]"); if (m) m.textContent = t || ""; }

  function askName() {
    let me = get(ME);
    if (me) return me;
    me = (prompt("Your name, as lab members know you (shown next to your votes and reviews):") || "").replace(/\s+/g, " ").trim();
    if (me) { put(ME, me); const i = document.querySelector("[data-me]"); if (i) i.value = me; }
    return me;
  }

  async function onDialogClick(e) {
    if (e.target === dlg || e.target.closest("[data-close]")) { dlg.close(); return; }
    const b = e.target.closest("[data-vote]");
    if (!b || !current) return;
    const me = askName(); if (!me) return;
    const want = tally(current).mine === b.dataset.vote ? "none" : b.dataset.vote;
    dlg.querySelectorAll("[data-vote]").forEach(x => x.disabled = true); msg("");
    try { await call({ action: "vote", row: current.row, applicant: current.name, name: me, vote: want }); render(); }
    catch (err) { msg(err.message); dlg.querySelectorAll("[data-vote]").forEach(x => x.disabled = false); }
  }
  async function onReview(e) {
    const f = e.target.closest("form[data-review]"); if (!f || !current) return;
    e.preventDefault();
    const me = askName(); if (!me) return;
    const text = f.text.value.trim(); if (!text) return;
    f.querySelector("button").disabled = true; msg("");
    try { await call({ action: "review", row: current.row, applicant: current.name, name: me, review: { text, rec: f.rec.value } }); render(); }
    catch (err) { msg(err.message); f.querySelector("button").disabled = false; }
  }

  async function setupBox() {
    const box = document.createElement("details"); box.className = "ix-setup";
    let key = ""; try { key = await secret(); } catch (e) {}
    box.innerHTML = `<summary>Setup: turn on in-page votes and reviews (DK, once)</summary>
      <ol><li>Open <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com → New project</a>, paste <a href="https://github.com/minnesotanlp/minnesotanlp.github.io/blob/main/tools/intern-votes.gs" target="_blank" rel="noopener">tools/intern-votes.gs</a>, save.</li>
      <li>Project Settings → Script properties: <code>SHEET_ID</code> = ${cfg && cfg.sheet ? `<code>${esc(cfg.sheet)}</code> (the interview sheet)` : "the interview sheet's ID"}, <code>SECRET</code> = <code>${esc(key || "sign in again to see it")}</code></li>
      <li>Deploy → New deployment → Web app · Execute as <b>Me</b> · Who has access <b>Anyone</b>. Copy the Web app URL into <code>internal/intern-api.js</code> (or send it to Claude).</li></ol>
      <div style="color:var(--mute)">The key changes when the portal password changes; update <code>SECRET</code> then. Votes and reviews land in the sheet's "Portal votes" and "Portal reviews" tabs; each new review is emailed to the account that deployed the script.</div>`;
    return box;
  }

  async function enhance(panels) {
    const all = [...panels.querySelectorAll("article.ic-card[data-row]")];
    if (!all.length) return;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const c0 = panels.querySelector("[data-results-sheet]");
    cfg = c0 && c0.dataset.resultsSheet ? { sheet: c0.dataset.resultsSheet, interestGid: c0.dataset.interestGid || "1", reviewsGid: c0.dataset.reviewsGid || "2" } : null;
    sheetBase = cfg ? "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(cfg.sheet) + "/edit" : "";
    const store = document.createElement("div"); store.className = "ix-hidden"; store.hidden = true;
    const grids = new Map();
    all.forEach((card, i) => {
      card.querySelectorAll(".rv-bar").forEach(x => x.remove());
      const parent = card.parentNode;
      let grid = grids.get(parent);
      if (!grid) { grid = document.createElement("div"); grid.className = "ix-grid"; parent.insertBefore(grid, card); grids.set(parent, grid); }
      const name = card.dataset.name || (card.querySelector(".ic-head") || card).textContent.trim().split("\n")[0];
      const c = { i, card, row: card.dataset.row, name, sub: subOf(card, name), photo: photoOf(card), grid, home: store };
      c.tile = document.createElement("button"); c.tile.type = "button"; c.tile.className = "ix-tile"; c.tile.title = "Open " + name;
      c.tile.addEventListener("click", () => open(c));
      cards.push(c);
    });
    all.forEach(card => store.appendChild(card));
    const first = [...grids.values()][0];
    first.parentNode.appendChild(store);

    // who you are, and how to sort
    const bar = document.createElement("div"); bar.className = "ix-bar";
    bar.innerHTML = `<label>You are <input data-me list="ix-people" placeholder="your name" value="${esc(get(ME))}"></label><datalist id="ix-people"></datalist>
      <span class="ix-note">${cards.length} applicants · open a card for the full application, interest and reviews</span>
      <select data-sort aria-label="Sort"><option value="form">Form order</option><option value="votes">Most interest</option><option value="name">Name</option></select>`;
    first.parentNode.insertBefore(bar, first);
    bar.querySelector("[data-sort]").value = sortBy;
    bar.querySelector("[data-sort]").addEventListener("change", e => { sortBy = e.target.value; put("mnlp-intern-sort", sortBy); drawTiles(); });
    bar.querySelector("[data-me]").addEventListener("change", e => put(ME, e.target.value.replace(/\s+/g, " ").trim()));
    // names for the picker: everyone on the lab atlas
    const s = document.createElement("script"); s.src = "atlas/projects.js";
    s.onload = () => { const names = new Set(); for (const p of (window.ATLAS && window.ATLAS.projects) || []) for (const x of p.people || []) if (x.n) names.add(x.n); bar.querySelector("#ix-people").innerHTML = [...names].sort().map(n => `<option value="${esc(n)}">`).join(""); };
    document.head.appendChild(s);

    if (!api()) first.parentNode.insertBefore(await setupBox(), first);
    drawTiles();
    if (api()) {
      try { await call({ action: "state" }); drawTiles(); }
      catch (e) { const w = document.createElement("p"); w.className = "ix-setup"; w.textContent = "Votes and reviews did not load: " + e.message; first.parentNode.insertBefore(w, first); }
    }
  }

  window.MNLP = { enhance };
})();
