// روابط تطبيق Google Apps Script الذي يقرأ أرقام الشيت (قراءة فقط).
// المشروع في حساب الجمعية: «لوحة أداء رتل 2027 - قراءة البيانات».
window.RATTIL_ENDPOINT = "https://script.google.com/macros/s/AKfycbx8mAsrubv12MzAKzpCpxpN0AudjV4WufLgayO7fWb5ddAZHjMT8-W9-UDMJcF1Virv/exec";
// لوحات السنوات الأخرى: الرابط نفسه مع ?year=2026 يقرأ من شيت «الخطة التشغيلية لجمعية رتل 2026».
window.RATTIL_ENDPOINTS = { 2026: window.RATTIL_ENDPOINT + "?year=2026" };
