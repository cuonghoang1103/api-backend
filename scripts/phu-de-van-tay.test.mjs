/**
 * Dấu vân tay phụ đề ↔ video (PHUDEVANTAY2212). Ba chỗ phép khớp cũ (URL + câu cuối cách hết video ≤ 25 s) để lọt:
 *   • SRT của bản đọc khác mà dài gần bằng;  • tệp video bị thay dưới cùng một URL;  • thoigian.json của bản đọc khác, cùng độ dài.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { docSrt, dungMuc, srtKhopVideo } from './phu-de-tu-video-rieng.lib.mjs';
import { bamNoiDung, khopCauVoiSrt, khopDoDai, nghiLechPhienBan, soatDauVan, taoDauVan } from './phu-de-van-tay.lib.mjs';

const URL = 'https://media.cuongthai.com/videos/bai-giang/k/1/bai-0d2ea806.mp4';
const KHOA = 'videos/bai-giang/k/1/bai-0d2ea806.mp4';
const DEM = { [KHOA]: { giay: 404, kichThuoc: 1000, etag: 'aaa', do: '2026-12-22' } };
const giay = (s) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0').replace('.', ',')}`;
const srtCua = (cau) => cau.map(([a, chu], i) => `${i + 1}\n${giay(a)} --> ${giay(a + 2)}\n${chu}\n`).join('\n');
const MUC = { videoUrl: URL, durationSec: 398.6, cues: [{ t: 5, vi: 'Một.' }, { t: 390, vi: 'Hết.' }], parts: [{ t: 0, den: 398.6, ten: 'P' }] };
const dongDau = (them = {}) => ({ ...MUC, dauVan: taoDauVan({ muc: MUC, srt: 'srt', dem: DEM, r2Goc: 1, ...them }) });

test('độ dài: video thường dài hơn bản dựng 4–7 s, bản ghép thì bằng nhau; cửa sổ cũ 26 s không thấy bản cũ lệch 8 s', () => {
  assert.equal(khopDoDai(404, 398.6, false), true);
  assert.equal(khopDoDai(404, 390.6, false), false);
  assert.equal(khopDoDai(1072, 1072.4, true), true);
  assert.equal(khopDoDai(1078, 1072.4, true), false);
  assert.equal(khopDoDai(null, 390, false), null, 'chưa đo thì không kết luận');
  assert.equal(srtKhopVideo([{ a: 1, b: 388.4, chu: 'x' }], 404).khop, true, 'phép cũ cho qua đúng ca này');
});

test('mốc thời gian: phát hiện SRT của lượt dựng khác dù dài bằng nhau', () => {
  const g = { coR2Url: true, r2Goc: 1_796_647_323_726, giayWeb: 404, thoiLuongGiay: 398.6, srtCuoi: 397.4 };
  assert.deepEqual(nghiLechPhienBan({ ...g, srtLuc: g.r2Goc + 9_000 }), []);
  assert.deepEqual(nghiLechPhienBan({ ...g, srtLuc: g.r2Goc - 2.2 * 3600_000 }), [], 'máy dựng xếp hàng render hơn 2 giờ là có thật');
  assert.match(nghiLechPhienBan({ ...g, srtLuc: g.r2Goc - 51 * 86400_000 }).join(), /cũ hơn video/);
  assert.match(nghiLechPhienBan({ ...g, srtLuc: g.r2Goc + 86400_000 }).join(), /mới hơn video/);
  assert.match(nghiLechPhienBan({ ...g, r2Goc: NaN, srtLuc: 5 }).join(), /sinh lại sau khi video lên web/);
  assert.deepEqual(nghiLechPhienBan({ ...g, coR2Url: false, r2Goc: NaN, srtLuc: 5 }), [], 'máy dựng chưa bao giờ ghi link ⇒ không có gì để nghi');
});

test('khopCauVoiSrt: câu sớm hơn SRT là mốc của bản đọc khác; muộn hơn (máy căn từ đặt trễ) thì chấp nhận', () => {
  const srt = docSrt(srtCua([[5, 'Chào bạn,'], [6.5, 'đến với bài.'], [35.7, 'Một trăm năm mươi mili giây.'], [60, 'Hết.']]));
  const cau = (a, b, c) => [{ t: a, vi: 'Chào bạn, đến với bài.' }, { t: b, vi: 'Một trăm năm mươi mili giây.' }, { t: c, vi: 'Hết.' }];
  assert.equal(khopCauVoiSrt(cau(5, 35.7, 60), srt).khop, true);
  assert.equal(khopCauVoiSrt(cau(5, 33.9, 60), srt).khop, true, 'SRT ghi mốc từ đầu, trễ 1,8 s ở câu mở bằng số');
  assert.equal(khopCauVoiSrt(cau(5, 37.6, 60), srt).khop, false);
  assert.match(khopCauVoiSrt([{ t: 5, vi: 'Lời khác.' }], srt).lyDo, /lời khác/);
});

test('dungMuc: thoigian.json của bản đọc khác, cùng độ dài + cùng câu đầu ⇒ dùng SRT (ctw-06, 22/12/2026)', () => {
  const tg = (b) => ({ tong: 60, canh: [{ id: 'a', ten: 'Mở', tu: 4, den: 60, cau: [
    { hien: 'Chào bạn.', a: 5, b: 8 }, { hien: 'Cách các công ty làm.', a: b, b: b + 3 }, { hien: 'Hết bài.', a: 50, b: 53 }] }] });
  const srt = srtCua([[5, 'Chào bạn.'], [33.9, 'Cách các công ty làm.'], [50, 'Hết bài.']]);
  const dung = (b) => dungMuc({ thongTin: { r2Url: URL, thoiLuongGiay: 60 }, srt, phan: [{ thoiGian: tg(b), thoiLuongGiay: 60 }] });
  assert.equal(dung(33.9).muc.nguonCau, 'thoigian');
  const lech = dung(35.74);
  assert.equal(lech.muc.nguonCau, 'srt');
  assert.equal(lech.muc.cues[1].t, 33.9);
  assert.match(lech.canhBao.join(' '), /bản đọc khác/);
});

test('soatDauVan: đúng / đổi tệp cùng URL / sửa câu / chưa dấu / chưa đo', () => {
  const m = dongDau();
  assert.equal(soatDauVan(JSON.parse(JSON.stringify(m)), DEM).loai, 'dung');
  assert.equal(soatDauVan(m, { [KHOA]: { ...DEM[KHOA], etag: 'bbb' } }).loai, 'doi-tep');
  assert.equal(soatDauVan({ ...m, cues: [{ t: 7, vi: 'Một.' }, m.cues[1]] }, DEM).loai, 'sua-noi-dung');
  for (const [x, dem, loai] of [[MUC, DEM, 'chua-dau'], [m, {}, 'chua-do']]) assert.deepEqual([soatDauVan(x, dem).loai, soatDauVan(x, dem).chan], [loai, false]);
  const cu = { ...MUC, durationSec: 390 };
  assert.equal(soatDauVan({ ...cu, dauVan: { ...m.dauVan, noiDung: bamNoiDung(cu) } }, DEM).loai, 'lech-do-dai');
  assert.equal(taoDauVan({ muc: MUC, srt: 'x', dem: {} }), null, 'chưa đo tệp trên web thì không đóng dấu');
});
