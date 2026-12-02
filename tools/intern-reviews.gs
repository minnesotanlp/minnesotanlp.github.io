/**
 * Intern interest + interview reviews for minnesotanlp.github.io/internal.
 *
 * A standalone Apps Script web app. It writes to a results spreadsheet (RESULTS_SHEET_ID) that the
 * lab can read: tab "Interest" (one row per applicant and lab member), tab "Reviews" (one row per
 * review), and tab "Summary" (one row per applicant, filled by formulas).
 * Deploy > New deployment > Web app; Execute as: Me; Who has access: Anyone.
 *
 * Every request must carry API_SECRET. The same value sits inside the encrypted portal content,
 * so only people who can sign in to the portal can read or write here.
 * Keep the filled-in copy of this file out of the public repository.
 */
const API_SECRET = '__API_SECRET__';
const RESULTS_SHEET_ID = '__RESULTS_SHEET_ID__';
const NOTIFY_EMAIL = '';      // empty: the account that deployed the script
const SLACK_WEBHOOK_URL = ''; // optional: a Slack "Incoming Webhook" URL
const PORTAL_URL = 'https://minnesotanlp.github.io/internal/';
const INTEREST = 'Interest';
const REVIEWS = 'Reviews';
const SUMMARY = 'Summary';
const INTEREST_HEAD = ['Applicant ID', 'Applicant', 'Lab member', 'Interested', 'Updated'];
const REVIEW_HEAD = ['Submitted', 'Applicant ID', 'Applicant', 'Reviewer', 'Interview date', 'Recommendation',
  'Score (1-5)', 'Strengths', 'Concerns', 'Suggested project / mentor', 'Review ID'];
const SUMMARY_HEAD = ['Applicant ID', 'Applicant', 'DK eval', 'Interested to interview', 'Reviews', 'Recommendations', 'Average score'];
const RECS = ['Strong yes', 'Yes', 'Maybe', 'No'];

