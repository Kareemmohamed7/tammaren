import puppeteer from 'puppeteer-core';
const B = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'] });
const page = await B.newPage();
await page.setViewport({ width: 1440, height: 1000 });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
page.on('requestfailed', r => errs.push('FAILED ' + r.url().slice(-60)));
await page.goto('file:///downloads/smartgym/frontend/dist/index.html', { waitUntil: 'networkidle2' });
await page.screenshot({ path: '/downloads/shots/01-login.png' });
// login as member
const chips = await page.$$('.chip');
await chips[0].click();
await new Promise(r => setTimeout(r, 1200));
await page.screenshot({ path: '/downloads/shots/02-home.png', fullPage: false });
console.log('after login hash:', await page.evaluate(() => location.hash));
console.log('h1:', await page.$eval('h1', e => e.textContent));
// go to library
await page.evaluate(() => location.hash = '#/library');
await new Promise(r => setTimeout(r, 900));
await page.screenshot({ path: '/downloads/shots/03-library.png' });
const cards = await page.$$('.g3 .card');
console.log('library cards:', cards.length);
// open first exercise
await cards[0].click();
await new Promise(r => setTimeout(r, 900));
await page.screenshot({ path: '/downloads/shots/04-exercise.png' });
const vid = await page.$eval('video', v => ({ src: v.getAttribute('src'), ready: v.readyState, dur: v.duration }));
console.log('video:', vid);
await page.click('.vplayer .play');
await new Promise(r => setTimeout(r, 1500));
const playing = await page.$eval('video', v => ({ paused: v.paused, t: v.currentTime, err: v.error && v.error.code }));
console.log('playing:', playing);
await page.screenshot({ path: '/downloads/shots/05-exercise-playing.png' });
console.log('ERRORS', errs);
await B.close();
