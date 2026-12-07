# تمرّن — Tammaren · نظام إدارة الجيم الذكي

نظام إدارة صالات رياضية متعدد الأدوار (عضو / مدرب / صاحب جيم / مدير نظام)، عربي RTL بالكامل.

## المحتويات

| المجلد | الوصف |
|---|---|
| `frontend/` | واجهة React + esbuild (شاشات الأدوار الأربعة، مكتبة تمارين، مساعد معرفي، تقارير) |
| `frontend/dist/` | نسخة مبنية جاهزة للفتح مباشرة من `index.html` أو للنشر على Vercel |
| `backend/Tammaren.Api/` | ASP.NET Core 8 Web API + EF Core (SQL Server / SQLite للتطوير) + JWT وأدوار |
| `database/` | `schema.sql` (27 جدول + فهارس + 5 Views)، `erd.mmd`، `ERD.svg` |
| `docs/` | مواصفات الـAPI، مصفوفة الصلاحيات، التقارير |
| `tests/` | اختبارات منطق الأعمال (`node --test`) |

## تشغيل الواجهة

- بدون أي تثبيت: افتح `frontend/dist/index.html` في المتصفح.
- من المصدر: `cd frontend && npm install && node build.mjs` ثم افتح `dist/index.html`.

## تشغيل الـAPI (Windows)

راجع `docs/RUN-LOCAL-AR.md` — دليل عربي خطوة بخطوة (SQL Server + `dotnet run` + ربط الواجهة عبر `config.js`).

## ملاحظة

كل التوصيات الرياضية والغذائية داخل النظام عامة وآمنة، وتُذكّر المستخدم دائمًا بمراجعة الطبيب أو المختص، ولا تُعد بديلًا عن الاستشارة الطبية.
