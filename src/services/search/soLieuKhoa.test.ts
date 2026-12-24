/** CuongMini biết số bài, kỳ, giờ, giá của mọi khoá (WEB-63). Không CSDL, không gọi AI. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
process.env.STORAGE_SANDBOX ??= '1'; process.env.JWT_SECRET ??= 'gia-gia-gia-gia-gia-gia-gia-gia-gia';
const { chuGio, datSoLieu, dongSoLieu, tongSoLieu, xepTheoKy } = await import('./soLieuKhoa.js');
const { khoiKhoaLienQuan, laHoiSo } = await import('./khoaTheoChuDe.js');
const { dungPhanDong } = await import('../kienThucCuongThai/index.js');
const { cauHoiVeSanPham } = await import('../kienThucCuongThai/chatWeb.js');
const { dungPromptLuot } = await import('../ai.service.js');
type SL = import('./soLieuKhoa.js').SoLieuKhoa;

const x = (slug: string, ten: string, o: Partial<SL> = {}): SL => ({ slug, ten, ma: null, ky: null, thuTu: null, hocKy: null, soBai: 10, soChuong: 2, giay: 0, thieuDo: false, soBaiVideo: 0, kieu: 'FREE', gia: 0, giaGiam: null, mienPhiToi: null, level: null, dangSoan: false, ...o });
const DS = [
  x('postgresql', 'PostgreSQL — Zero to Production|||PostgreSQL — Từ số 0 tới production', { ky: 4, thuTu: 2, soBai: 121, soChuong: 14, giay: 73_900, soBaiVideo: 98, level: 'BEGINNER' }),
  x('docker', 'Docker', { ky: 5, thuTu: 1, soBai: 115, soChuong: 17, giay: 73_900, thieuDo: true, soBaiVideo: 90 }),
  x('kubernetes', 'Kubernetes', { ky: 8, soBai: 48, dangSoan: true }), x('rust', 'Rust', {}),
  x('front-end-web-development-with-react', 'Front-End Web Development with React', { ma: 'FER202', hocKy: 'Học kỳ 5', soBai: 188, soChuong: 16, giay: 3000, soBaiVideo: 74 }),
  x('java-pro', 'Java Pro', { ky: 7, kieu: 'PAID', gia: 299000, giaGiam: 199000 }), x('nang', 'Kafka', { ky: 9, kieu: 'PRO' }),
];
const HANG = DS.map((k, i) => ({ slug: k.slug, ma: k.ma, khoa: k.ten, moTa: null, chuong: 'Chapter 1|||Chương 1', baiId: i + 1, bai: '1.1 — Docker compose with PostgreSQL|||1.1 — Docker compose với PostgreSQL', soan: true, phu: false }));
const nguonTim = { doc: async () => HANG, docKhac: async () => [], soLieu: async () => DS };
const nguon = { khoaHoc: async () => DS.filter((k) => !k.hocKy).map((k) => ({ title: k.ten, slug: k.slug, level: k.level, soLieu: k })), goiPro: async () => [] };

test('một dòng số liệu: đúng số, đúng cách làm tròn của thẻ khoá, đủ hai thứ tiếng', () => {
  assert.equal(dongSoLieu(DS[0]!), 'kỳ 4; 121 bài; 14 chương; 20,5 giờ video (98 bài có video); miễn phí; mức cơ bản'); assert.equal(dongSoLieu(DS[1]!, { en: true }), 'term 5; 115 lessons; 17 chapters; over 20.5 h of video (90 lessons with video); free');
  assert.match(dongSoLieu(DS[2]!), /chưa có video.*đang soạn/); assert.match(dongSoLieu(DS[3]!), /^chưa xếp vào kỳ nào/); assert.match(dongSoLieu(DS[4]!), /^môn Academy, Học kỳ 5; 188 bài; 16 chương; 50 phút video/);
  assert.match(dongSoLieu(DS[5]!), /giá 199\.000 ₫ \(đang giảm từ 299\.000 ₫\)/); assert.match(dongSoLieu(DS[6]!), /cần tài khoản Pro/); assert.doesNotMatch(dongSoLieu(DS[5]!, { boGia: true }), /₫|\d{3}\.\d{3}/, 'app iOS không nêu số tiền');
  assert.equal(chuGio({ giay: 59, thieuDo: false }, false), ''); assert.equal(chuGio({ giay: 36_000, thieuDo: false }, true), '10 h');
});
test('nhận ra câu hỏi con số, không nhầm với câu kiến thức', () => {
  for (const q of ['Khoá PostgreSQL có bao nhiêu bài học?', 'Khoá Docker thuộc kỳ mấy?', 'docker ky may', 'Redis mấy chương', 'học khoá này mất bao lâu', 'khoá Java giá bao nhiêu', 'Docker có video chưa', 'How many lessons does the Docker course have?', 'Which term is PostgreSQL in?', 'Is the Redis course free?', 'kỳ 5 có những khoá nào']) assert.ok(laHoiSo(q), q);
  for (const q of ['Docker là gì', 'index hoạt động thế nào', 'giải thích useEffect', 'What is a closure?']) assert.ok(!laHoiSo(q), q);
  for (const q of ['kỳ 5 có những môn nào', 'web có mấy khoá', 'how many courses are there', 'what is in term 5']) assert.ok(cauHoiVeSanPham(q), q);
});
test('hỏi con số của một khoá ⇒ lời dặn có đúng số của khoá đó, đứng đầu; hỏi bằng mã môn hay câu nối tiếp cũng ra', async () => {
  const dau = async (q: string, o = {}) => (await khoiKhoaLienQuan(q, { ...nguonTim, ...o })).chu.split('\n').find((d) => d.startsWith('- Khoá')) ?? '';
  for (const [q, re] of [['Khoá PostgreSQL có bao nhiêu bài học? Trả lời 1 câu.', /postgresql .*kỳ 4; 121 bài/], ['Khoá Docker thuộc kỳ mấy?', /courses\/docker .*kỳ 5; 115 bài/], ['docker may chuong', /17 chương/], ['mình đang gấp lắm, cho hỏi khoá PostgreSQL gồm mấy bài để còn kịp đi phỏng vấn tháng sau', /121 bài/], ['FER202 có bao nhiêu bài', /\(mã môn FER202\).*with-react .*188 bài/], ['khoá kafka giá bao nhiêu', /cần tài khoản Pro/]] as const) assert.match(await dau(q), re, q);
  assert.match(await dau('How many lessons does the Docker course have?', { en: true }), /term 5; 115 lessons/); assert.match(await dau('nó thuộc kỳ mấy?', { cauTruoc: 'Khoá Docker học gì vậy' }), /kỳ 5/);
  const k = await khoiKhoaLienQuan('build image mất bao lâu thì bình thường', nguonTim); assert.doesNotMatch(k.chu, /KHÔNG thấy/);
});
test('đang ở trang một khoá thì "khoá này" là khoá đó', async () => {
  const k = await khoiKhoaLienQuan('khoá này có bao nhiêu bài, thuộc kỳ mấy?', { ...nguonTim, trangKhoa: 'docker' }); assert.match(k.chu, /Khoá của trang đang mở[^\n]*\n"Docker": kỳ 5; 115 bài/); assert.doesNotMatch(k.chu, /KHÔNG thấy/);
  const p = await dungPromptLuot({ message: 'How many chapters are in this course?', nguCanhTrang: { loai: 'trang', tieuDe: 'Docker', duongDan: '/en/courses/docker' } } as never, { nguon, nguonTim }); assert.match(p, /17 chapters/);
  assert.equal((await khoiKhoaLienQuan('khoá này mấy bài', { ...nguonTim, trangKhoa: 'khong-co' })).chu.includes('undefined'), false);
});
test('danh sách mọi khoá trong lời dặn: xếp theo kỳ, có số của từng khoá, tổng khớp dòng đầu trang', () => {
  const s = dungPhanDong(DS.filter((k) => !k.hocKy).map((k) => ({ title: k.ten, slug: k.slug, soLieu: k })), []); assert.match(s, /6 khoá, 15 kỳ, 314 bài, 41 giờ video; 1 khoá còn đang soạn/);
  assert.ok(s.indexOf('### Kỳ 4 ') < s.indexOf('/postgresql —') && s.indexOf('/postgresql —') < s.indexOf('### Kỳ 5 ') && s.indexOf('### Kỳ 5 ') < s.indexOf('/docker —')); assert.match(s, /\/docker — 115 bài; 17 chương; hơn 20,5 giờ video\n/); assert.match(s, /### Khoá chưa xếp vào kỳ nào\n- Rust/); assert.ok(!s.includes('|||'));
  assert.deepEqual(tongSoLieu(DS), { khoa: 6, ky: 15, bai: 314, gio: 41, dangSoan: 1, academy: 1 }); assert.deepEqual(xepTheoKy(DS).map((k) => k.ky?.so ?? 0), [4, 5, 7, 8, 9, 0]);
  assert.doesNotMatch(dungPhanDong(DS.map((k) => ({ title: k.ten, slug: k.slug, soLieu: k })), [], { boGia: true }), /₫/); datSoLieu(null);
});
