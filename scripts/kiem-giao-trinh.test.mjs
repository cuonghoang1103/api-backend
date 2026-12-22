/** Phần soạn tay của trang giáo trình không được bịa: mọi dòng log, lệnh, con số phải có trong bài (mục 4b). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { kiemBai, kiemTatCa } from './kiem-giao-trinh.mjs';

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
