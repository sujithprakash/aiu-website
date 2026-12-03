// Saves AIU website leads to this Google Sheet and emails the admissions team.
const NOTIFY = 'admissions@americanimperialuniversity.com'; // '' turns email off
const COLS = ['name', 'email', 'phone', 'program', 'consent', 'source', 'page', 'utm_source', 'utm_medium', 'utm_campaign',
  'utm_term', 'utm_content', 'gclid', 'fbclid', 'msclkid', 'landing_page', 'referrer'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return reply({ ok: true }); // hidden field filled in: a bot
    if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '') || !d.phone || !d.program) {
      return reply({ ok: false, error: 'Missing details' });
    }
    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName('Leads') || ss.insertSheet('Leads');
    if (sh.getLastRow() === 0) sh.appendRow(['received'].concat(COLS));
    sh.appendRow([new Date()].concat(COLS.map(k => safe(d[k]))));
    lock.releaseLock();
    if (NOTIFY) {
      try {
        MailApp.sendEmail({ to: NOTIFY, subject: 'New enquiry: ' + String(d.program).slice(0, 80),
          body: COLS.filter(k => d[k]).map(k => k + ': ' + String(d[k]).slice(0, 300)).join('\n') });
      } catch (err) { console.error(err); } // the lead is already saved
    }
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'Could not save' });
  }
}

// Stops a typed value such as "+44..." or "=..." from running as a formula.
function safe(v) {
  const s = String(v == null ? '' : v).slice(0, 300);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
