import puppeteer from 'puppeteer-core';
const URL = 'file:///downloads/smartgym/frontend/dist/index.html';
const B = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'] });
const page = await B.newPage();
await page.setViewport({ width: 1440, height: 1000 });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
const wait = (ms=550) => new Promise(r => setTimeout(r, ms));
const go = async (h) => { await page.evaluate(x => location.hash = x, h); await wait(600); };
const shot = (n) => page.screenshot({ path: '/downloads/shots/L-' + n + '.png' });
async function loginAs(word) {
  await page.goto(URL, { waitUntil: 'networkidle2' }); await wait(300);
  await page.evaluate(() => localStorage.clear());
  await page.goto(URL, { waitUntil: 'networkidle2' }); await wait(600);
  const ok = await page.evaluate((w) => {
    const c = [...document.querySelectorAll('.chip')].find(x => x.textContent.includes(w));
    if (c) { c.click(); return true; } return false;
  }, word);
  await wait(1000);
  return ok;
}
const routes = ['home','plan','library','session','booking','bookings','trainers','trainer','nutrition','progress','reviews','assistant','settings','profile','export'];
console.log('member login:', await loginAs('عضو'));
for (const r of routes) { await go('#/' + r); await shot('member-' + r); }
// exercise detail
await go('#/library');
await page.evaluate(() => document.querySelectorAll('.g3 .card')[0]?.click());
await wait(900); await shot('member-exercise');
await page.evaluate(() => document.querySelector('.vplayer .play')?.click()); await wait(1200);
console.log('video playing:', await page.evaluate(() => { const v=document.querySelector('video'); return v ? {paused:v.paused, t:+v.currentTime.toFixed(2)} : null; }));
await shot('member-exercise-playing');
// dark variants
await page.evaluate(() => localStorage.setItem('tammaren-theme','dark'));
for (const r of ['home','library','plan','settings','assistant']) { await page.goto(URL,{waitUntil:'networkidle2'}); await wait(700); await go('#/'+r); await shot('dark-' + r); }
// staff / owner / admin
await page.evaluate(() => localStorage.setItem('tammaren-theme','light'));
for (const [w,label] of [['مدرب','trainer'],['صاحب','owner'],['مدير','admin']]) {
  console.log(label, 'login:', await loginAs(w));
  for (const r of ['home','members','subscriptions','payments','reports','attendance','trainers']) {
    await go('#/' + r); const h1 = await page.evaluate(()=>document.querySelector('h1')?.textContent||'');
    if (h1) await shot(label + '-' + r);
  }
}
// mobile light
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await loginAs('عضو');
for (const r of ['home','library','plan','settings']) { await go('#/'+r); await shot('m-' + r); }
await page.evaluate(() => document.querySelector('.menu-btn')?.click()); await wait(500); await shot('m-drawer');
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none');
await B.close();
