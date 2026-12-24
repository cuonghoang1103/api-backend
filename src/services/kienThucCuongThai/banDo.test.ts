/** Bản đồ web kèm mọi lượt chat: đủ năm, kỳ, khoá, trang; đúng trạng thái; gọn; đứng trước phần đổi theo câu hỏi. Ký hiệu [[tim: …]] ra link bài thật. */
import assert from 'node:assert/strict';
import { after, test } from 'node:test';

process.env.STORAGE_SANDBOX ??= '1'; process.env.JWT_SECRET ??= 'gia-gia-gia-gia-gia-gia-gia-gia-1234567890';
const { dungBanDo } = await import('./banDo.js'); const { TRANG_WEB } = await import('../../config/trangWeb.gen.js'); const { datSoLieu } = await import('../search/soLieuKhoa.js'); const { datKhoChuDe, dungKho } = await import('../search/khoaTheoChuDe.js'); const { datSoDem } = await import('../search/cauTrucWeb.js');
const { KyHieuTim, thayKyHieu } = await import('../cuongMini/kyHieuTim.js'); const { locCaCau } = await import('../cuongMini/locRa.js'); const { dungPromptLuot } = await import('../ai.service.js');
const khoa = (slug: string, ten: string, ky: number | null, o: object = {}) => ({ slug, ten, ma: null, ky, thuTu: 1, hocKy: null, soBai: 115, soChuong: 17, giay: 3600, thieuDo: false, soBaiVideo: 9, kieu: 'FREE', gia: 0, giaGiam: null, mienPhiToi: null, level: null, dangSoan: false, ...o });
const SL = [khoa('docker', 'Docker', 5), khoa('deep-learning', 'Deep Learning with PyTorch', 10, { dangSoan: true }), khoa('api-gateway', 'API Gateway with Kong', null), khoa('web-foundations', 'Web Programming Foundations|||Nền tảng Lập trình Web', 1), khoa('swt', 'Software Testing', null, { hocKy: 'Kỳ 5', ma: 'SWT301' })];
const D = { codeLab: { bai: 12_664, bo: [{ slug: 'postgresql', ten: 'PostgreSQL', bai: 210, nhom: ['Database'] }], nhom: ['Database'] }, de: { tong: 2079, mon: { SWT301: { ten: 'x', loai: { FE: 3 } } } }, loTrinh: { nghe: [{ slug: 'devops', ten: 'DevOps' }], kyNang: [{ slug: 'git', ten: 'Git' }] }, baiViet: 1 };
let id = 0; const bai = (slug: string, ten: string, ma: string | null, b: Array<[string, string?]>) => b.map(([t, y]) => ({ slug, khoa: ten, ma, chuong: 'Chương 1', baiId: ++id, bai: t, soan: true, y }));
const kho = dungKho([...bai('api-design', 'API & System Design', null, [['5.3 — Rate limiting|||5.3 — Giới hạn tần suất'], ['5.0 — Slide Chương 5: rate limiting'], ['Lab 5 — Rate limiting']]), ...bai('docker', 'Docker', null, [['7.1 — Volumes in depth|||7.1 — Volume, đào sâu', 'vì sao container mất dữ liệu'], ['3.1 — Images']]), ...bai('software-testing', 'Software Testing', 'SWT301', [['1.1 — Rate limiting tests']])]);
after(() => { datKhoChuDe(null); datSoDem(null); datSoLieu(null); });

