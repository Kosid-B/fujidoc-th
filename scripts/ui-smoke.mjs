import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:4173';
const out  = process.argv[3] ?? '/tmp/shot.png';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));

await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);

const rootHtml = await page.evaluate(() => document.getElementById('root')?.innerHTML.length ?? 0);
const heading  = await page.evaluate(() => document.querySelector('h1,h2')?.textContent ?? '(none)');
await page.screenshot({ path: out, fullPage: true });

console.log(JSON.stringify({ rootHtmlLength: rootHtml, heading, consoleErrors: errs }, null, 2));
await browser.close();
