/** `npx tsx --test frontend/src/lib/soDoHoc.test.ts` — lõi sơ đồ dùng chung cho khoá học và lộ trình. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canHaiBen, catTu, catVua, chiaPhan, chuSach, danhSoBai, gioChu, KT, lienQuan, mmss, soNhieu, tachTen, timTrongSoDo, xepChang, type ChangSoDo, type OSoDo } from './soDoHoc';
import { dichLoTrinh, dungSoDoLoTrinh, dungToanCanh, loaiBuoc, type BuocVao, type LoTrinhVao } from './soDoLoTrinh';

const o = (id: number, p: Partial<OSoDo> = {}): OSoDo => ({ id, so: null, ten: `Bài ${id}`, phu: '', tenDu: `Bài ${id}`, moTa: '', loai: 'bai', ben: 'trai', trangThai: 'chua', phut: 10, thuTu: id, ...p });
const ch = (ds: OSoDo[]): ChangSoDo => ({ id: 1, so: 1, nhan: 'Chương 1', ten: 'C', phu: '', moTa: '', o: ds, tong: ds.length, xong: 0, phut: 0, trangThai: 'chua' });

/** Lấy 40 điểm trên đường bậc ba rồi đòi KHÔNG điểm nào lọt vào trong ô nào. */
function diemTren(d: string) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = d.match(/-?[\d.]+/g)!.map(Number);
  return Array.from({ length: 41 }, (_, i) => { const t = i / 40, u = 1 - t; const b = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
    return [b[0] * x0 + b[1] * x1 + b[2] * x2 + b[3] * x3, b[0] * y0 + b[1] * y1 + b[2] * y2 + b[3] * y3]; });
}

test('xepChang: đường nối không cắt ngang ô nào, ô không chồng nhau — chương 40 bài, có thẻ đang học và nhóm chọn một', () => {
  const ds = Array.from({ length: 40 }, (_, i) => o(i, { ben: i % 4 === 3 ? 'phai' : 'trai', nhom: i >= 8 && i <= 10 ? 'db' : null }));
  const x = xepChang(ch(ds), 5);
  assert.equal(x.o.length, 40);
  for (const { d } of x.day) for (const [px, py] of diemTren(d)) for (const b of x.o) {
    assert.ok(!(px > b.x + 0.01 && px < b.x + KT.cot - 0.01 && py > b.y && py < b.y + b.h), `dây cắt ô ${b.id}`);
  }
  for (const ben of [0, KT.xPhai]) {
    const cot = x.o.filter((b) => b.x === ben).sort((a, b) => a.y - b.y);
    for (let i = 1; i < cot.length; i++) assert.ok(cot[i].y >= cot[i - 1].y + cot[i - 1].h + KT.khe - 0.01);
    assert.ok(cot[0].y >= 0 && cot[cot.length - 1].y + cot[cot.length - 1].h <= x.cao);
  }
  assert.equal(x.o.find((b) => b.id === 5)!.h, KT.the, 'bài đang học thành thẻ lớn');
  assert.deepEqual(x.o.map((b) => b.id), ds.map((b) => b.id), 'thứ tự DOM = thứ tự học');
});

test('xepChang: nhóm chọn một có một khung bọc đủ lựa chọn và chỉ MỘT đường nối', () => {
  const x = xepChang(ch([o(1), o(2, { nhom: 'db' }), o(3), o(4, { nhom: 'db', ben: 'phai', trangThai: 'xong' })]), null);
  assert.equal(x.khung.length, 1);
  const k = x.khung[0];
  assert.equal(k.xong, true, 'xong một lựa chọn là xong nhóm');
  for (const id of [2, 4]) { const b = x.o.find((n) => n.id === id)!; assert.ok(b.y >= k.y && b.y + b.h <= k.y + k.h && b.x >= k.x && b.x + KT.cot <= k.x + k.w); }
  const b3 = x.o.find((n) => n.id === 3)!; assert.ok(b3.y >= k.y + k.h, 'bước ngoài nhóm không lọt vào khung');
  assert.deepEqual(x.day.map((d) => d.khoa).sort(), ['ndb', 'o1', 'o3']);
});

test('xepChang: màu dây theo trạng thái; chương không có lab để trống cột phải; chặng trống ô vẫn đủ cao cho ô chương', () => {
  const x = xepChang(ch([o(1, { trangThai: 'xong' }), o(2, { trangThai: 'xong' }), o(3)]), 2);
  assert.deepEqual(x.day.map((d) => d.trangThai), ['xong', 'dang', 'chua']);
  assert.ok(x.o.every((b) => b.x === 0));
  assert.ok(xepChang(ch([o(1)]), null).cao >= KT.chuongCao + 2 * KT.dem);
});

