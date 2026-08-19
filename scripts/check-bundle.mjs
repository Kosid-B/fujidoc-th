// "build ผ่าน" ไม่ได้แปลว่า "โค้ดอยู่ในไฟล์ที่ build ออกมา"
//
// เจอของจริงมาแล้ว: ถ้าไม่ตั้ง VITE_SUPABASE_* ตอน build ค่า isConfigured จะกลายเป็น
// ค่าคงที่ false ตั้งแต่ตอนคอมไพล์ Rollup จึงพิสูจน์ได้ว่าโค้ดหลัง early return ไปไม่ถึง
// แล้วตัดทิ้งทั้งแอป — ผลคือ build สำเร็จ ไม่มี error แต่ได้บันเดิลที่มีแต่ React กับ supabase-js
// (365 KB แทนที่จะเป็น 420 KB) ตัวตรวจนี้จับกรณีนั้น
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'dist/assets';
const files = readdirSync(dir).filter(f => f.endsWith('.js'));
if (files.length === 0) {
  console.error('ไม่พบไฟล์ .js ใน dist/assets');
  process.exit(1);
}

const src = files.map(f => readFileSync(join(dir, f), 'utf8')).join('\n');

// เลือกเครื่องหมายจากคนละส่วนของแอป เพื่อให้จับได้ว่าส่วนไหนหาย ไม่ใช่แค่ "มีอะไรอยู่บ้าง"
const MARKERS = [
  ['ชั้นเรียกข้อมูล',   'ems_andon'],
  ['แถบเมนู',           'rail-brand'],
  ['ด่านสิทธิ์',         'ems_bootstrap_admin'],
  ['หน้าคัมบัง 10.2',   'cause_analysed'],
  ['หน้าตรวจเอกสาร',    'document_check_summary'],
];

const missing = MARKERS.filter(([, m]) => !src.includes(m));
for (const [name, m] of MARKERS) {
  console.log(`${src.includes(m) ? '✓' : '✗'} ${name} (${m})`);
}

if (missing.length) {
  console.error(`\nขาด ${missing.length} ส่วนในบันเดิล — น่าจะ build โดยไม่ได้ตั้ง VITE_SUPABASE_*`);
  process.exit(1);
}
console.log(`\nครบทุกส่วน · ขนาดรวม ${(src.length / 1024).toFixed(0)} KB`);
