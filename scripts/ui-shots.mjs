// ถ่ายภาพหน้าจอทุกหน้าจากแอปที่รันจริง โดยใช้ "ข้อมูลจำลองชุดเดียวกับที่ชุดทดสอบใช้"
// เพื่อให้ภาพที่เอาไปนำเสนอตรงกับสิ่งที่ถูกตรวจแล้วเสมอ ไม่ใช่ชุดข้อมูลที่แต่งขึ้นเฉพาะกิจ
import { chromium } from 'playwright';
import { buildSync } from 'esbuild';

const REF  = 'omlpdijziztrtwznrodw';
const BASE = process.env.WALK_BASE ?? 'http://localhost:4174';
const OUT  = process.env.SHOT_DIR ?? '/tmp/shots';

const PAGES = ['dash','context','party','dept','proc','aspects','legal','risk','obj','lca',
               'control','docs','check','emerg','supp','mon','cal','audit','capa','review'];

const bundled = buildSync({
  entryPoints: ['src/fixtures/demoFixtures.ts'],
  bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent',
}).outputFiles[0].text;
const { FIXTURES, MEMBER, FIXTURE_USER } =
  await import('data:text/javascript;base64,' + Buffer.from(bundled).toString('base64'));

let memberRows = [MEMBER];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1500, height: 940 } });
await ctx.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '' }));
await ctx.route(`**://${REF}.supabase.co/**`, route => {
  const u = new URL(route.request().url());
  if (u.pathname.startsWith('/auth/v1/'))
    return route.fulfill({ status: 200, contentType: 'application/json',
      body: JSON.stringify({ ...FIXTURE_USER, aud: 'authenticated' }) });
  const table = u.pathname.replace('/rest/v1/', '').split('?')[0];
  let body = table === 'ems_member' ? memberRows : (FIXTURES[table] ?? []);
  const wantsObject = (route.request().headers()['accept'] ?? '').includes('vnd.pgrst.object');
  if (wantsObject && Array.isArray(body)) body = body[0] ?? null;
  return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
});

const page = await ctx.newPage();
await page.goto(BASE);
await page.evaluate(({ ref, user }) => {
  localStorage.setItem(`sb-${ref}-auth-token`, JSON.stringify({
    access_token: 'x', token_type: 'bearer', expires_in: 86400,
    expires_at: Math.floor(Date.now() / 1000) + 86400, refresh_token: 'x',
    user: { ...user, aud: 'authenticated', app_metadata: {}, user_metadata: {},
            created_at: '2026-01-01T00:00:00Z' },
  }));
}, { ref: REF, user: FIXTURE_USER });

const shot = async (name, theme = 'light') => {
  await page.emulateMedia({ colorScheme: theme });
  await page.waitForTimeout(320);
  await page.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 78, fullPage: true });
};
const open = async (key) => {
  await page.goto(`${BASE}#/${key}`);
  await page.reload();
  await page.waitForTimeout(650);
};

for (const key of PAGES) { await open(key); await shot(key); }

await open('check');
await page.locator('tbody tr').first().click(); await page.waitForTimeout(600);
await shot('check-panel');

await open('capa');
await page.locator('.kc').first().click(); await page.waitForTimeout(600);
await shot('capa-panel');

for (const k of ['dash','capa','check']) { await open(k); await shot(`${k}-dark`, 'dark'); }
await page.emulateMedia({ colorScheme: 'light' });

memberRows = [];
await open('dash');
await shot('gate');

memberRows = [MEMBER];
await page.evaluate(ref => localStorage.removeItem(`sb-${ref}-auth-token`), REF);
await open('dash');
await shot('signin');

await browser.close();
console.log('ถ่ายภาพเสร็จ');