test('chiaPhan: 72 bước ⇒ các phần đều ≤ 12, giữ đủ bước, không xé nhóm chọn một', () => {
  const ds = Array.from({ length: 72 }, (_, i) => o(i, { nhom: i >= 11 && i <= 13 ? 'g' : null, trangThai: i < 12 ? 'xong' : 'chua' }));
  const p = chiaPhan(ch(ds), 30);
  assert.ok(p.length >= 6 && p.every((x) => x.o.length <= 12));
  assert.deepEqual(p.flatMap((x) => x.o.map((y) => y.id)).sort((a, b) => a - b), ds.map((x) => x.id));
  assert.equal(p.filter((x) => x.o.some((y) => y.nhom === 'g')).length, 1);
  assert.equal(p.filter((x) => x.trangThai === 'dang').length, 1);
  assert.deepEqual(p[1].phan, { thu: 2, tong: p.length });
  assert.equal(chiaPhan(ch(ds.slice(0, 12)), null).length, 1);
});

test('canHaiBen: phần toàn bước học chia đôi hai bên, không xé nhóm; đã có hai loại thì giữ nguyên', () => {
  const ds = [1, 2, 3, 4, 5, 6].map((i) => o(i, { nhom: i === 3 || i === 4 ? 'g' : null }));
  const c = canHaiBen(ch(ds));
  assert.deepEqual(c.o.map((x) => [x.id, x.ben, Boolean(x.don)]), [[1, 'trai', false], [2, 'trai', false], [3, 'trai', false], [4, 'trai', false], [5, 'phai', true], [6, 'phai', true]]);
  assert.ok(xepChang(c, null).cao < xepChang(ch(ds), null).cao);
  const lan = ch([...ds, o(7, { ben: 'phai' })]);
  assert.equal(canHaiBen(lan), lan);
  assert.equal(canHaiBen(ch(ds.slice(0, 2))).o.every((x) => x.ben === 'trai'), true);
});

test('tachTen: tách ở dấu hai chấm, Lab, ngoặc cuối; không tách ở giờ và ở "Bước 1"', () => {
  assert.deepEqual(tachTen('Đọc auth.log và secure: sshd Accepted/Failed/Invalid user'), { ten: 'Đọc auth.log và secure', phu: 'sshd Accepted/Failed/Invalid user' });
  assert.deepEqual(tachTen('Lab 7 — Vì sao dịch vụ khởi động lại lúc 03:12? (tìm bằng journal)'), { ten: 'Vì sao dịch vụ khởi động lại lúc 03:12?', phu: 'Lab 7 · tìm bằng journal' });
  assert.deepEqual(tachTen('Bước 1 — Thu thập và bảo toàn: băm mọi tệp'), { ten: 'Bước 1 — Thu thập và bảo toàn', phu: 'băm mọi tệp' });
  assert.deepEqual(tachTen('🛠 Mốc dự án 3 — Lược đồ'), { ten: 'Mốc dự án 3 — Lược đồ', phu: '' });
  assert.deepEqual(tachTen('Giao thức & Cổng phổ biến'), { ten: 'Giao thức & Cổng phổ biến', phu: '' });
});

test('KH-16 danhSoBai: bài thiếu số lấy theo vị trí khi các bài có số đều khớp; lệch thì không đoán', () => {
  assert.deepEqual(danhSoBai('Chương 11 — Log mạng', [null, null, 'Lab 11', '11.4']), ['11.1', '11.2', '11.3', '11.4']);
  assert.deepEqual(danhSoBai('Mục 0 — Mở đầu', [null, null, '0.1']), [null, null, '0.1']);
  assert.deepEqual(danhSoBai('Chương 2 — X', [null, '2.1', '2.2']), [null, '2.1', '2.2']);
  assert.deepEqual(danhSoBai('Chương 2 — X', [null, null]), [null, null]);
});