test('bản đồ: đủ bốn năm, đúng kỳ, trạng thái, số bài; trang nào cũng có việc làm được; app iOS không có trang mua bán', () => {
  const s = dungBanDo(SL, D); for (const x of ['Năm 1 Nền tảng', 'Năm 2 Cốt lõi', 'Năm 3 Chuyên sâu', 'Năm 4 Chuyên gia', 'docker 115/17', 'deep-learning (Deep Learning with PyTorch) 115/17 ĐANG SOẠN', 'Chưa xếp kỳ: api-gateway', 'web-foundations (Web Programming Foundations / Nền tảng Lập trình Web) 115/17', '12.664 bài', 'postgresql 210', 'theo nghề: devops', '2.079 đề', 'Ngôn ngữ (4 ngành:', '/interview tập phỏng vấn', '[[tim: ', 'mình chưa tìm ra']) assert.ok(s.includes(x), x);
  assert.match(s, /Kỳ 5 [^\n]*docker 115\/17(?! ĐANG)/); assert.doesNotMatch(s, /\bswt \(|\|\|\|/); assert.ok(TRANG_WEB.filter((t) => s.includes(`· ${t.href} `) || s.includes(`: ${t.href} `)).length > 60);
  const ios = dungBanDo(SL, D, { boGia: true }); assert.doesNotMatch(ios, /· \/(pro|shop|wallet) |trả phí|cần Pro/);
  assert.match(dungBanDo([], null), /TRANG làm được việc gì/);
});
test('bản đồ đứng trước phần đổi theo câu hỏi, đầu lời dặn giống nhau giữa hai câu; không gửi danh sách khoá hai lần', async () => {
  datKhoChuDe(kho); datSoDem(D); datSoLieu(SL as never); const nguon = { khoaHoc: async () => [{ title: 'Docker', slug: 'docker', level: null }], goiPro: async () => [] };
  const [a, b] = await Promise.all(['docker volume là gì', 'web có bao nhiêu khoá học'].map((message) => dungPromptLuot({ message } as never, { nguon }))); const i = a!.indexOf('## BẢN ĐỒ WEB'); const j = a!.indexOf('không bao giờ nói web không có'.replace('không bao', 'KHÔNG bao'));
  assert.ok(i > 0 && j > i); assert.equal(a!.slice(0, j), b!.slice(0, j)); assert.doesNotMatch(b!, /Khoá học đang mở trên cuongthai\.com/);
  assert.match(a!, /## Ngày giờ hiện tại\n(thứ|Chủ nhật)[^\n]*\/20\d\d, \d\d:\d\d \(giờ Việt Nam\)/); assert.match(await dungPromptLuot({ message: 'chào', homNay: '2026-12-24', gioPhut: '09:05' } as never, { nguon }), /thứ Năm, ngày 24\/12\/2026, 09:05\. /);
  for (const c of [{ voice: true }, { nguCanhTrang: { loai: 'thi-that', tieuDe: 'x', duongDan: '/exam/1', chan: true } }]) assert.doesNotMatch(await dungPromptLuot({ message: 'chào', ...c } as never, { nguon }), /BẢN ĐỒ WEB/);
});
test('ký hiệu tìm bài: ra bài chính chứ không ra slide, lab, môn trường; không có thì nói chưa tìm ra; ký hiệu của gia sư để nguyên', () => {
  assert.match(thayKyHieu('Xem [[tim: rate limiting | giới hạn tần suất]].', kho), /^Xem \[5\.3 — Giới hạn tần suất\]\(https:\/\/cuongthai\.com\/courses\/api-design\/learn\?lessonId=1\) \(khoá API & System Design\)\.$/);
  assert.match(thayKyHieu('[[tim@docker: mất dữ liệu container | volume]]', kho), /7\.1 — Volume/); assert.match(thayKyHieu('[[tim@docker: service mesh]]', kho), /^\[khoá Docker\]\(https:\/\/cuongthai\.com\/courses\/docker\)$/); assert.match(thayKyHieu('[[mon: swt301]]', kho), /\[SWT301 Software Testing\]/);
  assert.equal(thayKyHieu('đọc [[tim: nấu phở | pho]] nhé', kho), 'đọc nấu phở nhé'); assert.equal(thayKyHieu('đọc [[tim nấu phở]] nhé, [[mon: Môn Lạ]]', kho), 'đọc nấu phở nhé, Môn Lạ'); assert.equal(thayKyHieu('xem [[bai:12]] và [[lab:x]]', kho), 'xem [[bai:12]] và [[lab:x]]');
  datKhoChuDe(kho); const c = 'Bạn gặp lỗi quá tải, đọc [[tim: rate limiting | throttling]] nhé, mảng a[0] nữa.'; for (const n of [1, 3, 8, 200]) { const k = new KyHieuTim(); let ra = ''; for (let i = 0; i < c.length; i += n) ra += k.day(c.slice(i, i + n)); assert.match(ra + k.xong(), /đọc \[5\.3 — [^\]]+\]\([^)]+lessonId=1\) \(khoá API & System Design\) nhé, mảng a\[0\] nữa\.$/, `mẩu ${n}`); }
  assert.match(locCaCau('', c), /lessonId=1/); assert.equal(new KyHieuTim().day('dở [[tim: ab'), 'dở ');
});
test('chưa tìm ra khác với không có', () => {
  assert.equal(locCaCau('', 'Hiện web chưa có khoá COBOL nhé.'), 'Hiện mình chưa tìm ra khoá COBOL nhé.'); assert.match(locCaCau('', 'The site does not have a photography course.'), /^I have not found a photography course/); assert.equal(locCaCau('', 'Web chưa có app Android.'), 'Web chưa có app Android.');
});
test('ký hiệu không ra bài: không chen câu báo thiếu vào giữa, cuối câu trả lời nói một lần; đã có link bài khác thì thôi', () => {
  datKhoChuDe(kho); const chay = (c: string, n: number) => { const k = new KyHieuTim(); let ra = ''; for (let i = 0; i < c.length; i += n) ra += k.day(c.slice(i, i + n)); return ra + k.xong(); };
  for (const n of [1, 7, 300]) {
    const a = chay('Bạn nên đọc [[tim: nấu phở]] rồi [[tim: nướng bánh]] nhé. Còn gì nữa không?', n); assert.match(a, /^Bạn nên đọc nấu phở rồi nướng bánh nhé\. Còn gì nữa không\?\n\nMình chưa có link đúng bài/); assert.equal(a.split('chưa có link').length, 2); assert.doesNotMatch(a, /\[\[|chưa tìm ra/);
    assert.doesNotMatch(chay('Đọc [[tim: rate limiting]] rồi [[tim: nấu phở]] nhé.', n), /chưa/); assert.match(chay('Read [[tim: cooking]] first.', n), /^Read cooking first\.\n\nI do not have/);
  }
  assert.match(locCaCau('', 'Bạn đọc [[tim: nấu phở]] nhé.'), /https:\/\/cuongthai\.com\/courses nhé\.$/);
});
test('bản đồ: App Store chỉ khẳng định hai app; phần AI của CV cần Pro, bản cho iPhone không nhắc Pro', () => {
  const w = dungBanDo([], null); const i = dungBanDo([], null, { boGia: true }); assert.match(w, /chỉ có CT Work và CT Language là chắc chắn/); assert.match(w, /CT Courses thì chỉ sang https:\/\/cuongthai\.com\/ct-courses/); assert.match(w, /CẦN PRO[^.]*MỌI phần AI của CV/); assert.doesNotMatch(i, /CẦN PRO|tài khoản Pro/);
});
