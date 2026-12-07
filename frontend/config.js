/* =====================================================================
   Smart Gym — إعدادات التشغيل
   غيّر apiMode إلى "http" لما تشغّل الواجهة على ASP.NET Core API.
   غيّر brand.name لو غيّرت اسم المشروع (سطر واحد).
   ===================================================================== */
window.SMARTGYM_CONFIG = {
  apiMode: "mock",                       // "mock" (بدون سيرفر) أو "http" (API حقيقي)
  apiBaseUrl: "http://localhost:5080",   // عنوان ASP.NET Core Web API وقت التشغيل المحلي
  brand: {
    name: "تمرّن",
    nameLatin: "Tammaren",
    tagline: "نظام إدارة الجيم الذكي",
    currency: "ج.م",
    supportPhone: "0100 000 0000"
  }
};
