// เดินให้ครบทุกหน้าโดยจำลองคำตอบของฐาน — พิสูจน์ว่า "โค้ดถูกเรียกจริง" ไม่ใช่แค่คอมไพล์ผ่าน
import { chromium } from 'playwright';

const REF  = 'omlpdijziztrtwznrodw';
const BASE = 'http://localhost:4174';
const PAGES = ['dash','context','party','dept','proc','aspects','legal','risk','obj','lca',
               'control','docs','check','emerg','supp','mon','cal','audit','capa','review'];

const ANDON = { nc_open:3, nc_late:1, ca_unverified:2, aspect_pending:0, dept_no_aspect:2,
                overdue_total:1, due_30d:4, doc_blockers:1, gap_alerts:2 };
const DASHBOARD = [
  { sort_order:1, module_key:'aspects', title_th:'ลักษณะปัญหาสิ่งแวดล้อม', clause_no:'6.1.2',
    page:'aspects', total:12, attention:2, attention_label:'รอสื่อสาร', ok_percent:83, tone:'warn' },
  { sort_order:2, module_key:'capa', title_th:'ความไม่สอดคล้อง', clause_no:'10.2',
    page:'capa', total:5, attention:1, attention_label:'เลยกำหนด', ok_percent:60, tone:'stop' },
];
const NC = [
  { id:'11111111-1111-1111-1111-111111111111', code:'NC-2569-001', source:'ตรวจติดตามภายใน',
    audit_finding_id:null, clause_no:'8.1', description:'ถังขยะอันตรายไม่ติดป้ายชี้บ่ง',
    detected_at:'2026-08-01T00:00:00Z', correction:null, consequences_handled:false,
    cause_analysis:null, similar_checked:false, status:'open', responsible:'หัวหน้าคลังสินค้า',
    created_at:'2026-08-01T00:00:00Z', updated_at:'2026-08-01T00:00:00Z', standard:'ISO14001' },
  { id:'22222222-2222-2222-2222-222222222222', code:'NC-2569-002', source:'ตรวจพื้นที่',
    audit_finding_id:null, clause_no:'6.1.3', description:'รายงานตรวจวัดอากาศส่งช้ากว่ากำหนด',
    detected_at:'2026-06-20T00:00:00Z', correction:'ส่งรายงานย้อนหลังแล้ว', consequences_handled:true,
    cause_analysis:'ไม่มีผู้รับผิดชอบชัดเจน', similar_checked:false, status:'cause_analysed',
    responsible:'ผู้จัดการ PE', created_at:'2026-06-20T00:00:00Z', updated_at:'2026-06-20T00:00:00Z',
    standard:'ISO14001' },
];
const SUMMARY = [{ revision_id:'33333333-3333-3333-3333-333333333333', document_no:'PD-EN-003',
  title_th:'การควบคุมน้ำทิ้ง', revision_label:'Rev.02', status:'review', compliance_score:72,
  blocker:1, major:2, minor:1, checked_at:'2026-08-18T00:00:00Z' }];

const MEMBER = { user_id:'u1', full_name:'ผู้ดูแลระบบทดสอบ', department:'ISO', role:'admin',
                 active:true, created_at:'2026-01-01T00:00:00Z', department_id:null,
                 job_level:null, reports_to:null };

// ปรับได้ระหว่างรัน เพื่อทดสอบด่านสิทธิ์ในเฟสที่สอง
let memberRows = [MEMBER];

const FIXTURES = {
  ems_andon: ANDON, ems_dashboard: DASHBOARD, ems_nonconformity: NC,
  document_check_summary: SUMMARY,
  ems_gap_alert: [{ clause_no:'9.1.2', issue:'ยังไม่เคยประเมินการปฏิบัติตามกฎหมาย' }],
  ems_due_soon: [{ kind:'สอบเทียบเครื่องมือ', clause_no:'9.1.1', page:'cal', ref_code:'EQ-004',
                   title:'เครื่องวัด pH น้ำทิ้ง', department:'MTN', due_date:'2026-09-01', days_left:13 }],
  ems_dept_without_aspect: [{ code:'NNC', name_en:'Nut & Nozzle CNC', name_th:'นัตนอซเซิล·CNC' }],
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport:{ width:1440, height:900 } });

