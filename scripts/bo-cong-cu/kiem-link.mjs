#!/usr/bin/env node
/**
 * Kiểm link tải trong content/bo-cong-cu/ còn sống không (cần mạng, không chạy trong CI).
 *   node scripts/bo-cong-cu/kiem-link.mjs            # in link hỏng, thoát 1 nếu có
 * Trang chặn máy tự động (403/405/429) được báo riêng "xem tay", không tính là chết. Chạy lại mỗi quý, rồi sửa `ngayKiem`.
 */
import fs from 'node:fs';
import path from 'node:path';

const GOC = path.resolve('content/bo-cong-cu');
const link = new Map(); const them = (u, o) => { if (/^https:/.test(u ?? '')) link.set(u, [...(link.get(u) ?? []), o]); };
for (const c of JSON.parse(fs.readFileSync(path.join(GOC, 'cong-cu.json'), 'utf8')).congCu) for (const [h, u] of Object.entries(c.tai)) them(u, `${c.id}/${h}`);
for (const f of fs.readdirSync(path.join(GOC, 'khoa'))) for (const o of JSON.parse(fs.readFileSync(path.join(GOC, 'khoa', f), 'utf8')).khongCai ?? []) them(o.link, f);
const UA = { 'user-agent': 'Mozilla/5.0 (compatible; link-check)', accept: 'text/html,*/*' };
const thu = async (u) => {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(u, { method, headers: UA, redirect: 'follow', signal: AbortSignal.timeout(20000) });
      await r.body?.cancel(); if (r.ok) return { ma: r.status, cuoi: r.url };
      if (method === 'GET') return { ma: r.status, cuoi: r.url };
    } catch (e) { if (method === 'GET') return { ma: 0, cuoi: String(e.cause?.code ?? e.message) }; }
  }
};
const ds = [...link.keys()]; let hong = 0, tay = 0;
for (let i = 0; i < ds.length; i += 10) await Promise.all(ds.slice(i, i + 10).map(async (u) => {
  const { ma, cuoi } = await thu(u); if (ma >= 200 && ma < 400) return;
  const chan = [403, 405, 429].includes(ma); if (chan) tay++; else hong++;
  console.log(`${chan ? 'XEM TAY' : 'HỎNG'} ${ma} ${u}  ← ${link.get(u).slice(0, 3).join(', ')}${ma ? '' : ` (${cuoi})`}`);
}));
console.log(`${ds.length} link · ${hong} hỏng · ${tay} trang chặn máy, xem tay`);
process.exit(hong ? 1 : 0);
