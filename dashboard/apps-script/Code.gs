/**
 * لوحة أداء الخطة التشغيلية لجمعية رتّل
 * تطبيق ويب للقراءة فقط: يُرجع أرقام النطاقات التي تقرؤها اللوحة من الشيت بصيغة JSON.
 * لا يكتب أي شيء في الشيت.
 * السنة تُختار بالمعامل ?year=2026 (الافتراضي 2027).
 *
 * النشر: Deploy ← New deployment ← Web app
 *   Execute as: Me
 *   Who has access: Anyone
 */
const SHEETS = {
  '2027': '12e1089UOrxQPRE6hBw9ZiOK5j13gIbOPy6rcm0cXEWA', // نسخة من الخطة التشغيلية لجمعية رتل 2027
  '2026': '1gIG21y2C5KZULzA5UDNGlfIX0F75uVoSepRf5n_cpTc'  // الخطة التشغيلية لجمعية رتل 2026
};
const RANGES = {
  activities: "'الخطة الشاملة'!A4:BC203",
  strategy: "'الخطة الإستراتيجية'!A4:R22",
  overall: "'إحصائيات'!A2:C3",
  pillars: "'إحصائيات'!BI3:BM12",
  depts: "'إحصائيات'!V3:AE12",
  owners: "'إحصائيات'!BC3:BD25"
};

function doGet(e) {
  const year = String((e && e.parameter && e.parameter.year) || '2027');
  const id = SHEETS[year];
  if (!id) return json_(JSON.stringify({error: 'سنة غير معروفة: ' + year}));
  const cache = CacheService.getScriptCache();
  const key = 'rattil-dash-' + year;
  const hit = cache.get(key);
  if (hit) return json_(hit);
  const ss = SpreadsheetApp.openById(id);
  const out = {at: new Date().toISOString(), year: year, data: {}};
  Object.keys(RANGES).forEach(function (k) {
    const vals = ss.getRange(RANGES[k]).getDisplayValues();
    while (vals.length && vals[vals.length - 1].every(function (c) { return c === ''; })) vals.pop();
    out.data[k] = {values: vals};
  });
  const text = JSON.stringify(out);
  try { cache.put(key, text, 120); } catch (err) {}
  return json_(text);
}

function json_(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}
