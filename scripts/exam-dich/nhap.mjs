#!/usr/bin/env node
/**
 * Đưa bản dịch của scripts/exam-dich/dich.mjs vào đúng bộ nhớ đệm phòng ôn đang dùng (app_settings, khoá exam_dich:<băm đường ảnh>).
 *   node scripts/exam-dich/nhap.mjs <tệp.jsonl>           thử, chỉ báo số
 *   node scripts/exam-dich/nhap.mjs <tệp.jsonl> --apply   ghi thật
 * Không đè bản đã có (có thể là bản người dùng vừa nhận). Chạy lại nhiều lần vẫn an toàn.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { PrismaClient } from '@prisma/client';

const khoa = (url) => `exam_dich:${createHash('sha256').update(url).digest('hex').slice(0, 32)}`;
const tep = process.argv[2]; if (!tep) { console.error('Thiếu tệp .jsonl'); process.exit(1); }
const m = new Map();
for (const l of fs.readFileSync(tep, 'utf8').split('\n').filter(Boolean)) { const x = JSON.parse(l); if (!x.ok) continue; const { en, vi, pa, tu } = x.ban; const v = JSON.stringify({ en, vi, pa, tu: Array.isArray(tu) ? tu : [] }); for (const u of [x.url, ...(x.trung ?? [])]) m.set(khoa(u), v); }
const p = new PrismaClient(); const khoas = [...m.keys()]; const co = new Set();
for (let i = 0; i < khoas.length; i += 500) for (const r of await p.appSetting.findMany({ where: { key: { in: khoas.slice(i, i + 500) } }, select: { key: true } })) co.add(r.key);
const moi = khoas.filter((k) => !co.has(k)); console.log(`${m.size} trang trong tệp, ${co.size} đã có, ${moi.length} sẽ thêm`);
if (process.argv.includes('--apply')) { let n = 0; for (let i = 0; i < moi.length; i += 200) n += (await p.appSetting.createMany({ data: moi.slice(i, i + 200).map((key) => ({ key, value: m.get(key) })), skipDuplicates: true })).count; console.log(`Đã thêm ${n}`); } else console.log('Chưa ghi. Thêm --apply để ghi.');
await p.$disconnect();