test('timTrongSoDo: không dấu, tìm cả phần phụ và mô tả, khớp tên đứng trước', () => {
  const ds = [o(1, { ten: 'Bộ lọc', moTa: 'có nhắc dmesg' }), o(2, { ten: 'Thông điệp của nhân', phu: 'dmesg -T, journalctl -k', so: '7.5' }), o(3, { ten: 'dmesg nâng cao' }), o(4, { ten: 'Đọc log' })];
  assert.deepEqual(timTrongSoDo('dmesg', ds).map((x) => x.id), [3, 2, 1]);
  assert.deepEqual(timTrongSoDo('thong diep', ds).map((x) => x.id), [2]);
  assert.deepEqual(timTrongSoDo('doc', ds).map((x) => x.id), [4]);
  assert.deepEqual(timTrongSoDo('7.5', ds).map((x) => x.id), [2]);
  assert.deepEqual(timTrongSoDo('d', ds), []);
});

test('lienQuan: hai chiều, theo thứ tự học, bỏ id lạ', () => {
  const truoc = new Map([[3, [1, 2, 99]], [5, [3]], [4, [3]]]); const tt = new Map([1, 2, 3, 4, 5].map((i) => [i, i]));
  assert.deepEqual(lienQuan(3, truoc, tt), { truoc: [1, 2], sau: [4, 5] });
  assert.deepEqual(lienQuan(null, truoc, tt), { truoc: [], sau: [] });
  assert.equal(mmss(650), '10:50'); assert.equal(mmss(3725), '1:02:05');
});

const b = (id: number, title: string, p: Partial<BuocVao> = {}): BuocVao => ({ id, title, kind: 'primary', ...p });
test('lộ trình: dữ liệu cũ (thiếu trường mới) vẫn dựng được; nhóm chọn một đếm là một bước', () => {
  const st = [{ stage: 0, stageLabel: 'Cơ sở dữ liệu', nodes: [b(1, 'SQL'), b(2, 'PostgreSQL', { nhomChon: 'db', phut: 60 }), b(3, 'MySQL', { nhomChon: 'db', phut: 60 }), b(4, 'Dự án: blog'), b(5, 'Redis', { kind: 'alternative' })] }];
  const r = dungSoDoLoTrinh(st, new Set([2]), 1, 'vi');
  const c = r.chang[0];
  assert.deepEqual([c.tong, c.xong, c.phut, c.trangThai], [4, 1, 60, 'dang']);
  assert.deepEqual(c.o.map((x) => [x.ben, Boolean(x.tuyChon), x.trangThai]), [['trai', false, 'dang'], ['trai', false, 'xong'], ['trai', false, 'chua'], ['phai', false, 'chua'], ['trai', true, 'chua']]);
  assert.equal(c.anh, null, 'chưa có hình ⇒ không chừa khung');
  assert.equal(dungSoDoLoTrinh(st, new Set(), null, 'vi').chang[0].trangThai, 'chua', 'học 0% không tím');
  assert.equal(loaiBuoc(b(9, 'X', { loaiBuoc: 'kiem-tra' })), 'kiem-tra');
});

test('toàn cảnh: nhóm từ API thắng, thiếu thì suy theo slug; quan hệ hai chiều, bỏ slug lạ', () => {
  const r = (slug: string, p: Partial<LoTrinhVao> = {}): LoTrinhVao => ({ slug, title: slug, type: 'skill', nodeCount: 10, doneCount: 0, ...p });
  const t = dungToanCanh([r('git'), r('react', { truoc: ['git', 'khong-co'] }), r('frontend', { type: 'role', truoc: ['git', 'react'], doneCount: 3 }), r('la', { nhom: 'san-pham', doneCount: 10 })]);
  assert.deepEqual([...t].map(([n, d]) => [n, d.map((x) => x.slug)]), [['nen-tang', ['git']], ['nghe', ['frontend']], ['san-pham', ['la']], ['ky-nang', ['react']]]);
  assert.deepEqual(t.get('nen-tang')![0].sau, ['react', 'frontend']);
  assert.deepEqual(t.get('ky-nang')![0].truoc, ['git']);
  assert.deepEqual([t.get('nghe')![0].trangThai, t.get('san-pham')![0].trangThai], ['dang', 'xong']);
});

test('chuSach: gỡ thực thể, thẻ định dạng, Markdown có cặp; giữ <none>, ***, NFC', () => {
  assert.equal(chuSach('Bài &quot;object storage&quot; &amp; R2 &#8594; CDN'), 'Bài "object storage" & R2 → CDN');
  assert.equal(chuSach('ảnh <none>, <local1> và <b>đậm</b><br/>hết'), 'ảnh <none>, <local1> và đậm hết');
  assert.equal(chuSach('Khoá `on:` và **quan trọng**, che *** lọt ở đâu'), 'Khoá on: và quan trọng, che *** lọt ở đâu');
  assert.equal(chuSach('Tiếng Việt: ế ộ ữ'.normalize('NFD')), 'Tiếng Việt: ế ộ ữ');
  assert.equal(chuSach(null), '');
});

