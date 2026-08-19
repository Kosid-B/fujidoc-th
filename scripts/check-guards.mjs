// กลไกกันพลาดสองตัวที่ "ต้องได้ 0 เสมอ"
//   ems_security_check   — view/function ที่เปิดช่องให้อ่านข้ามสิทธิ์
//   ems_clause_sync_gap  — ทะเบียนข้อกำหนดสองตารางไม่ตรงกัน
// ทั้งสอง view ถูกจำกัดสิทธิ์ไว้ จึงต้องใช้ service-role key ในการอ่าน
// ถ้าไม่มีคีย์ สคริปต์นี้จะ "ข้าม" ไม่ใช่ "ผ่าน" — สองอย่างนี้ต้องแยกให้ขาด
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.log('ข้าม: ยังไม่ได้ตั้ง SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');
  console.log('     (ไม่ได้แปลว่าผ่าน — แปลว่ายังไม่ได้ตรวจ)');
  process.exit(0);
}

const read = async (view) => {
  const r = await fetch(`${url}/rest/v1/${view}?select=*`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!r.ok) throw new Error(`${view}: HTTP ${r.status} ${await r.text()}`);
  return r.json();
};

let bad = 0;
for (const view of ['ems_security_check', 'ems_clause_sync_gap']) {
  const rows = await read(view);
  if (rows.length === 0) {
    console.log(`✓ ${view} = 0`);
  } else {
    bad += rows.length;
    console.error(`✗ ${view} พบ ${rows.length} รายการ:`);
    for (const row of rows) console.error('   ', JSON.stringify(row));
  }
}
process.exit(bad === 0 ? 0 : 1);
