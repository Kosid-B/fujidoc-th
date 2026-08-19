# FujiDoc-TH-System (local)

Internal Document Control — Fujita Rashi Thailand (FRT)
ISO 9001 / ISO 14001 clause 7.5
CI: #E60012 (red) · #FF6900 (orange) · Noto Sans JP/Thai

## โครงสร้าง

docs\      PRD, Backlog/Matrix, Wireframes, API, CI theme
db\        SCHEMA.sql, SEED.sql
design\    Miro board URL, CI notes
app\       Next.js + Prisma scaffold
scripts\   setup / utility scripts
imports\   Master List, PD-DC-001, Excel เดิม
backups\   สำรองก่อน migrate

## GitHub
[github.com](https://github.com/Kosid-BTC/fujidoc-th)

## ขั้นถัดไป
1. วางไฟล์ที่ดาวน์โหลดจากแชทลง docs\ และ db\
2. cd app → copy .env.example เป็น .env → ใส่ DATABASE_URL
3. npm install && npx prisma generate && npx prisma db push && npm run db:seed
4. npm run dev
