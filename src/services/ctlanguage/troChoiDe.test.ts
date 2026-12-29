/**
 * Đề trò chơi — `npx tsx --test src/services/ctlanguage/troChoiDe.test.ts`. Không CSDL (đọc nội dung thật trong repo).
 * Vectơ `hopTroAnh` là hợp đồng với web + iOS.
 */
import { strict as assert } from 'node:assert';
import fs from 'node:fs';
import { test } from 'node:test';
import { cauDoiDapTuDiem, dungBoLoc, gomBoAnh, gonNghia, hopTroAnh, khoaTuTroChoi, kiemLoaiAnh, type DanhSachLoaiAnh } from './troChoiDeThuan.js';
import { BO_ANH_TOI_THIEU } from './troChoiDeThuan.js';
import { boAnh, doiDap, loaiAnh, TEP_LOAI_ANH } from './troChoiDe.js';

const mau: DanhSachLoaiAnh = {
  phienBan: 't', anh: [{ anh: 'ai-co-chu', ly: 'co-chu' }],
  tu: { ja: [{ chu: 'これ', ly: 'truu-tuong' }], en: [{ chu: 'I see', ly: 'truu-tuong' }] },
  loaiTu: { ja: ['từ để hỏi', 'pron'], en: ['pron'] },
};

test('hopTroAnh: vectơ hợp đồng (ảnh có chữ ⇒ ẩn ảnh; từ trừu tượng ⇒ vẫn hiện ảnh, không vào trò chọn ảnh)', () => {
  const b = dungBoLoc(mau);
  assert.deepEqual(hopTroAnh(b, 'ja', { chu: '古い', anh: 'ai-co-chu' }), { hienAnh: false, chonAnh: false });
  assert.deepEqual(hopTroAnh(b, 'ja', { chu: 'これ', anh: 'x' }), { hienAnh: true, chonAnh: false });
  assert.deepEqual(hopTroAnh(b, 'ja', { chu: '何', anh: 'x', loai: 'Từ để hỏi (+ danh từ)' }), { hienAnh: true, chonAnh: false });
  assert.deepEqual(hopTroAnh(b, 'ja', { chu: '猫', anh: 'cat', loai: 'danh từ' }), { hienAnh: true, chonAnh: true });
  // en so chữ thường + bỏ khoảng trắng thừa; loại `pron` theo tiền tố.
  assert.equal(hopTroAnh(b, 'en', { chu: ' i  see ', anh: 'x' }).chonAnh, false);
  assert.equal(hopTroAnh(b, 'en', { chu: 'she', anh: 'x', loai: 'pron' }).chonAnh, false);
  assert.equal(hopTroAnh(b, 'en', { chu: 'cat', anh: null }).hienAnh, false);
  // ja (お) đầu chữ bị bỏ khi so.
  const b2 = dungBoLoc({ ...mau, tu: { ja: [{ chu: '（お）国', ly: 'truu-tuong' }] } });
  assert.equal(hopTroAnh(b2, 'ja', { chu: '国', anh: 'x' }).chonAnh, false);
});

test('tệp loai-anh.json trong repo đúng khuôn, mọi ảnh bị loại có thật trong dữ liệu', () => {
  const d = JSON.parse(fs.readFileSync(TEP_LOAI_ANH, 'utf8'));
  assert.deepEqual(kiemLoaiAnh(d), []);
  assert.ok(d.anh.length >= 20);
  assert.equal(loaiAnh().phienBan, d.phienBan);
  assert.ok(kiemLoaiAnh({ phienBan: 'x', anh: [{ anh: 'A B', ly: 'zz' }], tu: {}, loaiTu: {} }).length >= 2);
});

test('gomBoAnh: một từ một mục (nhớ mọi bộ), bỏ ảnh bị loại, bộ < 4 từ bị bỏ, khoá w:', () => {
  const nguon = [
    { ma: 'a', ten: 'A', tu: [
      { chu: 'Cat', nghia: 'con mèo; mèo nhà', anh: 'cat', loai: 'n' }, { chu: 'dog', nghia: 'chó', anh: 'dog' },
      { chu: 'he', nghia: 'anh ấy', anh: 'he', loai: 'pron' }, { chu: 'bad', nghia: 'xấu', anh: 'ai-co-chu' },
      { chu: 'fox', nghia: 'cáo', anh: 'fox' }, { chu: 'no img', nghia: 'x' },
    ] },
    { ma: 'b', ten: 'B', tu: [{ chu: 'cat', nghia: 'mèo', anh: 'cat2' }, { chu: 'owl', nghia: 'cú', anh: 'owl' }] },
  ];
  const r = gomBoAnh('en', nguon, dungBoLoc(mau));
  assert.deepEqual(r.bo.map((x) => [x.ma, x.soTu, x.soChonAnh]), [['a', 4, 3]]);
  const cat = r.tu.find((t) => t.k === 'w:cat')!;
  assert.equal(cat.nghia, 'con mèo');
  assert.deepEqual(cat.bo, ['a']);
  assert.ok(!r.tu.some((t) => t.chu === 'bad'));
  assert.equal(r.tu.find((t) => t.chu === 'he')!.chonAnh, false);
  assert.equal(khoaTuTroChoi('en', ' Ice  Cream '), 'w:ice cream');
  assert.equal(gonNghia('a'.repeat(30) + ', ' + 'b'.repeat(20)), 'a'.repeat(30));
});

