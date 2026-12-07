# تشغيل تمرّن على جهازك (Windows) — دليل عربي خطوة بخطوة

هذا الدليل يشغّل المنظومة كاملة على جهازك للجنة المناقشة: قاعدة بيانات SQL Server + واجهة برمجة ASP.NET Core + واجهة React مربوطة بالـAPI.

> **الطريقة الأسهل للعرض:** افتح `frontend/dist/index.html` مباشرة في المتصفح. النسخة المبنية تعمل بدون أي تثبيت وبدون سيرفر. الدليل اللي تحت ده للنسخة الكاملة (Full Stack) اللي فيها قاعدة بيانات و API حقيقي.

---

## ١) المتطلبات (تنزيل مرة واحدة)

| البرنامج | الرابط | ملاحظات |
|---|---|---|
| .NET 8 SDK | https://dotnet.microsoft.com/download/dotnet/8.0 | اختر **SDK** مش Runtime |
| SQL Server Express | https://www.microsoft.com/sql-server/sql-server-downloads | مجاني، مناسب للمشروع |
| SSMS (اختياري) | https://aka.ms/ssms | لعرض الجداول والبيانات |
| Node.js 20+ | https://nodejs.org | مطلوب فقط لو هتعدّل الواجهة أو تبنيها من جديد |

بعد تثبيت .NET، افتح **PowerShell** واكتب:

```powershell
dotnet --version
```

لازم يطلع رقم يبدأ بـ `8.`.

---

## ٢) إنشاء قاعدة البيانات

افتح **SSMS** واتصل بالسيرفر `localhost\SQLEXPRESS`، ثم:

1. من القائمة: **File → Open → File** واختار `database/schema.sql`.
2. اضغط **Execute (F5)**.

هيتعمل قاعدة بيانات اسمها `TammarenDb` وكل الجداول والفهارس والـViews.

---

## ٣) ضبط الاتصال (Connection String)

افتح `backend/Tammaren.Api/appsettings.json` وعدّل السطر ده لو اسم السيرفر عندك مختلف:

```json
"ConnectionStrings": {
  "Default": "Server=localhost\\SQLEXPRESS;Database=TammarenDb;Trusted_Connection=True;TrustServerCertificate=True"
}
```

> `Trusted_Connection=True` يعني دخول Windows بدون باسورد.

---

## ٤) تشغيل الـAPI

من PowerShell، جوّه مجلد المشروع:

```powershell
cd backend\Tammaren.Api
dotnet restore
dotnet run
```

لما يشتغل هتلاقي سطر زي:

```
Now listening on: http://localhost:5080
```

افتح المتصفح على `http://localhost:5080/swagger` — هتلاقي كل الـEndpoints موثّقة وجاهزة للتجربة.

**البيانات التجريبية بتتزرع أول مرة تلقائيًا** (أعضاء، مدربين، تمارين، اشتراكات، مدفوعات، حضور، خطط).

### حسابات التجربة

| الدور | البريد | كلمة السر |
|---|---|---|
| عضو | member@smartgym.app | 123456 |
| مدرب | t1@smartgym.app | 123456 |
| صاحب الجيم | owner@smartgym.app | 123456 |
| مدير النظام | admin@smartgym.app | 123456 |

---

## ٥) ربط الواجهة بالـAPI

افتح `frontend/dist/config.js` وغيّر سطرين بس:

```js
window.SMARTGYM_CONFIG = {
  apiMode: 'http',                        // كان 'mock'
  apiBaseUrl: 'http://localhost:5080',    // عنوان الـAPI
  ...
};
```

بعدها افتح `frontend/dist/index.html` — نفس الشاشات بالظبط، بس البيانات بقت من قاعدة البيانات.

> لو حبيت ترجّع الوضع التجريبي (بدون سيرفر) رجّع `apiMode` لـ`'mock'`. مفيش أي كود بيتغير، الإعداد بس.

---

## ٦) إعادة بناء الواجهة (اختياري)

لو عدّلت أي حاجة في `frontend/src`:

```powershell
cd frontend
npm install
node build.mjs
```

هيتولّد مجلد `dist` جديد جاهز للفتح أو للنشر.

---

## ٧) تشغيل الاختبارات

```powershell
cd tests
node --test domain.test.mjs
```

---

## ٨) حل المشاكل الشائعة

| المشكلة | الحل |
|---|---|
| `dotnet` غير معروف | أعد تشغيل PowerShell بعد تثبيت الـSDK، أو أضف `C:\Program Files\dotnet` للـPATH |
| فشل الاتصال بقاعدة البيانات | تأكد إن خدمة `SQL Server (SQLEXPRESS)` شغالة من `services.msc` |
| `A network-related error` | اسم السيرفر غلط في `appsettings.json` — جرّب `localhost` أو `.\\SQLEXPRESS` |
| الشاشة فاضية بعد فتح `index.html` | تأكد إنك فتحت `dist/index.html` مش الملف اللي في `src` |
| الواجهة بتقول "وضع تجريبي" | `apiMode` لسه `'mock'` في `config.js` |

---

## ملاحظة مهمة

كل التوصيات الرياضية والغذائية في النظام عامة وآمنة، وبتفرّق بين قدرات المستخدمين، وبتذكّر دايمًا بمراجعة الطبيب أو المختص، ومش بديل عن الاستشارة الطبية.
