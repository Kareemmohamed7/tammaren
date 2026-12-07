import puppeteer from 'puppeteer-core';
const URL = 'file:///downloads/smartgym/frontend/dist/index.html';
const B = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const p = await B.newPage();
const w = (ms = 700) => new Promise(r => setTimeout(r, ms));
p.on('console', m => { if (m.text().includes('CORS') || m.text().includes('fetch')) console.log('CONSOLE:', m.text().slice(0, 200)); });
await p.goto(URL, { waitUntil: 'networkidle2' }); await w(500);
const cfg = await p.evaluate(() => ({ mode: window.SMARTGYM_CONFIG?.apiMode, base: window.SMARTGYM_CONFIG?.apiBaseUrl, proto: location.protocol }));
const probe = await p.evaluate(async () => {
  try {
    const r = await fetch('http://localhost:5080/api/health');
    return { status: r.status, body: (await r.text()).slice(0, 80) };
  } catch (e) { return { error: String(e) }; }
});
console.log(JSON.stringify({ cfg, probe }, null, 1));
await B.close();
