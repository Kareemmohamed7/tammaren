import pathlib
des = pathlib.Path('/downloads/design2/assets')
a = (des / 'theme-a.css').read_text().replace('html[data-theme="a"]', 'html[data-theme="light"]')
b = (des / 'theme-b.css').read_text().replace('html[data-theme="b"]', 'html[data-theme="dark"]')
head = """/* ===== أسطح المكوّنات لكل پاليت — مأخوذة من تصميم تمرّن المعتمد =====
   html[data-theme="light"] = الپاليت النهاري (الافتراضي) · html[data-theme="dark"] = الپاليت الليلي
   الملف بيتحمّل بعد design.css و app.css عشان يغلّب. */
"""
pathlib.Path('/downloads/smartgym/frontend/src/styles/themes.css').write_text(head + a.strip() + "\n\n" + b.strip() + "\n")
print('ok', len(a), len(b))
