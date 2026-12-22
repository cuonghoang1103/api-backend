#!/usr/bin/env node
/**
 * Nhập danh sách nhạc giấy phép mở đã duyệt (content/nhac/nhac-mo.json) vào thư viện trang nhạc.
 *   node scripts/nhac-nhap-nguon-mo.mjs            MẶC ĐỊNH: chỉ kiểm bài còn ở nguồn, đúng giấy phép — không tải, không ghi
 *   node scripts/nhac-nhap-nguon-mo.mjs --ghi      tải về R2 + thêm vào thư viện (bài đã có thì bỏ qua, chạy lại được)
 *   … --bo=3,17                                    bỏ bài theo số thứ tự trong Nhac-giay-phep-mo.md
 *   … --tu=45                                      bắt đầu từ bài số 45
 * Cả danh sách mất khoảng 5 phút: Wikimedia chỉ cho chừng 10 lượt/phút khi User-Agent không có cách liên hệ.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GHI = process.argv.includes('--ghi');
const bo = new Set((process.argv.find((a) => a.startsWith('--bo='))?.slice(5) ?? '').split(',').filter(Boolean).map(Number));
const tu = Number(process.argv.find((a) => a.startsWith('--tu='))?.slice(5) ?? 1);
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nap = (m) => import(fs.existsSync(path.join(goc, 'dist')) ? `../dist/${m}.js` : `../src/${m}.ts`);
const { layBaiMo, luuBaiMo } = await nap('services/nhac/nguonMo');
const { prisma } = await nap('config/database');
const { CO_VAI_QUAN_TRI } = await nap('utils/vaiTroQuanTri');
const ds = JSON.parse(fs.readFileSync(path.join(goc, 'content/nhac/nhac-mo.json'), 'utf8'));
const chu = await prisma.user.findFirst({ where: CO_VAI_QUAN_TRI, orderBy: { id: 'asc' }, select: { id: true } });
if (!chu) { console.error('Không tìm thấy tài khoản quản trị để đứng tên.'); process.exit(1); }

let ok = 0; let loi = 0;
for (const [i, b] of ds.entries()) {
  const so = i + 1;
  if (so < tu) continue;
  if (bo.has(so)) { console.log(`– ${so}. ${b.ten}: bỏ theo yêu cầu`); continue; }
  try {
    let n = null;
    for (let lan = 0; !n; lan++) {
      try { n = await layBaiMo(b.ma); } catch (e) {
        if (e.code !== 'NGUON_MO_LOI' || lan >= 4) throw e;
        console.log(`  … nguồn bận, chờ 70 giây (bài ${so})`); await ngu(70_000);
      }
    }
    // Giấy phép ở nguồn đổi so với bản đã duyệt ⇒ dừng bài đó, chủ máy xem lại.
    if (n.giayPhep !== b.giayPhep) throw new Error(`giấy phép ở nguồn là "${n.giayPhep}", bản duyệt ghi "${b.giayPhep}"`);
    if (GHI) {
      const { id, daCo } = await luuBaiMo(b.ma, chu.id);
      // Đã có từ trước thì không đè tên / tâm trạng mà chủ máy có thể đã sửa.
      if (!daCo) await prisma.musicTrack.update({ where: { id }, data: { title: b.ten, artist: b.tacGia, tamTrang: b.tamTrang } });
      console.log(`✓ ${so}. ${b.ten} → #${id}${daCo ? ' (đã có)' : ''}`);
    } else console.log(`✓ ${so}. ${b.ten} — ${n.giayPhep}, ${n.durationSeconds} giây`);
    ok += 1;
  } catch (e) { loi += 1; console.log(`✗ ${so}. ${b.ten}: ${e.message}`); }
  await ngu(b.ma.startsWith('wikimedia:') ? 6500 : 1500); // nhẹ tay với nguồn
}
console.log(`${ok} bài ổn, ${loi} bài hỏng.${GHI ? '' : ' Chưa ghi gì; thêm --ghi để nhập.'}`);
await prisma.$disconnect();
process.exit(loi ? 1 : 0);
