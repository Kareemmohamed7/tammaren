import pathlib
p = pathlib.Path('/downloads/smartgym/backend/Tammaren.Api/Program.cs')
s = p.read_text()
s = s.replace('email = "member@tammaren.app"', 'email = "member@smartgym.app"')
s = s.replace('email = "trainer@tammaren.app"', 'email = "t1@smartgym.app"')
s = s.replace('email = "owner@tammaren.app"', 'email = "owner@smartgym.app"')
s = s.replace('email = "admin@tammaren.app"', 'email = "admin@smartgym.app"')
p.write_text(s)
print([l.strip() for l in s.splitlines() if 'label =' in l])
