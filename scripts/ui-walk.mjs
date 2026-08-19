// เดินให้ครบทุกหน้าบนเบราว์เซอร์จริง โดยจำลองคำตอบของฐานข้อมูล
//
// สามเฟส:
//   1. ทุกหน้าเรนเดอร์ออก ไม่มี error บน console
//   2. ผู้ที่ล็อกอินแล้วแต่ยังไม่ใช่สมาชิก EMS ต้องถูกกั้น
//   3. ทุกข้อความบนปุ่ม/เมนู/ป้าย ต้องผ่านคอนทราสต์ 4.5:1 ทั้งโหมดสว่างและมืด
//
// ข้อมูลจำลองอยู่ที่ src/fixtures/demoFixtures.ts (เป็น .ts โดยตั้งใจ —
// ตัวตรวจชนิดข้อมูลจะบังคับให้ทุกแถวมีหน้าตาตรงกับตารางจริง
// ไฟล์จำลองที่เขียนอะไรก็ได้เคยกุค่าผิดชนิดจนปิดบั๊กของหน้าจอเอาไว้เอง)
import { chromium } from 'playwright';
import { buildSync } from 'esbuild';

const REF  = 'omlpdijziztrtwznrodw';
const BASE = process.env.WALK_BASE ?? 'http://localhost:4174';
const PAGES = ['dash','context','party','dept','proc','aspects','legal','risk','obj','lca',
               'control','docs','check','emerg','supp','mon','cal','audit','capa','review'];

const bundled = buildSync({
  entryPoints: ['src/fixtures/demoFixtures.ts'],
  bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent',
}).outputFiles[0].text;
const { FIXTURES, MEMBER, FIXTURE_USER } =
  await import('data:text/javascript;base64,' + Buffer.from(bundled).toString('base64'));

// ปรับได้ระหว่างรัน เพื่อทดสอบด่านสิทธิ์ในเฟสที่สอง
let memberRows = [MEMBER];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

