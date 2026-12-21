/**
 * منصة التقرير السنوي 2026 — جمعية رتّل
 * الخادم الذي يحفظ ما تُدخله الإدارات في جدول Google، والمرفقات في Drive.
 *
 * طريقة التركيب (مرة واحدة):
 * 1) أنشئ جدول Google جديدًا باسم «منصة التقرير السنوي 2026».
 * 2) من القائمة: الإضافات (Extensions) ← Apps Script، واحذف ما في الملف، والصق هذا الكود كله، ثم احفظ.
 * 3) من «إعدادات المشروع» (رمز الترس) ← خصائص النص البرمجي (Script properties) ← أضف خاصية:
 *      الاسم: PASS     القيمة: رمز الإدخال الذي ستعطيه للإدارات
 * 4) نشر (Deploy) ← نشر جديد (New deployment) ← النوع: تطبيق ويب (Web app)
 *      Execute as: Me        Who has access: Anyone
 *    ثم وافق على الصلاحيات، وانسخ رابط تطبيق الويب (ينتهي بـ /exec) وأرسله.
 *
 * لا تضع رمز الإدخال داخل هذا الكود، فهذا الملف منشور في مستودع عام.
 */

const SHEET_ENTRIES = 'entries';   // نسخة كاملة لكل إدارة (تقرؤها المنصة)
const SHEET_MEDIA   = 'media';     // سجل المرفقات
const SHEET_VIEW    = 'الأرقام';    // جدول مقروء للإدارة
const FOLDER_NAME   = 'مرفقات منصة التقرير السنوي 2026';
const MAX_BYTES     = 20 * 1024 * 1024;

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'all';
    if (action !== 'all') return out_({ ok: false, error: 'طلب غير معروف' });
    return out_({ ok: true, entries: readEntries_(), media: readMedia_() });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const body = JSON.parse(e.postData.contents || '{}');
    const pass = PropertiesService.getScriptProperties().getProperty('PASS');
    if (!pass) return out_({ ok: false, error: 'لم يُضبط رمز الإدخال في إعدادات الخادم' });
    if (String(body.pass || '') !== pass) return out_({ ok: false, error: 'رمز الإدخال غير صحيح' });

    if (body.action === 'saveEntry')   return out_(saveEntry_(body));
    if (body.action === 'upload')      return out_(upload_(body));
    if (body.action === 'deleteMedia') return out_(deleteMedia_(body));
    return out_({ ok: false, error: 'طلب غير معروف' });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* ---------- الأرقام ---------- */
function saveEntry_(body) {
  const d = body.data || {};
  if (!d.dept) return { ok: false, error: 'لم تُحدَّد الإدارة' };
  const sh = sheet_(SHEET_ENTRIES, ['dept', 'json', 'updated_at', 'by_name', 'by_role']);
  const row = findRow_(sh, d.dept);
  const vals = [d.dept, JSON.stringify(d), new Date(), (d.by && d.by.name) || '', (d.by && d.by.role) || ''];
  if (row) sh.getRange(row, 1, 1, vals.length).setValues([vals]);
  else sh.appendRow(vals);
  writeView_(d, body.rows || []);
  return { ok: true };
}

function readEntries_() {
  const sh = sheet_(SHEET_ENTRIES, ['dept', 'json', 'updated_at', 'by_name', 'by_role']);
  const n = sh.getLastRow();
  const o = {};
  if (n < 2) return o;
  sh.getRange(2, 1, n - 1, 2).getValues().forEach(r => {
    if (!r[0]) return;
    try { o[r[0]] = JSON.parse(r[1]); } catch (x) {}
  });
  return o;
}

// جدول مقروء: صف لكل مؤشر، مع اسم الإدارة ومن أدخل ومتى
function writeView_(d, rows) {
  const sh = sheet_(SHEET_VIEW, ['الإدارة', 'المؤشر', 'عام 2026', 'الإجمالي منذ التأسيس', 'أدخلها', 'الصفة', 'آخر تحديث']);
  const n = sh.getLastRow();
  if (n >= 2) {
    const ids = sh.getRange(2, 8, n - 1, 1).getValues();
    for (let i = ids.length - 1; i >= 0; i--) if (ids[i][0] === d.dept) sh.deleteRow(i + 2);
  }
  const who = d.by || {};
  const when = new Date();
  const label = deptLabel_(d.dept);
  const out = rows.map(r => [label, r[0], r[1], r[2], who.name || '', who.role || '', when, d.dept]);
  (d.stories || []).forEach(s => out.push([label, 'قصة نجاح: ' + (s.title || ''), s.text || '', '', who.name || '', who.role || '', when, d.dept]));
  (d.projects || []).forEach(p => out.push([label, 'مشروع: ' + (p.name || ''), p.desc || '', '', who.name || '', who.role || '', when, d.dept]));
  if (d.ach) out.push([label, 'منجزات العام', d.ach, '', who.name || '', who.role || '', when, d.dept]);
  if (out.length) sh.getRange(sh.getLastRow() + 1, 1, out.length, 8).setValues(out);
  sh.hideColumns(8);
}