test('gomBoAnh khongAnh: nhận từ không ảnh, giữ chọn-ảnh như cũ, lấy ảnh từ bộ sau khi bộ trước thiếu (TROKHONGANH2912)', () => {
  const nguon = [
    { ma: 'a', ten: 'A', tu: [{ chu: 'often', nghia: 'thường' }, { chu: 'never', nghia: 'không bao giờ' }, { chu: 'bad', nghia: 'xấu', anh: 'ai-co-chu' }, { chu: 'cat', nghia: 'mèo' }] },
    { ma: 'b', ten: 'B', tu: [{ chu: 'cat', nghia: 'mèo', anh: 'cat' }, { chu: 'dog', nghia: 'chó', anh: 'dog' }, { chu: 'owl', nghia: 'cú', anh: 'owl' }, { chu: 'fox', nghia: 'cáo', anh: 'fox' }] },
  ];
  const cu = gomBoAnh('en', nguon, dungBoLoc(mau));
  assert.deepEqual(cu.bo.map((x) => [x.ma, x.soTu]), [['b', 4]]);
  const r = gomBoAnh('en', nguon, dungBoLoc(mau), true);
  assert.deepEqual(r.bo.map((x) => [x.ma, x.soTu, x.soChonAnh]), [['a', 4, 1], ['b', 4, 4]]);
  assert.equal(r.tu.find((t) => t.chu === 'cat')!.anh, 'cat');
  const xau = r.tu.find((t) => t.chu === 'bad')!;
  assert.deepEqual([xau.anh, xau.chonAnh], ['', false]);
});

test('boAnh khongAnh trên nội dung thật: không mất bộ hay từ nào so với bản có ảnh', () => {
  for (const nn of ['ja', 'zh', 'en']) {
    const cu = boAnh(nn), moi = boAnh(nn, true);
    const kMoi = new Set(moi.tu.map((t) => t.k));
    assert.ok(cu.tu.every((t) => kMoi.has(t.k)), nn);
    assert.ok(cu.bo.every((b) => (moi.bo.find((x) => x.ma === b.ma)?.soTu ?? 0) >= b.soTu), nn);
    assert.ok(moi.tu.filter((t) => t.chonAnh).length >= cu.tu.filter((t) => t.chonAnh).length, nn);
    assert.ok(moi.bo.length <= 100, `${nn}: ${moi.bo.length} bộ là quá nhiều cho một màn chọn`);
    assert.equal(moi.bo.filter((x) => x.soTu < 8).length, 0, `${nn}: còn bộ chưa đủ 8 từ`);
  }
});

test('boAnh trên nội dung thật: en + zh đủ bộ chơi được chọn ảnh; không từ nào mang ảnh bị loại', () => {
  const bi = new Set(loaiAnh().anh.map((a) => a.anh));
  for (const nn of ['en', 'zh', 'ja'] as const) {
    const r = boAnh(nn);
    const choi = r.bo.filter((b) => b.soChonAnh >= BO_ANH_TOI_THIEU);
    assert.ok(choi.length >= 20, `${nn}: chỉ ${choi.length} bộ chơi được`);
    assert.ok(r.tu.every((t) => !bi.has(t.anh) && t.k.startsWith('w:') && t.nghia && t.bo.length));
    assert.equal(new Set(r.tu.map((t) => t.k)).size, r.tu.length);
  }
});

test('doiDap: câu thư viện ngữ pháp thành câu Đối Đáp, id ổn định, lọc câu hỏng', () => {
  const ra = cauDoiDapTuDiem({ id: 'en-x', cap: 'A1', tieuDe: 'T', quiz: [
    { h: 'I ___ a cat.', lc: ['am', 'is', 'are', 'be'], da: 0, gt: 'g' },
    { h: 'trùng', lc: ['a', 'a', 'b'], da: 0, gt: '' },
    { h: 'lệch', lc: ['a', 'b', 'c'], da: 3, gt: '' },
  ] });
  assert.deepEqual(ra.map((c) => c.id), ['q:en-x:0']);
  for (const nn of ['en', 'zh', 'ja'] as const) {
    const r = doiDap(nn, undefined);
    assert.equal(r.cap.length, 1);
    assert.ok(r.cau.length >= 50, `${nn}: ${r.cau.length} câu`);
    assert.ok(r.capCo.length >= 3);
    assert.ok(r.cau.every((c) => c.lc[c.da] !== undefined && c.id.startsWith('q:')));
  }
  assert.ok(doiDap('en', 'A1,A2').cau.length > doiDap('en', 'A1').cau.length);
  assert.throws(() => doiDap('en', 'Z9'), /Cấp/);
  assert.throws(() => doiDap('xx', 'A1'), /không hỗ trợ/);
});
