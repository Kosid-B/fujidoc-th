-- 0010_document_storage_bucket
-- document_revisions.file_storage_key ชี้มาที่นี่ — ก่อนหน้านี้ไม่มี bucket เลย
-- ⚠️ private เสมอ: เอกสาร ISO มีชั้นความลับ (documents.confidentiality)
--    bucket สาธารณะ = ใครมี URL ก็เปิดได้ ข้ามทั้ง RLS และการควบคุมการเข้าถึงข้อ 7.5.3
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents','documents', false, 52428800,
  array['application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'application/msword','application/vnd.ms-excel',
        'image/png','image/jpeg','image/tiff'])
on conflict (id) do nothing;

do $$
declare pfx text;
begin
  select case when exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
                           where n.nspname='ems_private' and p.proname='ems_is_member')
              then 'ems_private.' else '' end into pfx;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='docs_read') then
    execute format($f$create policy docs_read on storage.objects for select
      using (bucket_id = 'documents' and %sems_is_member())$f$, pfx);
  end if;
  if not exists (select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='docs_write') then
    execute format($f$create policy docs_write on storage.objects for insert
      with check (bucket_id = 'documents' and %sems_can_write())$f$, pfx);
  end if;
  -- ⚠️ ไม่มี policy update/delete โดยตั้งใจ — ข้อ 7.5.3 ต้องควบคุมการเปลี่ยนแปลง
  --    ไฟล์ที่อนุมัติแล้วต้องแก้ไม่ได้ · ถอนไฟล์ต้องผ่าน service_role ซึ่งทิ้งร่องรอยใน audit_events
end $$;
