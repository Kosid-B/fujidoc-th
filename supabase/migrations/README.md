# Migrations — FujiDoc EMS (ISO 14001:2026)

Supabase project: `omlpdijziztrtwznrodw` (FujiDoc-TH · ap-south-1 · PG 17.6)

ทั้ง 13 ไฟล์ **apply ลงฐานจริงแล้ว** และ **บันทึกในประวัติ migration ครบแล้ว**
(`supabase_migrations.schema_migrations` มี 13 แถว ตรงกับ 13 ไฟล์นี้ทุกตัว)
→ `supabase db reset` / สร้าง environment ใหม่ ทำได้เลย ไม่ต้อง repair อะไรอีก

## ทำไมชื่อไฟล์ขึ้นต้นด้วยตัวเลขยาว

Supabase CLI ใช้ **ตัวเลข 14 หลักหน้าชื่อไฟล์เป็น "version"** ถ้าตั้งชื่อ `0001_...sql`
CLI จะมองว่าเป็นคนละตัวกับที่บันทึกไว้ในฐาน แล้วสั่งรันซ้ำ → พัง
ชื่อไฟล์จึงเป็น `<timestamp>_<เลขลำดับเดิม>_<ชื่อ>.sql` เพื่อให้ทั้ง CLI และคนอ่านเข้าใจตรงกัน

**ห้ามเปลี่ยนชื่อไฟล์เหล่านี้** — ตัวเลข 14 หลักต้องตรงกับที่บันทึกในฐานเป๊ะ ๆ

| ไฟล์ | ทำอะไร |
|---|---|
| `20260818050001_0001_ems_schema.sql` | โครง EMS 39 ตาราง + enum + RLS + ข้อกำหนด ISO 14001:2026 ครบ 49 ข้อ |
| `20260818050002_0002_fujita_org.sql` | ผังองค์กร Fujita 25 แผนก (จาก FM-HR-019) — **ไม่มีชื่อพนักงาน (PDPA)** |
| `20260818050003_0003_fix_view_security.sql` | ปิดช่องโหว่ view อ่านข้ามสิทธิ์ (`security_invoker`) |
| `20260818050004_0004_fix_function_search_path.sql` | ตรึง `search_path` ทุกฟังก์ชัน + view เฝ้าระวัง `ems_security_check` |
| `20260818055205_0005_harden_ems_helpers_and_anon_grants.sql` | ย้าย helper ไป schema `ems_private` + ถอนสิทธิ์ `anon` |
| `20260818055422_0006_dedupe_checklist_items.sql` | ล้างรายการเช็กลิสต์ซ้ำ 36→18 + unique key |
| `20260818061428_0007_multi_standard_legal_lca.sql` | รองรับหลายมาตรฐาน + ทะเบียนกฎหมาย 11 หมวด + LCA |
| `20260818062131_0008_document_auto_check.sql` | ตรวจเอกสารอัตโนมัติ — ทุกข้อที่ตรวจพบต้องบอก "ผิดอะไร" + "แก้ยังไง" |
| `20260819035443_0009_sync_iso14001_clauses.sql` | เติม `iso_clauses` ISO14001 จาก 12 → 49 ข้อ + view เฝ้าระวังส่วนต่าง |
| `20260819035535_0010_document_storage_bucket.sql` | bucket `documents` (private, 50MB) — **จงใจไม่มีสิทธิ์ update/delete** (7.5.3) |
| `20260819040157_0011_autocheck_and_approval_gate.sql` | trigger ตรวจอัตโนมัติตอนอัปโหลด + กันอนุมัติเมื่อมีข้อบกพร่องระดับ blocker |
| `20260819040619_0012_dashboard_and_due_views.sql` | `ems_due_soon` / `ems_andon` / `ems_dashboard` |
| `20260819040758_0013_ems_audit_trail.sql` | audit trail 30 ตาราง — บันทึกเฉพาะคอลัมน์ที่เปลี่ยนจริง |

## ตรวจว่าระบบยังปลอดภัยอยู่

สองอันนี้ **ต้องได้ 0 เสมอ** ถ้าไม่ใช่ 0 แปลว่ามีอะไรหลุด:

```sql
select count(*) from ems_security_check;    -- ฟังก์ชัน/view ที่ยังไม่ปลอดภัย
select count(*) from ems_clause_sync_gap;   -- ข้อกำหนดที่สองตารางไม่ตรงกัน
```

## สิ่งที่ยังต้องตัดสินใจ (ไม่ใช่บั๊ก — เป็นทางแยกที่ต้องเลือก)

1. **ระบบผู้ใช้ซ้อนกันอยู่ 2 ชุด** — `public.users` มี `password_hash` ของตัวเอง และ
   **ไม่ผูกกับ `auth.users`** ส่วนตาราง `ems_member` ผูกกับ `auth.users`
   ⇒ ถ้า login ด้วยระบบเดิม `auth.uid()` จะเป็น null และ **RLS ของ EMS จะไม่ยอมให้ใครเข้าเลย**
   ต้องเลือก: (ก) ย้ายไปใช้ Supabase Auth หรือ (ข) คงระบบเดิมแล้วให้ backend เรียกด้วย service_role

2. **ตารางข้อกำหนดซ้อนกันอยู่ 2 ตาราง** — `iso_clauses` (ISO9001 30 + ISO14001 49)
   กับ `ems_clause` (ISO14001 49) · ตอนนี้ sync ตรงกันแล้ว แต่ระยะยาวควรรวมเหลือตารางเดียว
