/*
 * Lab-member name, "interested in interviewing" and interview reviews for the Intern tab.
 *
 * The portal content (decrypted in index.html) carries the backend address and its secret in
 *   <div hidden data-reviews-api="https://script.google.com/.../exec" data-reviews-secret="..."></div>
 * The backend is a Google Apps Script bound to the applicant spreadsheet: tools/intern-reviews.gs.
 * Each card is <article class="ic-card" data-row="<sheet row>" data-name="<applicant>">.
 *
 * The name is chosen at sign-in and is not verified: anyone with the portal password can pick any name.
 */
(function () {
  const MEMBERS_URL = "https://dykang.github.io/assets/members.json";
  const NAME_KEY = "mnlp-internal-name";
  const OTHER = "__other";
  const RECS = ["Strong yes", "Yes", "Maybe", "No"];

  // ---------- name ----------
  function store() { try { return localStorage.getItem(NAME_KEY) ? localStorage : sessionStorage; } catch (e) { return null; } }
  function getName() { try { return (store() || {}).getItem ? store().getItem(NAME_KEY) || "" : ""; } catch (e) { return ""; } }
  function saveName(name, remember) {
    try { localStorage.removeItem(NAME_KEY); sessionStorage.removeItem(NAME_KEY); (remember ? localStorage : sessionStorage).setItem(NAME_KEY, name); } catch (e) {}
  }
  function keepName(name) {   // same storage as before (follows "keep me signed in")
    try { const s = localStorage.getItem("mnlp-internal-key") ? localStorage : sessionStorage; localStorage.removeItem(NAME_KEY); sessionStorage.removeItem(NAME_KEY); s.setItem(NAME_KEY, name); } catch (e) {}
  }
  function clearName() { try { localStorage.removeItem(NAME_KEY); sessionStorage.removeItem(NAME_KEY); } catch (e) {} }

  let membersP = null;
  function members() {
    if (!membersP) membersP = fetch(MEMBERS_URL, { cache: "no-store" }).then(r => r.ok ? r.json() : [])
      .then(list => (Array.isArray(list) ? list : []).filter(m => m && m.name && m.current !== false).map(m => m.name))
      .catch(() => []);
    return membersP;
  }

  async function fillNames(select, other, current) {
    const names = await members();
    select.innerHTML = "";
    select.appendChild(new Option(names.length ? "Choose your name" : "Type your name below", ""));
    names.forEach(n => select.appendChild(new Option(n, n)));
    select.appendChild(new Option("Someone else…", OTHER));
    const sync = () => { other.hidden = select.value !== OTHER; };
    select.onchange = sync;
    if (current && names.includes(current)) select.value = current;
    else if (current) { select.value = OTHER; other.value = current; }
    else if (!names.length) select.value = OTHER;
    sync();
  }
  function readName(select, other) {
    const v = select.value === OTHER ? other.value : select.value;
    return (v || "").replace(/\s+/g, " ").trim();
  }

  let loginSel = null, loginOther = null;
  function fillLoginNames(select, other) { loginSel = select; loginOther = other; fillNames(select, other, getName()); }
  function readLoginName() { return loginSel ? readName(loginSel, loginOther) : ""; }

  // ---------- small DOM helper ----------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach(k => k != null && k !== false && el.append(k.nodeType ? k : String(k)));
    return el;
  }

  // ---------- backend ----------
  let api = null, state = { interest: {}, reviews: {} }, root = null;

  async function call(action, extra) {
    const r = await fetch(api.url, { method: "POST", body: JSON.stringify(Object.assign({ secret: api.secret, action, name: getName() }, extra || {})) });
    let out;
    try { out = await r.json(); } catch (e) { throw new Error("The review service did not answer (" + r.status + ")."); }
    if (!out.ok) throw new Error(out.error || "The review service refused the request.");
    state = { interest: out.interest || {}, reviews: out.reviews || {} };
    return out;
  }

  // ---------- rendering ----------
  function whoBar() {
    const w = document.getElementById("whoami");
    if (!w) return;
    w.hidden = false; w.innerHTML = "";
    w.append(getName() ? "Signed in as " + getName() : "Name not set", h("button", { type: "button", onclick: askName }, getName() ? "change" : "set your name"));
  }

  function askName() {
    const box = root.querySelector(".rv-askname");
    if (box) { box.scrollIntoView({ block: "center" }); return; }
    const sel = h("select", { required: true }), other = h("input", { type: "text", placeholder: "Your full name", hidden: true });
    const msg = h("span", { class: "rv-msg" });
    const form = h("form", { class: "rv-askname", onsubmit: e => {
      e.preventDefault();
      const n = readName(sel, other);
      if (!n) { msg.textContent = "Pick your name."; return; }
      keepName(n); form.remove(); whoBar(); paint();
    } }, h("strong", {}, "Who are you? "), "Your name goes on your interest and reviews. ", sel, other, h("button", { type: "submit" }, "Save"), msg);
    const panel = root.querySelector("#tab-intern") || root;
    panel.insertBefore(form, panel.firstChild);
    fillNames(sel, other, getName());
  }

  function paint() {
    root.querySelectorAll("article.ic-card[data-row]").forEach(card => paintCard(card));
    root.querySelectorAll("[data-interest-for]").forEach(td => { td.textContent = (state.interest[td.dataset.interestFor] || []).join(", ") || "—"; });
    root.querySelectorAll("[data-reviews-for]").forEach(td => {
      const rv = state.reviews[td.dataset.reviewsFor] || [];
      td.textContent = rv.length ? rv.map(r => r.reviewer.split(" ")[0] + ": " + r.rec).join(", ") : "—";
    });
  }

  function paintCard(card) {
    const row = card.dataset.row, me = getName();
    let bar = card.querySelector(".rv-bar"), box = card.querySelector(".rv-box");
    if (!bar) { bar = h("div", { class: "rv-bar" }); card.querySelector(".ic-head").after(bar); }
    if (!box) { box = h("div", { class: "rv-box" }); card.append(box); }
    bar.innerHTML = ""; box.innerHTML = "";

    if (!api) {
      bar.append(h("span", { class: "rv-off" }, "Interest and reviews are not connected yet. DK: see section 4 of the password page (admin.html)."));
      return;
    }
    const people = state.interest[row] || [];
    const mine = !!me && people.includes(me);
    const msg = h("span", { class: "rv-msg" });
    bar.append(
      h("button", { type: "button", class: "rv-int" + (mine ? " on" : ""), "aria-pressed": mine ? "true" : "false",
        onclick: async e => {
          if (!getName()) return askName();
          const b = e.currentTarget; b.disabled = true; msg.textContent = "Saving…";
          try { await call("interest", { row: Number(row), applicant: card.dataset.name, interested: !mine }); paint(); }
          catch (err) { msg.textContent = err.message; b.disabled = false; }
        } }, mine ? "✓ You are interested in interviewing" : "Interested in interviewing"),
      h("span", { class: "rv-who" }, people.length ? "Interested: " + people.join(", ") : "No one has signed up to interview yet."),
      msg
    );

    const reviews = state.reviews[row] || [];
    box.append(h("h4", {}, `Interview reviews (${reviews.length})`));
    if (!reviews.length) box.append(h("p", { class: "rv-none" }, "No reviews yet."));
    reviews.forEach(r => box.append(h("div", { class: "rv-item" },
      h("div", { class: "rv-head" }, h("strong", {}, r.reviewer), h("span", { class: "rv-rec rv-" + r.rec.toLowerCase().replace(/\s+/g, "") }, r.rec),
        r.score ? h("span", {}, r.score + "/5") : null,
        h("span", { class: "rv-date" }, (r.date ? "interviewed " + r.date + " · " : "") + "submitted " + r.submitted.replace("T", " "))),
      r.strengths ? h("p", {}, h("b", {}, "Strengths. "), r.strengths) : null,
      r.concerns ? h("p", {}, h("b", {}, "Concerns. "), r.concerns) : null,
      r.project ? h("p", {}, h("b", {}, "Suggested project / mentor. "), r.project) : null)));
    box.append(reviewForm(row, card.dataset.name));
  }

  function reviewForm(row, applicant) {
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const msg = h("div", { class: "rv-msg" });
    const radios = RECS.map(r => h("label", { class: "rv-radio" }, h("input", { type: "radio", name: "rec-" + row, value: r, required: true }), r));
    const form = h("form", { class: "rv-form", onsubmit: async e => {
      e.preventDefault();
      if (!getName()) return askName();
      const f = e.currentTarget, btn = f.querySelector("button[type=submit]");
      const review = { date: f.date.value, rec: (f.querySelector("input[type=radio]:checked") || {}).value || "",
        score: f.score.value, strengths: f.strengths.value, concerns: f.concerns.value, project: f.project.value };
      if (!review.strengths.trim() && !review.concerns.trim()) { msg.textContent = "Write at least strengths or concerns."; return; }
      btn.disabled = true; msg.textContent = "Submitting…";
      try { await call("review", { row: Number(row), applicant, review }); paint(); }
      catch (err) { msg.textContent = err.message; btn.disabled = false; }
    } },
      h("div", { class: "rv-grid" },
        h("label", {}, "Interview date", h("input", { type: "date", name: "date", value: today })),
        h("label", {}, "Score (optional)", h("select", { name: "score" }, h("option", { value: "" }, "—"), ...[5, 4, 3, 2, 1].map(n => h("option", { value: n }, n + (n === 5 ? " (best)" : n === 1 ? " (lowest)" : "")))))),
      h("fieldset", {}, h("legend", {}, "Recommendation"), radios),
      h("label", {}, "Strengths", h("textarea", { name: "strengths", rows: 3 })),
      h("label", {}, "Concerns", h("textarea", { name: "concerns", rows: 3 })),
      h("label", {}, "Suggested project / mentor (optional)", h("input", { type: "text", name: "project" })),
      h("p", { class: "rv-note" }, "Everyone who can sign in sees your review. DK gets a notification when you submit."),
      h("button", { type: "submit" }, "Submit review"), msg);
    return h("details", { class: "rv-write" }, h("summary", {}, `Write a review of ${applicant}`), form);
  }

  async function enhance(panels) {
    root = panels;
    const cfg = panels.querySelector("[data-reviews-api]");
    api = cfg && cfg.dataset.reviewsApi && cfg.dataset.reviewsSecret ? { url: cfg.dataset.reviewsApi, secret: cfg.dataset.reviewsSecret } : null;
    whoBar();
    if (!panels.querySelector("article.ic-card[data-row]")) return;
    if (!getName()) askName();
    paint();
    if (!api) return;
    root.querySelectorAll(".rv-bar").forEach(b => { b.querySelector(".rv-who").textContent = "Loading interest and reviews…"; });
    try { await call("state"); paint(); }
    catch (err) { root.querySelectorAll(".rv-bar .rv-who").forEach(s => { s.textContent = "Could not load interest and reviews: " + err.message; }); }
  }

  window.MNLP = { fillLoginNames, readLoginName, saveName, clearName, enhance };
})();