await ctx.route('**/fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '' }));
await ctx.route(`**://${REF}.supabase.co/**`, route => {
  const url = new URL(route.request().url());
  if (url.pathname.startsWith('/auth/v1/')) {
    return route.fulfill({ status: 200, contentType: 'application/json',
      body: JSON.stringify({ ...FIXTURE_USER, aud: 'authenticated' }) });
  }
  const table = url.pathname.replace('/rest/v1/', '').split('?')[0];
  let body = table === 'ems_member' ? memberRows : (FIXTURES[table] ?? []);
  // single()/maybeSingle() ขอ header นี้ และคาดหวังอ็อบเจกต์ ไม่ใช่อาร์เรย์
  const wantsObject = (route.request().headers()['accept'] ?? '').includes('vnd.pgrst.object');
  if (wantsObject && Array.isArray(body)) body = body[0] ?? null;
  return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
});

const page = await ctx.newPage();
const errs = [];
page.on('console', m => {
  if (m.type() === 'error' && !/ERR_CONNECTION|Failed to load resource/.test(m.text())) errs.push(m.text());
});
page.on('pageerror', e => errs.push('pageerror: ' + e.message));

await page.goto(BASE);
await page.evaluate(({ ref, user }) => {
  localStorage.setItem(`sb-${ref}-auth-token`, JSON.stringify({
    access_token: 'fake', token_type: 'bearer', expires_in: 86400,
    expires_at: Math.floor(Date.now() / 1000) + 86400, refresh_token: 'fake',
    user: { ...user, aud: 'authenticated', app_metadata: {}, user_metadata: {},
            created_at: '2026-01-01T00:00:00Z' },
  }));
}, { ref: REF, user: FIXTURE_USER });

// ── เฟสที่หนึ่ง: ทุกหน้าเรนเดอร์ ─────────────────────────────────────
const report = [];
for (const p of PAGES) {
  const before = errs.length;
  await page.goto(`${BASE}#/${p}`);
  await page.reload();            // เปลี่ยนเฉพาะ hash ไม่ทำให้แอปบูตใหม่ ต้องสั่ง reload เอง
  await page.waitForTimeout(500);
  const h1 = await page.evaluate(() => document.querySelector('.head h1')?.textContent ?? '(no h1)');
  const bodyChars = await page.evaluate(() => document.querySelector('.body')?.innerHTML.length ?? 0);
  const lamps = await page.evaluate(() => document.querySelectorAll('.lamp').length);
  // ค่า enum ที่หลุดออกมาเป็นภาษาอังกฤษดิบ = ลืมใส่คำแปลใน labels.ts
  const rawEnums = await page.evaluate(() => {
    const t = document.querySelector('.body')?.innerText ?? '';
    const suspects = ['significant','not_significant','pending','raw_material','end_of_life',
                      'production','transport','normal','abnormal','emergency','engineering',
                      'administrative','substitution','elimination','minor_nc','major_nc',
                      'observation','conformity','in_progress','planned','reported','legal',
                      'influence','control','quantitative','machine_sales','plant','admin'];
    return suspects.filter(w => new RegExp(`(^|[\\s>(])${w}([\\s<).,]|$)`).test(t));
  });
  report.push({ page: p, h1, bodyChars, lamps, newErrors: errs.length - before,
                rawEnums: rawEnums.join(',') || '—' });
  if (['dash','capa','check','legal'].includes(p)) await page.screenshot({ path: `/tmp/pg-${p}.png`, fullPage: true });
}

console.table(report);
console.log('errors:', errs.length ? errs : 'none');

const broken = report.filter(r => r.bodyChars === 0 || r.h1 === '(no h1)' || r.newErrors > 0);
if (broken.length) {
  console.error('หน้าที่มีปัญหา:', broken.map(b => b.page).join(', '));
  await browser.close();
  process.exit(1);
}
const leaked = report.filter(r => r.rawEnums !== '—');
if (leaked.length) {
  console.error('พบค่า enum ที่ยังไม่ได้แปลเป็นภาษาไทยบนหน้าจอ:');
  for (const r of leaked) console.error(`   ${r.page}: ${r.rawEnums}`);
  await browser.close();
  process.exit(1);
}
console.log(`ผ่านครบ ${report.length} หน้า · ไม่มีค่า enum หลุดออกหน้าจอ`);

// ── เฟสที่สอง: ด่านสิทธิ์ ───────────────────────────────────────────
memberRows = [];
await page.goto(`${BASE}#/dash`);
await page.reload();
await page.waitForTimeout(600);
await page.screenshot({ path: '/tmp/pg-gate.png', fullPage: true });
const gateText  = await page.evaluate(() => document.body.innerText);
const railShown = await page.evaluate(() => document.querySelectorAll('.rail-a').length);

if (!gateText.includes('ยังไม่ได้เป็นสมาชิกระบบ')) {
  console.error('ด่านสิทธิ์ไม่ทำงาน — ผู้ที่ไม่ใช่สมาชิกไม่เจอจอแจ้งเตือน');
  console.error('สิ่งที่เห็นแทน:', gateText.slice(0, 200));
  await browser.close();
  process.exit(1);
}
if (railShown > 0) {
  console.error(`ด่านสิทธิ์รั่ว — ผู้ที่ไม่ใช่สมาชิกยังเห็นเมนู ${railShown} รายการ`);
  await browser.close();
  process.exit(1);
}
console.log('ด่านสิทธิ์: ผู้ที่ไม่ใช่สมาชิกถูกกั้นถูกต้อง');

// ── เฟสที่สาม: อ่านออกไหม ───────────────────────────────────────────
// เคยพลาดมาแล้ว: กฎสลับสีตัวอักษรของธีมมืดเขียนไว้นอก media query
// ตัวเลือก :root:not([data-theme="light"]) จึงตรงกับโหมดสว่างด้วย
// ทำให้ปุ่มที่กดไม่ได้มีสีตัวอักษรเท่ากับสีพื้นหลังพอดี — ตรวจชนิดข้อมูลกับ build ไม่มีทางจับได้
memberRows = [MEMBER];
const contrastReport = [];
for (const scheme of ['light', 'dark']) {
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(`${BASE}#/capa`);
  await page.reload();
  await page.waitForTimeout(600);
  await page.locator('.kc').first().click();
  await page.waitForTimeout(400);

  const r = await page.evaluate(() => {
    const parse = (c) => {
      const n = (c.match(/[\d.]+/g) ?? ['0','0','0']).map(Number);
      return { r: n[0] ?? 0, g: n[1] ?? 0, b: n[2] ?? 0, a: n[3] ?? 1 };
    };
    // พื้นหลังโปร่งแสงต้องผสมกับสิ่งที่อยู่ข้างหลังก่อน ไม่งั้น rgba(255,255,255,.07)
    // บนแถบสีเข้มจะถูกอ่านว่าเป็นสีขาวทึบ แล้วรายงานว่าคอนทราสต์ 1:1 ทั้งที่อ่านได้สบาย
    const over = (fg, bg) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    });
    const effectiveBg = (el) => {
      const layers = [];
      for (let n = el; n; n = n.parentElement) {
        const c = parse(getComputedStyle(n).backgroundColor);
        if (c.a === 0) continue;
        layers.push(c);
        if (c.a === 1) break;
      }
      if (layers.length === 0) return { r: 255, g: 255, b: 255, a: 1 };
      return layers.reduceRight((acc, c) => over(c, acc));
    };
    const lum = (c) => {
      const [r, g, b] = [c.r, c.g, c.b].map(v => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const out = [];
    for (const el of document.querySelectorAll('.go, .rail-a, .pill, .blocked, .f, .demo-text')) {
      if (!(el.innerText || '').trim()) continue;
      const bg = effectiveBg(el);
      const fg = over(parse(getComputedStyle(el).color), bg);
      const l1 = lum(fg), l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      out.push({ sel: el.className, text: el.innerText.replace(/\s+/g, ' ').slice(0, 30),
                 ratio: Math.round(ratio * 100) / 100 });
    }
    return out;
  });

  // 4.5:1 คือเกณฑ์ข้อความปกติของ WCAG AA — ปุ่มหลักในระบบนี้ใช้ตัวอักษร 14px จึงเข้าเกณฑ์นี้
  const bad = r.filter(x => x.ratio < 4.5);
  contrastReport.push({ scheme, checked: r.length, failed: bad.length });
  if (bad.length) {
    console.error(`คอนทราสต์ไม่ผ่านในโหมด ${scheme}:`);
    for (const x of bad) console.error(`   ${x.ratio}:1  "${x.text}"  (${x.sel})`);
    await browser.close();
    process.exit(1);
  }
}
console.table(contrastReport);
console.log('คอนทราสต์: ผ่านเกณฑ์ 4.5:1 ทั้งโหมดสว่างและมืด');

await browser.close();