await ctx.route('**/fonts.googleapis.com/**', r => r.fulfill({ status:200, body:'' }));
await ctx.route(`**://${REF}.supabase.co/**`, route => {
  const url = new URL(route.request().url());
  const table = url.pathname.replace('/rest/v1/', '').split('?')[0];
  if (url.pathname.startsWith('/auth/v1/')) {
    return route.fulfill({ status:200, contentType:'application/json',
      body: JSON.stringify({ id:'u1', email:'iso@fujita.example', aud:'authenticated' }) });
  }
  let body = table === 'ems_member' ? memberRows : (FIXTURES[table] ?? []);
  // single()/maybeSingle() ขอ header นี้ และคาดหวัง "อ็อบเจกต์" ไม่ใช่ "อาร์เรย์"
  // ถ้าตอบเป็นอาร์เรย์ไปตรง ๆ ตัวจำลองจะไม่เหมือนของจริง แล้วเทสต์จะเชื่อถือไม่ได้
  const wantsObject = (route.request().headers()['accept'] ?? '').includes('vnd.pgrst.object');
  if (wantsObject && Array.isArray(body)) body = body[0] ?? null;
  return route.fulfill({ status:200, contentType:'application/json', body: JSON.stringify(body) });
});

const page = await ctx.newPage();
const errs = [];
page.on('console', m => { if (m.type()==='error' && !/ERR_CONNECTION|Failed to load resource/.test(m.text())) errs.push(m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));

await page.goto(BASE);
await page.evaluate(ref => {
  const exp = Math.floor(Date.now()/1000) + 86400;
  localStorage.setItem(`sb-${ref}-auth-token`, JSON.stringify({
    access_token:'fake', token_type:'bearer', expires_in:86400, expires_at:exp,
    refresh_token:'fake', user:{ id:'u1', email:'iso@fujita.example', aud:'authenticated',
      app_metadata:{}, user_metadata:{}, created_at:'2026-01-01T00:00:00Z' },
  }));
}, REF);

const report = [];
for (const p of PAGES) {
  const before = errs.length;
  await page.goto(`${BASE}#/${p}`);
  await page.reload();            // เปลี่ยนเฉพาะ hash ไม่ทำให้แอปบูตใหม่ ต้องสั่ง reload เอง
  await page.waitForTimeout(500);
  const h1 = await page.evaluate(() => document.querySelector('.head h1')?.textContent ?? '(no h1)');
  const bodyLen = await page.evaluate(() => document.querySelector('.body')?.innerHTML.length ?? 0);
  const lamps = await page.evaluate(() => document.querySelectorAll('.lamp').length);
  report.push({ page:p, h1, bodyChars:bodyLen, lamps, newErrors: errs.length - before });
  if (['dash','capa','check','legal'].includes(p))
    await page.screenshot({ path:`/tmp/pg-${p}.png`, fullPage:true });
}

console.table(report);
console.log('errors:', errs.length ? errs : 'none');

// หน้าที่เรนเดอร์ไม่ออกจะได้ bodyChars = 0 — ต้องทำให้ CI ตกทันที
// ไม่งั้นสคริปต์นี้จะกลายเป็น "รันแล้วเขียว" ที่ไม่ได้ตรวจอะไรเลย
const broken = report.filter(r => r.bodyChars === 0 || r.h1 === '(no h1)' || r.newErrors > 0);
if (broken.length) {
  console.error('หน้าที่มีปัญหา:', broken.map(b => b.page).join(', '));
  await browser.close();
  process.exit(1);
}
console.log(`ผ่านครบ ${report.length} หน้า`);

// ── เฟสที่สอง: ด่านสิทธิ์ ───────────────────────────────────────────
// เข้าสู่ระบบได้แต่ยังไม่ได้เป็นสมาชิก EMS ต้องเจอจอที่อธิบายเรื่องนี้
// ไม่ใช่จอเปล่าที่ทำให้เข้าใจผิดว่าระบบยังไม่มีข้อมูล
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

// ── เฟสที่สาม: อ่านออกไหม ────────────────────────────────────────────
// เคยพลาดมาแล้ว: กฎสลับสีตัวอักษรของธีมมืดเขียนไว้นอก media query
// ตัวเลือก :root:not([data-theme="light"]) จึงตรงกับโหมดสว่างด้วย (โหมดสว่างไม่มี attribute นี้)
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
    for (const el of document.querySelectorAll('.go, .rail-a, .pill, .blocked, .f')) {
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
  const bad = r.filter(x => x.ratio < 4.5 && x.text.trim() !== '');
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
