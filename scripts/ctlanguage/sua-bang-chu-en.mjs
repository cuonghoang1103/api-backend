/**
 * SỬA BA MẸO ĐỌC SAI trong Bảng chữ cái tiếng Anh (BANGCHUEN3012): /ʃ/, -tion/-sion, -ic/-ity/-ical.
 * seed.en-extra.ts bỏ qua dòng đã có nên sửa nguồn không đổi được dòng đang chạy; script này sửa đúng ba dòng đó.
 * Mặc định XEM THỬ, chỉ `--ghi` mới ghi. Chạy trong thư mục gốc của backend (cần DATABASE_URL).
 *   node scripts/ctlanguage/sua-bang-chu-en.mjs [--ghi] [--sao-luu <tệp mới>]     --ghi bắt buộc kèm --sao-luu
 *   node scripts/ctlanguage/sua-bang-chu-en.mjs --hoan-tac <tệp> [--ghi]
 * Dòng nào chữ đang chạy không còn đúng như lúc soạn thì để nguyên và in ra.
 */
import { readFileSync, writeFileSync } from 'node:fs';

export const SUA = [
  { character: '/ʃ/', tu: "như 's' Việt (giọng Bắc) nặng hơn, tròn môi", thanh: "như 's' uốn lưỡi giọng Nam, tròn môi" },
  { character: '-tion/-sion', tu: 'apliCAtion → appliCAtion', thanh: 'appliCAtion' },
  { character: '-ic/-ity/-ical', tu: 'ECOnomy (nhấn âm 2', thanh: 'eCOnomy (nhấn âm 2' },
];
/** Ghi chú sau khi sửa; null khi không có đúng một chỗ cần sửa. */
export const ghiChuMoi = (note, s) => (note?.split(s.tu).length === 2 ? note.replace(s.tu, () => s.thanh) : null);

async function chay() {
  const a = process.argv.slice(2), GHI = a.includes('--ghi');
  const gt = (c) => { const i = a.indexOf(c); return i < 0 ? null : a[i + 1]; };
  const hoanTac = gt('--hoan-tac'), saoLuu = gt('--sao-luu');
  if (GHI && !hoanTac && !saoLuu) { console.error('--ghi cần kèm --sao-luu <tệp>'); process.exit(2); }
  const { PrismaClient } = await import('@prisma/client');
  const db = new PrismaClient();
  try {
    let viec = [];
    if (hoanTac) {
      const luu = JSON.parse(readFileSync(hoanTac, 'utf8'));
      if (luu.loai !== 'bang-chu-en') throw new Error('Không phải tệp sao lưu của sua-bang-chu-en');
      viec = luu.viec.map((v) => ({ ...v, cu: v.moi, moi: v.cu }));
    } else {
      for (const s of SUA) {
        const dong = await db.langAlphabetItem.findMany({ where: { character: s.character, group: { language: { code: 'en' } } }, select: { id: true, character: true, note: true } });
        for (const d of dong) {
          const moi = ghiChuMoi(d.note, s);
          if (moi) viec.push({ id: d.id, character: d.character, cu: d.note, moi });
          else console.log(`[giữ nguyên] ${d.id} ${d.character}: không thấy chữ cần sửa`);
        }
      }
    }
    for (const v of viec) console.log(`#${v.id} ${v.character}\n  - ${v.cu}\n  + ${v.moi}`);
    console.log(`Tổng: ${viec.length} dòng`);
    if (!GHI) return console.log('XEM THỬ, chưa ghi gì.');
    if (!hoanTac && viec.length) writeFileSync(saoLuu, `${JSON.stringify({ loai: 'bang-chu-en', luc: new Date().toISOString(), viec }, null, 1)}\n`, { flag: 'wx' });
    // Gộp một giao dịch; chỉ ghi khi chữ vẫn đúng như vừa đọc.
    const kq = await db.$transaction(viec.map((v) => db.langAlphabetItem.updateMany({ where: { id: v.id, note: v.cu }, data: { note: v.moi } })));
    console.log(`Đã ghi ${kq.reduce((t, k) => t + k.count, 0)}/${viec.length} dòng.`);
  } finally { await db.$disconnect(); }
}
if (process.argv[1]?.endsWith('sua-bang-chu-en.mjs')) chay().catch((e) => { console.error(e); process.exit(1); });
