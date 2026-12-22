/** Phần soạn tay của trang giáo trình không được bịa: mọi dòng log, lệnh, con số phải có trong bài (mục 4b). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { kiemBai, kiemHaiNgon, kiemTatCa, loiChu } from './kiem-giao-trinh.mjs';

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
