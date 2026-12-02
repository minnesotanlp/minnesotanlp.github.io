/*
 * Intern tab: links from each applicant card to the lab's interview spreadsheet.
 *
 * Interest and reviews are typed directly into a Google Sheet that is shared with lab members.
 * The portal content (decrypted in index.html) carries its ID and tab IDs in
 *   <div hidden data-results-sheet="<spreadsheet id>" data-interest-gid="1" data-reviews-gid="2"></div>
 * Each card is <article class="ic-card" data-row="<form row>" data-name="<applicant>">.
 */
(function () {
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
    kids.forEach(k => k != null && el.append(k));
    return el;
  }

  function enhance(panels) {
    const cfg = panels.querySelector("[data-results-sheet]");
    if (!cfg || !cfg.dataset.resultsSheet) return;
    const base = "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(cfg.dataset.resultsSheet) + "/edit";
    const tab = gid => base + "#gid=" + encodeURIComponent(gid);
    panels.querySelectorAll("article.ic-card[data-row]").forEach(card => {
      if (card.querySelector(".rv-bar")) return;
      const bar = h("div", { class: "rv-bar" },
        h("a", { class: "rv-int", href: tab(cfg.dataset.interestGid || "1"), target: "_blank", rel: "noopener" }, "Interested in interviewing"),
        h("a", { class: "rv-int", href: tab(cfg.dataset.reviewsGid || "2"), target: "_blank", rel: "noopener" }, "Write a review"),
        h("span", { class: "rv-who" }, "Opens the lab's interview sheet. Add your name next to " + card.dataset.name + ", or add a review row after the interview."));
      card.querySelector(".ic-head").after(bar);
    });
  }

  window.MNLP = { enhance };
})();
