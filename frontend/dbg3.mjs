import puppeteer from 'puppeteer-core';
const URL = 'file:///downloads/smartgym/frontend/dist/index.html';
const B = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--allow-file-access-from-files'] });
const page = await B.newPage();
let errs = [];
page.on('pageerror', e => errs.push(e.message));
const wait = (ms=600) => new Promise(r=>setTimeout(r,ms));
async function login(word){ await page.goto(URL,{waitUntil:'networkidle2'}); await wait(300); await page.evaluate(()=>localStorage.clear()); await page.goto(URL,{waitUntil:'networkidle2'}); await wait(600); await page.evaluate(w=>[...document.querySelectorAll('.chip')].find(x=>x.textContent.includes(w))?.click(), word); await wait(900); }
for (const [w,label] of [['عضو','member'],['مدرب','trainer'],['صاحب','owner'],['مدير','admin']]) {
  await login(w);
  for (const r of ['home','members','subscriptions','payments','reports','attendance','trainers','plan','library','session','booking','bookings','nutrition','progress','reviews','assistant','settings','profile','export','trainer']) {
    errs = [];
    await page.evaluate(x=>location.hash=x, '#/'+r); await wait(450);
    if (errs.length) console.log(label, r, '->', errs[0].slice(0,120));
  }
}
await B.close();
