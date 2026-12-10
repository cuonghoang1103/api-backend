/**
 * 🎧 Bản chép RIÊNG các track nghe CD (Lesson 1–3 của JPD113, 4–7 của JPD123) — MÃ HOÁ rồi tải lên R2.
 * Cùng khoá `SACH_RIENG_KHOA` và cùng cổng quyền với ảnh sách gốc: chỉ tài khoản
 * trong SACH_RIENG_USER_IDS / ADMIN xem được (GET /api/v1/sach-rieng/dekiru/nghe).
 *
 *   npx tsx scripts/sach-rieng/dekiru-nghe-tai-len.mts --nguon <thư mục chứa L1.json…L7.json> [--kho]
 *
 * GỘP theo số track với bản đang có trên R2 (10/12/2026): track có trong nguồn thay bản cũ cùng số, track không có
 * trong nguồn GIỮ NGUYÊN — nên tải Lesson 1–3 không xoá Lesson 4–7 và ngược lại. Trước đó script thay cả danh sách.
 * `--kho`: chỉ in số đếm trước/sau, không ghi.
 *
 * Đây là CHỦ Ý chạm bucket thật (tệp đã mã hoá, tiền tố rieng/sach/dekiru/).
 */
import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { putObject } from '../../src/config/r2.js';
import { khoaTuEnv, maHoa, giaiMa } from '../../src/services/sachRieng/maHoa.js';
import { khoaR2, type TrackNghe } from '../../src/services/sachRieng/sachRieng.service.js';
import { demTheo, docNghe, gopNghe } from './_r2-rieng.mjs';

const i = process.argv.indexOf('--nguon');
const NGUON = i > 0 ? process.argv[i + 1] : '';

async function main() {
  const khoa = khoaTuEnv();
  if (!khoa) throw new Error('Thiếu SACH_RIENG_KHOA (hex 64 ký tự) trong .env');
  if (!NGUON) throw new Error('Thiếu --nguon <thư mục>');
  const moi: TrackNghe[] = [];
  for (const f of (await readdir(NGUON)).filter((x) => /^L\d+\.json$/.test(x)).sort()) {
    moi.push(...(JSON.parse(await readFile(path.join(NGUON, f), 'utf8')) as TrackNghe[]));
  }
  if (!moi.length) throw new Error(`Không có L<n>.json nào trong ${NGUON}`);
  const cu = await docNghe(khoaR2.nghe, khoa);
  const ds = gopNghe(cu, moi);
  console.log(`• TRƯỚC: ${cu.length} track · theo lesson ${demTheo(cu, (t) => t.lesson)}`);
  console.log(`• NGUỒN: ${moi.length} track · theo lesson ${demTheo(moi, (t) => t.lesson)}`);
  console.log(`• SAU:   ${ds.length} track · theo lesson ${demTheo(ds, (t) => t.lesson)}`);
  if (process.argv.includes('--kho')) return;
  const goi = maHoa(Buffer.from(JSON.stringify(ds)), khoa);
  if (JSON.parse(giaiMa(goi, khoa).toString('utf8')).length !== ds.length) throw new Error('tự kiểm giải mã hỏng');
  await putObject(khoaR2.nghe, goi, 'application/octet-stream', 'private, no-store');
  console.log(`✓ bản chép nghe: ${ds.length} track (${(goi.length / 1024).toFixed(0)} KB mã hoá)`);
}
main().then(() => process.exit(0)).catch((e) => { console.error('❌', e.message); process.exit(1); });
