import pathlib
p = pathlib.Path('/downloads/smartgym/frontend/src/core/config.js')
s = p.read_text()
s = s.replace(
  "  apiMode: raw.apiMode === 'http' ? 'http' : 'mock',\n  apiBaseUrl: raw.apiBaseUrl || '',",
  "  apiMode: ['http', 'mock', 'auto'].includes(raw.apiMode) ? raw.apiMode : 'auto',\n  apiBaseUrl: raw.apiBaseUrl || 'http://localhost:5080',"
)
p.write_text(s)
print(s.splitlines()[2:6])
