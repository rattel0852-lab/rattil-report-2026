/**
 * لوحة أداء الخطة التشغيلية لجمعية رتّل 2027
 * تطبيق ويب للقراءة فقط: يُرجع أرقام النطاقات التي تقرؤها اللوحة من الشيت بصيغة JSON.
 * لا يكتب أي شيء في الشيت.
 *
 * النشر: Deploy ← New deployment ← Web app
 *   Execute as: Me
 *   Who has access: Anyone
 */
const SHEET_ID = '12e1089UOrxQPRE6hBw9ZiOK5j13gIbOPy6rcm0cXEWA';
const RANGES = {
  activities: "'الخطة الشاملة'!A4:BC203",
  strategy: "'الخطة الإستراتيجية'!A4:R22",
  overall: "'إحصائيات'!A2:C3",
  pillars: "'إحصائيات'!BI3:BM12",
  depts: "'إحصائيات'!V3:AE12",
  owners: "'إحصائيات'!BC3:BD25"
};

function doGet() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('rattil-dash');
  if (hit) return json_(hit);
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const out = {at: new Date().toISOString(), data: {}};
  Object.keys(RANGES).forEach(function (k) {
    const vals = ss.getRange(RANGES[k]).getDisplayValues();
    while (vals.length && vals[vals.length - 1].every(function (c) { return c === ''; })) vals.pop();
    out.data[k] = {values: vals};
  });
  const text = JSON.stringify(out);
  try { cache.put('rattil-dash', text, 120); } catch (e) {}
  return json_(text);
}

function json_(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}
