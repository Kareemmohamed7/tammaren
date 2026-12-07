import pathlib

# main.jsx: resolve the data layer before first render
m = pathlib.Path('/downloads/smartgym/frontend/src/main.jsx')
s = m.read_text()
if 'resolveApi' not in s:
    s = s.replace("import App from './app.jsx';", "import App from './app.jsx';\nimport { resolveApi } from './api/index.js';")
    s = s.replace(
        "initTheme();\ncreateRoot(document.getElementById('root')).render(<App />);",
        "initTheme();\n\nresolveApi().finally(() => {\n  createRoot(document.getElementById('root')).render(<App />);\n});"
    )
    m.write_text(s)
print('main.jsx ok:', 'resolveApi' in m.read_text())

# Settings: show the mode that was actually resolved
st = pathlib.Path('/downloads/smartgym/frontend/src/screens/member/Settings.jsx')
s = st.read_text()
s = s.replace("import { api, API_MODE } from '../../api/index.js';", "import { api, apiMode } from '../../api/index.js';")
s = s.replace("{API_MODE === 'http' ? 'API حقيقي' : 'وضع تجريبي (mock)'}", "{apiMode() === 'http' ? 'API حقيقي' : 'وضع تجريبي (mock)'}")
st.write_text(s)
print('settings ok:', 'apiMode()' in st.read_text())

# config.js: auto mode, no manual editing
c = pathlib.Path('/downloads/smartgym/frontend/config.js')
c.write_text('''/* =====================================================================
   تمرّن — إعدادات التشغيل
   apiMode = "auto" (الافتراضي):
     - لو فتحت index.html على طول (file://) من غير ما تشغّل الـAPI  -> وضع تجريبي
     - لو شغّلت الـAPI على العنوان اللي تحت وفتحت الواجهة           -> API حقيقي تلقائيًا
   مش محتاج تعدّل أي حاجة هنا إلا لو غيّرت بورت الـAPI أو اسم المشروع.
   ===================================================================== */
window.SMARTGYM_CONFIG = {
  apiMode: "auto",                       // "auto" | "mock" | "http"
  apiBaseUrl: "http://localhost:5080",   // عنوان ASP.NET Core Web API وقت التشغيل المحلي
  brand: {
    name: "تمرّن",
    nameLatin: "Tammaren",
    tagline: "نظام إدارة الجيم الذكي",
    currency: "ج.م",
    supportPhone: "0100 000 0000"
  }
};
''')
print('config.js ok')

# backend: health endpoint for the auto-detect probe
p = pathlib.Path('/downloads/smartgym/backend/Tammaren.Api/Program.cs')
s = p.read_text()
if '/api/health' not in s:
    s = s.replace('app.MapPost("/api/auth/login"',
                  'app.MapGet("/api/health", () => Results.Ok(new { ok = true, service = "tammaren", time = DateTime.UtcNow })).AllowAnonymous();\n\napp.MapPost("/api/auth/login"', 1)
    p.write_text(s)
print('health endpoint:', '/api/health' in p.read_text())
