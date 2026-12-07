import puppeteer from 'puppeteer-core';
const URL = process.argv[2] || 'file:///downloads/smartgym/frontend/dist/index.html';
const B = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const p = await B.newPage();
let errs = [];
p.on('pageerror', e => errs.push((e.stack || e.message)));
const w = (ms) => new Promise(r => setTimeout(r, ms));
await p.goto(URL, { waitUntil: 'networkidle2' }); await w(300);
await p.evaluate(() => localStorage.clear());
await p.goto(URL, { waitUntil: 'networkidle2' }); await w(600);
await p.evaluate(() => [...document.querySelectorAll('.chip')].find(x => x.textContent.includes('مدير'))?.click()); await w(900);
for (const r of ['members', 'attendance', 'trainers']) {
  errs = [];
  await p.evaluate(x => location.hash = x, '#/' + r);
  await w(800);
  if (errs.length) console.log(r, 'ERR:', errs.join('\n').split('\n').slice(0, 12).join('\n'));
}
console.log('h1:', await p.evaluate(() => document.querySelector('h1')?.textContent || '(none)'));
await B.close();
