import puppeteer from 'puppeteer-core';
const URL = 'file:///downloads/smartgym/frontend/dist/index.html';
const B = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'] });
const page = await B.newPage();
await page.setViewport({ width: 1440, height: 1000 });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
const wait = (ms=500) => new Promise(r => setTimeout(r, ms));
const go = async (h) => { await page.evaluate(x => location.hash = x, h); await wait(600); };
const shot = (n) => page.screenshot({ path: '/downloads/shots/th-' + n + '.png' });
const th = () => page.evaluate(() => ({ attr: document.documentElement.getAttribute('data-theme'), ls: localStorage.getItem('tammaren-theme'), bg: getComputedStyle(document.body).backgroundColor, text: getComputedStyle(document.body).color }));

await page.goto(URL, { waitUntil: 'networkidle2' }); await wait(400);
await page.evaluate(() => localStorage.clear());
await page.goto(URL, { waitUntil: 'networkidle2' }); await wait(600);
console.log('login default:', JSON.stringify(await th()));
await shot('01-login-light');
const chips = await page.$$('.chip'); await chips[0].click(); await wait(900);
await go('#/home'); await shot('02-home-light');
console.log('home light:', JSON.stringify(await th()));
await go('#/library'); await shot('03-library-light');
await go('#/plan');
await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('ولّد'))?.click());
await wait(900); await shot('04-plan-light');
await go('#/settings'); await shot('05-settings-light');
// toggle to dark from the corner switch
await page.click('.theme-toggle'); await wait(600);
console.log('after toggle:', JSON.stringify(await th()));
await shot('06-settings-dark');
// persistence across reload
await page.goto(URL, { waitUntil: 'networkidle2' }); await wait(900);
console.log('after reload:', JSON.stringify(await th()));
await go('#/library'); await shot('07-library-dark');
// back to light via settings switch
await go('#/settings');
await page.evaluate(() => document.querySelector('.card .switch')?.click() || document.querySelector('.switch')?.click());
await wait(600);
console.log('settings switch -> ', JSON.stringify(await th()));
await shot('08-settings-light2');
// mobile light
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await go('#/home'); await shot('09-home-light-mobile');
await page.click('.menu-btn'); await wait(500); await shot('10-drawer-light-mobile');
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none');
await B.close();
