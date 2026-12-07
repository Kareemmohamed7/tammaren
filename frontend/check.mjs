import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
page.on('requestfailed', r => console.log('FAILED:', r.url().slice(-70), r.failure()?.errorText));
await page.goto('file:///downloads/smartgym/frontend/dist/index.html', { waitUntil: 'networkidle2' });
await page.screenshot({ path: '/downloads/shots/01-login.png' });
console.log('has fonts:', await page.evaluate(() => getComputedStyle(document.body).fontFamily));
await browser.close();
