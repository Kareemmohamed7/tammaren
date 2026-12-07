import puppeteer from 'puppeteer-core';
const URL = 'file:///downloads/smartgym/frontend/dist/index.html';
const B = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const p = await B.newPage();
await p.setViewport({ width: 1440, height: 1000 });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
const w = (ms = 600) => new Promise(r => setTimeout(r, ms));
const go = async (h) => { await p.evaluate(x => location.hash = x, h); await w(700); };
const shot = (n) => p.screenshot({ path: '/downloads/shots/P-' + n + '.png' });
await p.goto(URL, { waitUntil: 'networkidle2' }); await w(300);
await p.evaluate(() => localStorage.clear());
await p.goto(URL, { waitUntil: 'networkidle2' }); await w(600);
await p.evaluate(() => [...document.querySelectorAll('.chip')].find(x => x.textContent.includes('عضو'))?.click()); await w(900);
for (const r of ['home', 'settings', 'plan']) { await go('#/' + r); await shot('light-' + r); }
await p.evaluate(() => { localStorage.setItem('tammaren-theme', 'dark'); location.reload(); }); await w(1400);
for (const r of ['home', 'settings', 'plan']) { await go('#/' + r); await shot('dark-' + r); }
console.log('theme now:', await p.evaluate(() => document.documentElement.getAttribute('data-theme')));
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none');
await B.close();
