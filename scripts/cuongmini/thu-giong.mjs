#!/usr/bin/env node
/**
 * Thu câu tiếng Nhật và tiếng Trung của CuongMini bằng giọng Azure, MỘT lần, cất lên R2. Chạy trong container backend (dùng dist/ và khoá của máy chủ):
 *
 *   node scripts/cuongmini/thu-giong.mjs --thu --kho     chỉ in kế hoạch, không cần khoá, không gọi mạng
 *   node scripts/cuongmini/thu-giong.mjs --thu           4 câu mẫu (2 Nhật, 2 Trung), mỗi câu hai giọng để so
 *   node scripts/cuongmini/thu-giong.mjs --het           đủ 40 câu; đổi giọng: --ja=ja-mayu --zh=zh-xiaoyi
 *
 * Thêm --chi=zh để chỉ thu tiếng Trung (tiếng Nhật đã thu bằng VOICEVOX, xem scripts/giong-cuongmini/): --thu --chi=zh, --het --chi=zh.
 * Câu nào đã có trên R2 thì bỏ qua. Chỉ THÊM tệp vào cuongmini/giong-goc/, không xoá, không ghi đè. Trần 3.000 ký tự mỗi lượt, vượt là không chạy.
 * Lỗi khoá hay hết hạn mức thì dừng ngay. Giọng nào vùng này không có: --thu bỏ qua giọng đó, làm tiếp giọng khác rồi in bảng cuối; --het thì dừng.
 * Không rơi sang dịch vụ khác. Không in khoá. Tệp thu về là giọng gốc, còn qua robot.py rồi mới đưa lên web.
 */
import { readFileSync } from 'node:fs';
import { bangGiong, docThamSo, lapViec, maLoi, phaiDung, TRAN_KY_TU } from './keHoach.mjs';

const thoat = (loi) => { console.error(loi); process.exit(1); };
let ts; try { ts = docThamSo(process.argv.slice(2)); } catch (e) { thoat(e.message); }
const viec = lapViec(JSON.parse(readFileSync(new URL('./cau.json', import.meta.url), 'utf8')), ts); const tong = viec.reduce((a, v) => a + v.kyTu, 0);
console.log(`${viec.length} tệp, tối đa ${tong} ký tự (trần ${TRAN_KY_TU}).`);
if (tong > TRAN_KY_TU) thoat('Vượt trần, không chạy.');
if (ts.kho) { for (const v of viec) console.log(`${v.id}\t${v.giong}\t${v.kyTu}\t${v.doc}\t${v.tep}`); process.exit(0); }
if (!process.env.AZURE_SPEECH_KEY) thoat('Thiếu AZURE_SPEECH_KEY ở máy này. Chưa thu câu nào.');
let r2, thu; try { r2 = await import('../../dist/config/r2.js'); ({ thuCauCuongMini: thu } = await import('../../dist/services/ielts/docTo.service.js')); } catch (e) { thoat(`Không nạp được bản dựng dist/: ${e.message}`); }
const { config } = await import('../../dist/config/env.js'); if (!config.r2.enabled) thoat('R2 chưa bật ở máy này. Chưa thu câu nào.');
let dung = 0; let moi = 0; const kq = []; const boQua = new Set();
const ketThuc = (ma) => { if (ts.che === 'thu' && kq.length) console.log(`\nGiọng:\n${bangGiong(kq).join('\n')}`); console.log(`${ma ? 'Dừng' : 'Xong'}. Thu mới ${moi} tệp, dùng ${dung} ký tự.`); process.exit(ma); };
for (const v of viec) {
  if (boQua.has(v.giong)) continue; const url = r2.buildPublicUrl(v.tep); if (await r2.objectExists(v.tep)) { kq.push({ giong: v.giong }); console.log(`có sẵn\t${v.id}\t${v.giong}\t${url}`); continue; }
  let mp3; try { mp3 = await thu(v.doc, v.giong); } catch (e) {
    console.error(`HỎNG ở câu ${v.id} (${v.giong}): ${e.message}`); kq.push({ giong: v.giong, loi: maLoi(e) ? `lỗi ${maLoi(e)}` : e.message.slice(0, 120) }); if (phaiDung(ts.che, e)) ketThuc(1); boQua.add(v.giong); continue;
  }
  dung += v.kyTu; try { await r2.putObject(v.tep, mp3, 'audio/mpeg'); } catch (e) { console.error(`Không cất được lên R2: ${e.message}`); ketThuc(1); }
  moi += 1; kq.push({ giong: v.giong }); console.log(`đã thu\t${v.id}\t${v.giong}\t${url}`); await new Promise((x) => setTimeout(x, 350));
}
ketThuc(kq.some((x) => x.loi) && !moi && !kq.some((x) => !x.loi) ? 1 : 0);