test('catTu: cắt ở ranh giới từ, không để dấu treo', () => {
  assert.equal(catTu('một hai ba bốn năm', 14), 'một hai ba…');
  assert.equal(catTu('cấu hình tự viết — và nhiều thứ khác', 20), 'cấu hình tự viết…');
  assert.equal(catTu('ngắn', 14), 'ngắn');
});

test('tiếng Anh: thời lượng và số nhiều', () => {
  assert.deepEqual([gioChu(19, 'en'), gioChu(116, 'en'), gioChu(120, 'en'), gioChu(0, 'en'), gioChu(116, 'vi')], ['19~min', '1~h 56~min', '2~h', '', '1~giờ 56~phút'].map((x) => x.replaceAll('~', '\u00a0')));
  assert.deepEqual([soNhieu(1, 'step'), soNhieu(2, 'step'), soNhieu(0, 'step')], ['step', 'steps', 'steps']);
});

test('dichLoTrinh: bản Anh thay chữ, thiếu thì lùi về tiếng Việt; id và hình không đổi', () => {
  const d = { slug: 'x', title: 'Mạng', titleEn: 'Networking', description: 'Mô tả', stages: [{ stage: 0, stageLabel: 'Nền tảng', stageLabelEn: 'Basics', tenNgan: 'Nền', tenNganEn: 'Base', nodes: [
    { id: 7, title: 'Địa chỉ IP', titleEn: 'IP addresses', subtitle: 'phụ đề', kind: 'primary', lessons: [{ ten: 'Bài 1', tenEn: 'Lesson 1', href: '/a' }], resources: [{ title: 'Sách', titleEn: 'Book', url: 'u' }] }, { id: 8, title: 'Chưa dịch', subtitle: 'ORM cho Go', kind: 'primary' }] }] };
  const en = dichLoTrinh(d, 'en') as typeof d; const n = en.stages[0].nodes;
  assert.deepEqual([en.title, en.description, en.stages[0].stageLabel, en.stages[0].tenNgan], ['Networking', 'Mô tả', 'Basics', 'Base']);
  assert.deepEqual([n[0].id, n[0].title, n[0].subtitle, n[0].lessons![0].ten, n[0].resources![0].title, n[1].title, n[1].subtitle], [7, 'IP addresses', null, 'Lesson 1', 'Book', 'Chưa dịch', null]);
  assert.equal(dichLoTrinh(d, 'vi').stages[0].nodes[0].title, 'Địa chỉ IP');
  const h = { 'Nền tảng': { url: 'u.webp', rong: 16, cao: 9 } };
  assert.equal(dungSoDoLoTrinh(en.stages, new Set(), null, 'en', h).chang[0].anh?.url, 'u.webp', 'hình tra theo nhãn gốc');
});

test('catVua: vừa số dòng, luôn cắt ở ranh giới từ, không để dấu treo trước "…"', () => {
  const w = (t: string) => t.length;
  assert.equal(catVua('Your home router and Wi-Fi network', 25, 1, w), 'Your home router and…');
  assert.equal(catVua('Probes, resources, autoscaling and a shutdown that works', 26, 2, w), 'Probes, resources, autoscaling and a…');
  assert.equal(catVua('ngắn thôi', 25, 1, w), 'ngắn thôi');
  assert.equal(catVua('một từ, hai từ', 9, 1, w), 'một từ…');
  assert.equal(catVua('supercalifragilistic', 5, 1, w), 'supercalifragilistic');
});

test('dichLoTrinh: bỏ số chặng lặp và phụ đề trùng tên bước', () => {
  const d = { stages: [{ stage: 4, stageLabel: '5 · Profit and Loss', nodes: [{ id: 1, title: 'Getting Paid', subtitle: 'Getting paid', kind: 'primary' }, { id: 2, title: 'IP', subtitle: 'Giao thức', subtitleEn: 'Internet Protocol', kind: 'primary' }] }, { stage: 5, stageLabel: '2 ngôn ngữ', nodes: [] }] };
  const r = dichLoTrinh(d, 'en');
  assert.deepEqual([r.stages[0].stageLabel, r.stages[1].stageLabel], ['Profit and Loss', '2 ngôn ngữ']);
  assert.deepEqual(r.stages[0].nodes.map((n) => n.subtitle), [null, 'Internet Protocol']);
});
