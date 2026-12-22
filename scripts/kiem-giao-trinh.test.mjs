/** Phần soạn tay của trang giáo trình không được bịa: mọi dòng log, lệnh, con số phải có trong bài (mục 4b). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { kiemBai, kiemHaiNgon, kiemTatCa, loiChu } from './kiem-giao-trinh.mjs';
import { soiDapAn, xepKhoa } from './xep-dap-an.mjs';

const BAI = '<div class="out">$ grep -c x a.log\n196\n2026-11-24T05:15:47+07:00 lab7 sshd[15433]: Accepted password for dev from 192.168.56.88 port 46175 ssh2</div><p>Sai 7 lần.</p>';
const lenh = (ketQua, giaiThich) => ({ lenh: { tieuDe: 'x', khoi: [{ kieu: 'lenh', lenh: 'grep -c x a.log', ketQua: [ketQua], giaiThich }] } });

test('được bỏ bớt đầu đuôi một dòng, không được đổi hay thêm', () => {
  assert.deepEqual(kiemBai(lenh(['196']), BAI), []);
  assert.deepEqual(kiemBai({ noiLienTuong: { cau: [{ cau: 'a', mau: 'Accepted password for dev from 192.168.56.88' }] } }, BAI), []);
  assert.equal(kiemBai(lenh(['199']), BAI).length, 1);
  assert.equal(kiemBai({ noiLienTuong: { cau: [{ cau: 'a', mau: 'Accepted password for root from 192.168.56.88' }] } }, BAI).length, 1);
});
test('con số bịa trong lời giải là đỏ', () => {
  assert.deepEqual(kiemBai(lenh(['196'], 'Sai 7 lần.'), BAI), []);
  assert.equal(kiemBai(lenh(['196'], 'Sai 9 lần.'), BAI).length, 1);
});
test('mọi bài đã soát trong content/lesson-preview đều qua', async () => {
  const kq = await kiemTatCa();
  assert.deepEqual(kq.loi, []);
  assert.ok(kq.daSoat >= 1);
});
test('bản nháp của Gemini: phần bịa bị bỏ, phần đúng giữ lại, mảnh màu tách đủ chữ', async () => {
  const { chuanHoa, locSach, tachMau } = await import('./soan-giao-trinh.mjs');
  assert.equal(tachMau('{xa:Failed} for {ai:root}').map((x) => x.t).join(''), 'Failed for root');
  const d = chuanHoa({
    noiLienTuong: [{ cau: 'a', mau: 'Accepted password for dev' }, { cau: 'b', mau: 'DÒNG BỊA' }],
    moXe: { tieuDe: 'Đọc', muc: [{ ten: 'x', mau: '{ok:Accepted} password for {ai:dev}', truong: [{ v: 'ok', t: 'Accepted', nghia: 'được' }, { v: 'la', t: 'dev', nghia: 'ai' }] }] },
    moPhong: { tieuDe: 'x', nut: [{ id: 'a', ten: 'A' }], buoc: [] }, cauHoi3: null,
  });
  assert.equal(d.moPhong, undefined);
  const [sach, loi] = locSach(d, BAI);
  assert.deepEqual(Object.keys(sach), ['moXe']); assert.equal(loi.length, 1);
  assert.equal(sach.moXe.khoi[0].muc[0].truong[1].v, '');
});

test('thiếu bản tiếng Anh, sót chữ Việt, lệch khung đều là đỏ', () => {
  const vi = lenh(['196'], 'Sai 7 lần.'); const en = lenh(['196'], 'It failed 7 times.');
  assert.deepEqual(kiemHaiNgon({ vi, en }, BAI), []);
  assert.match(kiemHaiNgon({ vi }, BAI)[0], /thiếu/);
  assert.match(kiemHaiNgon({ vi, en: vi }, BAI).join(), /còn chữ Việt/);
  assert.match(kiemHaiNgon({ vi, en: { lenh: { ...en.lenh, khoi: [...en.lenh.khoi, ...en.lenh.khoi] } } }, BAI).join(), /khác khung/);
});
test('dòng chương trình in ra được dịch khi kê dòng gốc, và không được đổi con số', () => {
  const html = '<pre>đã ghi 15680 dòng</pre>';
  const d = (ra, goc) => ({ lenh: { tieuDe: 'x', khoi: [{ kieu: 'lenh', lenh: '', ketQua: [[ra]] }] }, dichTu: { [ra]: goc } });
  assert.deepEqual(kiemBai(d('wrote 15680 lines', 'đã ghi 15680 dòng'), html, 'en'), []);
  assert.equal(kiemBai(d('wrote 15681 lines', 'đã ghi 15680 dòng'), html, 'en').length, 1);
  assert.equal(kiemBai(d('wrote 15680 lines', 'đã xoá 15680 dòng'), html, 'en').length, 1);
});
test('mỗi thứ tiếng chỉ đối chiếu với phần của mình trong bài', () => {
  const html = '<div class="ml-en"><pre>sync: first line</pre></div><div class="ml-vi"><pre>đồng bộ: dòng đầu</pre></div>';
  const d = (m) => ({ noiLienTuong: { cau: [{ cau: 'a', mau: m }] } });
  assert.deepEqual(kiemBai(d('sync: first line'), html, 'en'), []);
  assert.equal(kiemBai(d('sync: first line'), html, 'vi').length, 1);
});
test('chữ hỏng định dạng bị bắt, mã và glob thì không', () => {
  for (const x of ['a &amp; b', 'x <b>y</b>', 'một **đậm** nhé', 'lẻ ` dấu', 'l\uFFFDi', 'e\u0301']) assert.equal(loiChu(x).length, 1, x);
  for (const x of ['`src/**`', 'paths: src/**, prisma/**', 'a && b', '`&amp;`', 'Đường ắ ỗ ữ ⇒ ✓']) assert.deepEqual(loiChu(x), [], x);
});

test('đáp án đúng được rải đều ba chỗ, hai thứ tiếng xếp giống nhau, chạy lại không đổi', () => {
  const cau = (i, n, cuoi) => ({ hoi: `h${i}`, dapAn: [`${n} sai ${i}`, `${n} dung ${i}`, cuoi ?? `${n} sai nua ${i}`], dung: 1, vi: 'v' });
  const bai = Object.fromEntries(Array.from({ length: 10 }, (_, b) => [`b${b}`, { trangThai: 'da-soat', vi: { cauHoi3: [0, 1, 2].map((i) => cau(i, 'vi', i === 2 ? 'Cả hai' : null)) }, en: { cauHoi3: [0, 1, 2].map((i) => cau(i, 'en', i === 2 ? 'Both' : null)) } }]));
  assert.ok(soiDapAn(bai).some((x) => x.includes('vị trí 2')));
  assert.deepEqual(xepKhoa(bai), [10, 10, 10]);
  assert.deepEqual(soiDapAn(bai).filter((x) => x.includes('vị trí')), []);
  for (const b of Object.values(bai)) for (const i of [0, 1, 2]) {
    const [v, e] = [b.vi.cauHoi3[i], b.en.cauHoi3[i]];
    assert.equal(v.dapAn[v.dung], `vi dung ${i}`); assert.equal(e.dapAn[e.dung], `en dung ${i}`); assert.equal(v.dung, e.dung);
    if (i === 2) { assert.equal(v.dapAn[2], 'Cả hai'); assert.equal(e.dapAn[2], 'Both'); }
  }
  const truoc = JSON.stringify(bai); xepKhoa(bai); assert.equal(JSON.stringify(bai), truoc);
  // Thêm bài mới: chỉ bài mới đổi chỗ.
  const moi = { ...JSON.parse(truoc), m: { trangThai: 'da-soat', vi: { cauHoi3: [0, 1, 2].map((i) => cau(i, 'vi')) }, en: { cauHoi3: [0, 1, 2].map((i) => cau(i, 'en')) } } };
  assert.deepEqual(xepKhoa(moi, ['m']), [11, 11, 11]); const { m, ...cu } = moi; assert.equal(JSON.stringify(cu), truoc);
});
test('đáp án đúng cứ dài nhất thì bị nhắc', () => {
  const bai = Object.fromEntries([0, 1, 2, 3].map((b) => [`b${b}`, { trangThai: 'da-soat', vi: { cauHoi3: [0, 1, 2].map((i) => ({ hoi: 'h', dapAn: ['a', 'b', 'c'].map((x, j) => (j === i ? 'câu đúng dài hẳn' : x)), dung: i, vi: 'v' })) } }]));
  assert.match(soiDapAn(bai).join(), /12\/12 câu có đáp án đúng dài nhất/);
});

test('lời giải không gọi phương án theo chỗ đứng', () => {
  const b = (vi) => ({ cauHoi3: [{ hoi: 'h', dapAn: ['a', 'b', 'c'], dung: 0, vi }] });
  for (const x of ['Cách thứ ba vẫn sai.', 'Đáp án B thiếu điều kiện.', 'Hai cái đầu đếm bài.', 'Option B is wrong.', 'The third is still wrong.', 'The first two count posts.']) assert.match(kiemBai(b(x), '<p>x</p>').join(), /chỗ đứng/, x);
  for (const x of ['Bước đầu tiên là đo.', 'Người thứ hai phải chờ.', 'Ép sang long vẫn sai.', 'The first run is slow.']) assert.deepEqual(kiemBai(b(x), '<p>x</p>'), [], x);
});