function doGet() {
  return json_({ ok: true, service: 'mnlp-intern-reviews' });
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Bad request.' }); }
  if (API_SECRET.indexOf('__') === 0 || RESULTS_SHEET_ID.indexOf('__') === 0 || req.secret !== API_SECRET) {
    return json_({ ok: false, error: 'Not authorized.' });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (req.action === 'state') return json_(Object.assign({ ok: true }, state_()));
    if (req.action === 'interest') return json_(setInterest_(req));
    if (req.action === 'review') return json_(addReview_(req));
    return json_({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function state_() {
  const interest = {};
  rows_(tab_(INTEREST, INTEREST_HEAD)).forEach(r => {
    if (r[3] === true || r[3] === 'TRUE') (interest[r[0]] = interest[r[0]] || []).push(String(r[2]));
  });
  const reviews = {};
  rows_(tab_(REVIEWS, REVIEW_HEAD)).forEach(r => {
    (reviews[r[1]] = reviews[r[1]] || []).push({
      submitted: iso_(r[0]), reviewer: String(r[3]), date: iso_(r[4]).slice(0, 10), rec: String(r[5]),
      score: r[6] === '' ? null : Number(r[6]), strengths: String(r[7]), concerns: String(r[8]),
      project: String(r[9]), id: String(r[10])
    });
  });
  return { interest, reviews };
}

function setInterest_(req) {
  const row = applicantRow_(req.row), who = name_(req.name), applicant = applicant_(req.applicant);
  const sh = tab_(INTEREST, INTEREST_HEAD), data = rows_(sh), on = !!req.interested;
  const i = data.findIndex(r => Number(r[0]) === row && String(r[2]) === who);
  const line = [row, applicant, who, on, new Date()];
  if (i >= 0) sh.getRange(i + 2, 1, 1, line.length).setValues([line]);
  else sh.appendRow(line);
  ensureSummary_(row, applicant);
  return Object.assign({ ok: true }, state_());
}

function addReview_(req) {
  const row = applicantRow_(req.row), who = name_(req.name), applicant = applicant_(req.applicant), r = req.review || {};
  if (RECS.indexOf(r.rec) < 0) throw new Error('Pick a recommendation.');
  const score = r.score === '' || r.score == null ? '' : Number(r.score);
  if (score !== '' && !(score >= 1 && score <= 5)) throw new Error('Score must be 1 to 5.');
  const text = s => String(s || '').slice(0, 5000);
  if (!text(r.strengths).trim() && !text(r.concerns).trim()) throw new Error('Write at least strengths or concerns.');
  const id = Utilities.getUuid();
  tab_(REVIEWS, REVIEW_HEAD).appendRow([new Date(), row, applicant, who, text(r.date).slice(0, 10), r.rec, score,
    text(r.strengths), text(r.concerns), text(r.project), id]);
  ensureSummary_(row, applicant);
  notify_(applicant, who, r, score);
  return Object.assign({ ok: true }, state_());
}

// The Summary tab has one row per applicant, computed by formulas. Add a row for a new applicant.
function ensureSummary_(row, applicant) {
  const sh = tab_(SUMMARY, SUMMARY_HEAD);
  if (rows_(sh).some(r => Number(r[0]) === row)) return;
  const n = sh.getLastRow() + 1, a = 'A' + n;
  sh.getRange(n, 1, 1, 2).setValues([[row, applicant]]);
  sh.getRange(n, 4, 1, 4).setFormulas([[
    `=IFERROR(TEXTJOIN(", ",TRUE,FILTER(Interest!C:C,Interest!A:A=${a},Interest!D:D=TRUE)),"")`,
    `=COUNTIF(Reviews!B:B,${a})`,
    `=IFERROR(TEXTJOIN(", ",TRUE,FILTER(Reviews!D:D&": "&Reviews!F:F,Reviews!B:B=${a})),"")`,
    `=IFERROR(AVERAGEIFS(Reviews!G:G,Reviews!B:B,${a},Reviews!G:G,"<>"),"")`]]);
}

function notify_(applicant, who, r, score) {
  const lines = [
    `${who} reviewed ${applicant}.`, '',
    `Recommendation: ${r.rec}` + (score !== '' ? `  ·  Score: ${score}/5` : ''),
    r.date ? `Interview date: ${r.date}` : '',
    r.strengths ? `\nStrengths:\n${r.strengths}` : '',
    r.concerns ? `\nConcerns:\n${r.concerns}` : '',
    r.project ? `\nSuggested project / mentor:\n${r.project}` : '',
    `\nAll reviews: ${PORTAL_URL}`
  ].filter(x => x !== '');
  const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  if (to) MailApp.sendEmail(to, `[Intern review] ${applicant}: ${r.rec} (by ${who})`, lines.join('\n'));
  if (SLACK_WEBHOOK_URL) {
    UrlFetchApp.fetch(SLACK_WEBHOOK_URL, {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      payload: JSON.stringify({ text: `*Intern review* · ${applicant} · *${r.rec}*` + (score !== '' ? ` (${score}/5)` : '') + ` · by ${who}\n<${PORTAL_URL}|Open the portal>` })
    });
  }
}

// Applicant ID = the applicant's row number in the (private) form responses sheet.
function applicantRow_(v) {
  const row = Number(v);
  if (!(row >= 2 && row <= 100000 && Math.floor(row) === row)) throw new Error('Unknown applicant.');
  return row;
}
function applicant_(v) {
  const s = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  if (!s) throw new Error('Unknown applicant.');
  return s;
}
function name_(v) {
  const s = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!s) throw new Error('Sign in with your name first.');
  return s;
}
function tab_(title, head) {
  const ss = SpreadsheetApp.openById(RESULTS_SHEET_ID);
  let sh = ss.getSheetByName(title);
  if (!sh) { sh = ss.insertSheet(title); sh.appendRow(head); sh.setFrozenRows(1); }
  return sh;
}
function rows_(sh) {
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, sh.getLastColumn()).getValues() : [];
}
function iso_(v) {
  return v instanceof Date ? Utilities.formatDate(v, 'America/Chicago', "yyyy-MM-dd'T'HH:mm") : String(v || '');
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