/* ---------- المرفقات ---------- */
function upload_(body) {
  if (!body.b64) return { ok: false, error: 'لا يوجد ملف' };
  const mime = String(body.mime || '');
  if (!/^image\/|^application\/pdf$/.test(mime)) return { ok: false, error: 'نوع الملف غير مدعوم' };
  const bytes = Utilities.base64Decode(body.b64);
  if (bytes.length > MAX_BYTES) return { ok: false, error: 'الملف أكبر من 20 ميغابايت' };

  const meta = body.meta || {};
  const folder = deptFolder_(meta.dept || 'عام');
  const file = folder.createFile(Utilities.newBlob(bytes, mime, String(body.name || 'ملف')));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const id = file.getId();
  const media = Object.assign({}, meta, {
    id: 'm' + id,
    fileId: id,
    src: mime.indexOf('image/') === 0 ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600' : '',
    link: file.getUrl()
  });
  sheet_(SHEET_MEDIA, ['id', 'dept', 'json', 'uploaded_at']).appendRow([media.id, meta.dept || '', JSON.stringify(media), new Date()]);
  return { ok: true, media: media };
}

function readMedia_() {
  const sh = sheet_(SHEET_MEDIA, ['id', 'dept', 'json', 'uploaded_at']);
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 3, n - 1, 1).getValues()
    .map(r => { try { return JSON.parse(r[0]); } catch (x) { return null; } })
    .filter(Boolean);
}

function deleteMedia_(body) {
  const sh = sheet_(SHEET_MEDIA, ['id', 'dept', 'json', 'uploaded_at']);
  const row = findRow_(sh, body.id);
  if (!row) return { ok: true };
  try {
    const m = JSON.parse(sh.getRange(row, 3).getValue());
    if (m.fileId) DriveApp.getFileById(m.fileId).setTrashed(true);
  } catch (x) {}
  sh.deleteRow(row);
  return { ok: true };
}

/* ---------- أدوات ---------- */
function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
  }
  return sh;
}

function findRow_(sh, key) {
  const n = sh.getLastRow();
  if (n < 2) return 0;
  const ids = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (ids[i][0] === key) return i + 2;
  return 0;
}

function rootFolder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function deptFolder_(dept) {
  const root = rootFolder_();
  const name = deptLabel_(dept);
  const it = root.getFoldersByName(name);
  return it.hasNext() ? it.next() : root.createFolder(name);
}

const DEPT_NAMES = {
  exec: 'الإدارة التنفيذية',
  train: 'التطوير والتدريب',
  boys: 'الشؤون التعليمية – بنين',
  girls: 'الشؤون التعليمية – بنات',
  jalawi: 'دار والدة الأمير جلوي',
  init: 'المبادرات والفعاليات',
  vol: 'وحدة التطوع',
  media: 'الاتصال المؤسسي',
  res: 'تنمية الموارد المالية'
};

function deptLabel_(id) {
  return DEPT_NAMES[id] || id;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** شغّلها مرة واحدة من المحرر للتأكد من الصلاحيات وإنشاء الأوراق والمجلد.
 *  إن لم يكن هناك رمز إدخال، تولّد رمزًا عشوائيًا من 6 أرقام وتكتبه في ورقة «الإعدادات». */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let pass = props.getProperty('PASS');
  if (!pass) {
    pass = String(Math.floor(100000 + Math.random() * 900000));
    props.setProperty('PASS', pass);
  }
  const cfg = sheet_('الإعدادات', ['البند', 'القيمة']);
  cfg.getRange(2, 1, 1, 2).setValues([['رمز الإدخال للإدارات', pass]]);
  sheet_(SHEET_ENTRIES, ['dept', 'json', 'updated_at', 'by_name', 'by_role']);
  sheet_(SHEET_MEDIA, ['id', 'dept', 'json', 'uploaded_at']);
  sheet_(SHEET_VIEW, ['الإدارة', 'المؤشر', 'عام 2026', 'الإجمالي منذ التأسيس', 'أدخلها', 'الصفة', 'آخر تحديث']);
  rootFolder_();
}
