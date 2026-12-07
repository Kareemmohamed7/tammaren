import pathlib, re
p = pathlib.Path('/downloads/smartgym/backend/Tammaren.Api/Seed.cs')
s = p.read_text()
s = s.replace('trainerIndex == 1 ? "trainer@tammaren.app" : $"trainer{trainerIndex}@tammaren.app"', '$"t{trainerIndex}@tammaren.app"')
s = s.replace('@tammaren.app', '@smartgym.app')
p.write_text(s)
print('\n'.join(l.strip() for l in s.splitlines() if 'Email =' in l))
