/**
 * Intern tab votes and reviews for minnesotanlp.github.io/internal (internal/reviews.js).
 *
 * A standalone Apps Script web app that keeps interview interest (thumbs up / down) and interview reviews in the
 * lab's interview sheet, in two tabs it creates: "Portal votes" and "Portal reviews". The portal reads and writes
 * them from each applicant's card; lab members can also read them in the sheet.
 *
 * Setup (once):
 *   1. script.google.com → New project → paste this file → Save.
 *   2. Project Settings → Script properties:
 *        SHEET_ID  the interview sheet's ID (from its URL)
 *        SECRET    the key shown under "Setup" in the portal's Intern tab (derived from the portal sign-in)
 *        NOTIFY    optional: who gets an email for each new review (default: the account that deploys)
 *   3. Deploy → New deployment → Web app; Execute as: Me; Who has access: Anyone.
 *      Put the Web app URL in internal/intern-api.js.
 * The portal password changes the key: update SECRET then. Nothing secret is in this file.
 */
const VOTES = 'Portal votes', REVIEWS = 'Portal reviews';
const VOTE_HEAD = ['Applicant ID', 'Applicant', 'Lab member', 'Vote', 'Updated'];
const REVIEW_HEAD = ['Submitted', 'Applicant ID', 'Applicant', 'Reviewer', 'Recommendation', 'Review', 'Review ID'];
const RECS = ['', 'Strong yes', 'Yes', 'Maybe', 'No'];
const PORTAL_URL = 'https://minnesotanlp.github.io/internal/#intern';

function doGet() { return json_({ ok: true, service: 'mnlp-intern-votes' }); }

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Bad request.' }); }
  const P = PropertiesService.getScriptProperties();
  const secret = P.getProperty('SECRET'), sheetId = P.getProperty('SHEET_ID');
  if (!secret || !sheetId) return json_({ ok: false, error: 'The script is not set up yet (SECRET and SHEET_ID).' });
  if (typeof req.secret !== 'string' || req.secret !== secret) return json_({ ok: false, error: 'Not authorized: the portal password may have changed; update SECRET.' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.openById(sheetId);
    if (req.action === 'vote') vote_(ss, req);
    else if (req.action === 'review') review_(ss, req, P.getProperty('NOTIFY'));
    else if (req.action !== 'state') return json_({ ok: false, error: 'Unknown action.' });
    return json_(Object.assign({ ok: true }, state_(ss)));
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

// votes: { applicantId: { member: "up" | "down" } } ; reviews: { applicantId: [{ reviewer, rec, text, submitted, id }] }
function state_(ss) {
  const votes = {}, reviews = {};
  rows_(tab_(ss, VOTES, VOTE_HEAD)).forEach(r => {
    if (r[3] === 'up' || r[3] === 'down') (votes[r[0]] = votes[r[0]] || {})[String(r[2])] = r[3];
  });
  rows_(tab_(ss, REVIEWS, REVIEW_HEAD)).forEach(r => {
    (reviews[r[1]] = reviews[r[1]] || []).push({ submitted: iso_(r[0]), reviewer: String(r[3]), rec: String(r[4] || ''), text: String(r[5] || ''), id: String(r[6]) });
  });
  Object.keys(reviews).forEach(k => reviews[k].sort((a, b) => b.submitted.localeCompare(a.submitted)));  // newest first
  return { votes, reviews };
}

function vote_(ss, req) {
  const id = applicantId_(req.row), who = name_(req.name), applicant = text_(req.applicant, 120);
  const v = req.vote === 'up' || req.vote === 'down' ? req.vote : 'none';
  const sh = tab_(ss, VOTES, VOTE_HEAD), data = rows_(sh);
  const i = data.findIndex(r => String(r[0]) === id && String(r[2]) === who);
  const line = [id, applicant, who, v, new Date()];
  if (i >= 0) sh.getRange(i + 2, 1, 1, line.length).setValues([line]);
  else sh.appendRow(line);
}

function review_(ss, req, notify) {
  const id = applicantId_(req.row), who = name_(req.name), applicant = text_(req.applicant, 120), r = req.review || {};
  const text = text_(r.text, 5000), rec = RECS.indexOf(r.rec) >= 0 ? r.rec : '';
  if (!text) throw new Error('Write the review first.');
  tab_(ss, REVIEWS, REVIEW_HEAD).appendRow([new Date(), id, applicant, who, rec, text, Utilities.getUuid()]);
  const to = notify || Session.getEffectiveUser().getEmail();
  if (to) MailApp.sendEmail(to, `[Intern review] ${applicant}${rec ? ': ' + rec : ''} (by ${who})`, `${who} reviewed ${applicant}.\n\n${rec ? 'Recommendation: ' + rec + '\n\n' : ''}${text}\n\nAll reviews: ${PORTAL_URL}`);
}

function applicantId_(v) {
  const s = String(v == null ? '' : v).trim();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(s)) throw new Error('Unknown applicant.');
  return s;
}
function name_(v) {
  const s = text_(v, 80);
  if (!s) throw new Error('Type your name at the top of the Intern tab first.');
  return s;
}
function text_(v, n) { return String(v || '').replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim().slice(0, n); }
function tab_(ss, title, head) {
  let sh = ss.getSheetByName(title);
  if (!sh) { sh = ss.insertSheet(title); sh.appendRow(head); sh.setFrozenRows(1); }
  return sh;
}
function rows_(sh) {
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, sh.getLastColumn()).getValues() : [];
}
function iso_(v) { return v instanceof Date ? v.toISOString() : String(v || ''); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
