/** Số đếm, cách chia, mục lục, môn Academy: nói đúng dữ liệu, thiếu dữ liệu thì dặn nói là chưa chắc. THUẦN. */
import assert from 'node:assert/strict';
import { after, test } from 'node:test';

process.env.STORAGE_SANDBOX ??= '1';
const { datSoDem, gomCodeLab, khoiAcademy, khoiCauTruc, khoaTrongCau, khoiDemVaChia, khoiKhoaDuocNhac, khoiMucLuc } = await import('./cauTrucWeb.js'); const { datKhoChuDe, dungKho } = await import('./khoaTheoChuDe.js');
let id = 0; const khoa = (slug: string, ten: string, ch: string[], o: { ma?: string; soan?: boolean } = {}) => ch.flatMap((c, i) => [1, 2, 3].map((n) => ({ slug, ma: o.ma ?? null, khoa: ten, moTa: 'Mô tả môn', chuong: c, baiId: ++id, bai: `${i}.${n} — Bài ${n}`, soan: o.soan ?? true })));
const kho = dungKho([
  ...khoa('docker', 'Docker', ['Section 0 — Setup|||Mục 0 — Cài đặt', 'Chapter 1 — Images|||Chương 1 — Ảnh', 'Chapter 2 — Layers|||Chương 2 — Tầng', 'Chapter 4 — Networks|||Chương 4 — Mạng']),
  ...khoa('react', 'React', ['Chapter 1 — JSX|||Chương 1 — JSX']), ...khoa('react-native', 'React Native & Expo', ['Chương 1 — Style', 'Chương 2 — Expo'], { soan: false }), ...khoa('web-design', 'Web Design', ['Chương 1 — HTML'], { ma: 'WED201c' }), ...khoa('nodejs', 'Node.js', ['Chương 1 — Event loop'])]);
const cay = [{ name: 'CuongThai', tracks: [{ slug: 'postgresql', name: 'PostgreSQL', exerciseCount: 210 }, { slug: 'postgresql-practice', name: 'PostgreSQL — Luyện tập', exerciseCount: 292 }] }, { name: 'Database', tracks: [{ slug: 'postgresql', name: 'PostgreSQL', exerciseCount: 210 }] }, { name: 'Rỗng', tracks: [] }];
const D = { codeLab: gomCodeLab(cay, 12_664), de: { tong: 2079, mon: { WED201C: { ten: 'Web Design', loai: { FE: 5, PE: 2 } } } }, loTrinh: { nghe: [{ slug: 'backend', ten: 'Backend' }], kyNang: [{ slug: 'git', ten: 'Git' }, { slug: 'sql', ten: 'SQL' }] }, baiViet: 60 };
const SL = [{ slug: 'web-design', ten: 'Web Design', ma: 'WED201c', ky: null, thuTu: null, hocKy: 'Kỳ 3', soBai: 90, soChuong: 16, giay: 0, thieuDo: false, soBaiVideo: 0, kieu: 'FREE', gia: 0, giaGiam: null, mienPhiToi: null, level: null, dangSoan: false }];
after(() => { datKhoChuDe(null); datSoDem(null); });

test('đếm: lấy tổng thật, bộ nằm ở hai nhóm chỉ đếm một lần', () => {
  assert.equal(D.codeLab.bo.length, 2); assert.deepEqual(D.codeLab.nhom, ['CuongThai', 'Database']); const s = khoiDemVaChia('Bộ Code Lab PostgreSQL có bao nhiêu bài?', D); assert.match(s, /12\.664 bài luyện trong 2 bộ/); assert.match(s, /"PostgreSQL": 210 bài/); assert.match(s, /292 bài/); assert.match(s, /KHÔNG tự đếm/);
  assert.match(khoiDemVaChia('môn WED201 có mấy đề', D), /WED201 \(Web Design\): 7 đề, gồm 5 đề FE, 2 đề PE/); assert.match(khoiDemVaChia('how many roadmaps are there', D, { en: true }), /3 lộ trình/); assert.match(khoiDemVaChia('có bao nhiêu mô phỏng', D), /KHÔNG tự đếm|Mô phỏng chạy từng bước: \d+/);
});
test('chia nhóm: khối ngành của Academy lấy từ tệp của trang; không có số liệu thì dặn nói chưa chắc', () => {
  const s = khoiDemVaChia('Academy có mấy ngành', D); for (const x of ['Công nghệ Thông tin', 'Quản trị Kinh doanh', 'Công nghệ Truyền thông', 'Ngôn ngữ', 'Khoa học Máy tính']) assert.ok(s.includes(x), x);
  assert.match(khoiDemVaChia('code lab chia thành những nhóm nào', null), /chưa có số liệu chắc chắn/); for (const c of ['docker là gì', 'học react thế nào', 'nhóm mình có 5 người', 'có bao nhiêu hành tinh trong hệ mặt trời']) assert.equal(khoiDemVaChia(c, D), '', c);
});
test('mục lục: đúng số chương, chương kế tiếp trong cùng khoá, nhảy số vẫn đúng', () => {
  const s = khoiMucLuc('chương 2 khoá Docker nói gì, chương sau là gì', kho); assert.match(s, /được hỏi: "Chương 2 — Tầng"/); assert.match(s, /KẾ TIẾP trong khoá: "Chương 4 — Mạng"/); assert.match(khoiMucLuc('chapter 4 of the Docker course', kho, { en: true }), /Chapter 4 — Networks[\s\S]*phần cuối/);
  assert.match(khoiMucLuc('khoá docker chương 9 học gì', kho), /KHÔNG có chương mang số 9/); assert.match(khoiMucLuc('khoá này chương 1 dạy gì', kho, { trangKhoa: 'react' }), /Chương 1 — JSX/); assert.match(khoiMucLuc('mục lục khoá React Native', kho), /"React Native & Expo"[\s\S]*ĐANG SOẠN[\s\S]*Chương 2 — Expo/);
  assert.match(khoiMucLuc('khoá React gồm những chương gì', kho), /"React" https/); assert.match(khoiMucLuc('còn chương 1 thì sao', kho, { cauTruoc: 'khoá Node.js học gì' }), /Event loop/); assert.equal(khoiMucLuc('docker là gì', kho), '');
});
test('Academy theo mã (thiếu chữ cuối vẫn ra), theo kỳ, mã lạ thì nói không có', async () => {
  assert.match(khoiAcademy('môn WED201 học gì', kho, SL, D), /WED201c "Web Design": https:\/\/cuongthai\.com\/courses\/web-design · .*Kỳ 3; 90 bài.*5 đề FE, 2 đề PE/); assert.match(khoiAcademy('link môn XYZ999', kho, SL, D), /XYZ999: chưa tìm ra môn[\s\S]*đừng đưa link/);
  assert.match(khoiAcademy('kỳ 3 bên Academy học môn gì', kho, SL, D), /Kỳ 3 của Academy: 1 môn tính mọi ngành\. Riêng ngành Kỹ thuật phần mềm[\s\S]*DBI202/); assert.match(khoiAcademy('which subjects are in term 3 for SE', kho, SL, D, { en: true }), /Software Engineering/); assert.equal(khoiAcademy('docker là gì', kho, SL, D), '');
  datKhoChuDe(kho); datSoDem(D); assert.match(await khoiCauTruc('PostgreSQL trong code lab có mấy bài', { soLieu: async () => SL }), /210 bài/); assert.equal(await khoiCauTruc('viết hàm cộng hai số'), '');
});
test('khoá được nhắc tên thì luôn kèm mục lục, kể cả khi không hỏi mục lục; ghi đúng đã đủ hay đang soạn', () => {
  assert.match(khoiKhoaDuocNhac('khoá docker có dạy networks không', kho), /"Docker" https:\/\/cuongthai\.com\/courses\/docker \[đã đủ bài\] 4 mục theo thứ tự \(áp chót: \"Chương 2 — Tầng\", cuối: \"Chương 4 — Mạng\"\): Mục 0 — Cài đặt \| Chương 1 — Ảnh/); assert.match(khoiKhoaDuocNhac('react native học được chưa', kho), /React Native & Expo[^\n]*ĐANG SOẠN, mới có 0\/6 bài/);
  assert.deepEqual(khoaTrongCau(kho, 'học k8s hay node js trước, có cần wed201 không').map((k) => k.slug), ['web-design', 'nodejs']); assert.equal(khoiKhoaDuocNhac('trời hôm nay đẹp', kho), '');
});
test('câu nối tiếp và tên gọi tắt vẫn có mục lục; hỏi chương áp chót, chương cuối thì chỉ đúng chương', () => {
  assert.match(khoiMucLuc('thế chương áp chót học gì', kho, { cauTruoc: 'khoá docker học những gì' }), /được hỏi: "Chương 2 — Tầng"/); assert.match(khoiMucLuc('chương cuối thì sao', kho, { cauTruoc: 'cái đó hay nhỉ', dapTruoc: 'Bạn xem https://cuongthai.com/courses/docker nhé' }), /được hỏi: "Chương 4 — Mạng"[\s\S]*phần cuối/);
  assert.match(khoiKhoaDuocNhac('khoá native có phần expo không', kho), /"React Native & Expo"/); assert.match(khoiKhoaDuocNhac('có dạy ảnh không', kho, { cauTruoc: 'khoá docker' }), /"Docker"/); assert.equal(khoiKhoaDuocNhac('cảm ơn bạn nhiều', kho, { cauTruoc: 'viết hàm cộng' }), '');
});
test('khung 9 kỳ của mọi ngành, kể cả ngành hẹp; ngành học của chủ web thì không kéo Academy vào', () => {
  for (const [c, re] of [['ngành an toàn thông tin kỳ 2 học gì', /An toàn thông tin theo khung[\s\S]*APO201c/], ['sinh viên logistics kỳ 3 học môn nào', /Logistics[\s\S]*Kỳ 3|Kỳ 3[\s\S]*Logistics/], ['ngôn ngữ nhật học những môn gì ở fpt', /Khung 9 kỳ ngành Ngôn ngữ Nhật: kỳ 1/], ['ngành thiết kế vi mạch kì 5 học j', /Thiết kế vi mạch bán dẫn theo khung/], ['ngôn ngữ nhật tới kỳ 4 có môn nào', /Ngôn ngữ Nhật theo khung[\s\S]*JPD336/], ['năm 2 ngành phần mềm học gì', /Kỳ 4[\s\S]*Kỳ 5[\s\S]*Kỳ 6/]] as const) assert.match(khoiAcademy(c, kho, SL, D), re, c);
  for (const c of ['ad học ngành gì vậy', 'anh cường học ngành gì', 'chủ web học ngành nào']) { assert.equal(khoiAcademy(c, kho, SL, D), '', c); assert.equal(khoiDemVaChia(c, D), '', c); } assert.equal(khoiAcademy('mình sẽ học gì trước', kho, SL, D), '');
});
const HANG_MON = [{ slug: 'eco111-microeconomics', ma: 'ECO111', khoa: 'Microeconomics', moTa: '', chuong: 'Chapter 1', baiId: 901, bai: '1.1 — Supply', soan: true }] as never[];
test('môn Academy gọi bằng tên tiếng Việt, có dấu hay không; câu kiến thức và chữ "về", "bắt đầu từ" thì không kéo môn vào', async () => {
  const { MA_MON_VIET, maTheoTenViet } = await import('../../config/tenMonViet.js'); const m = (c: string) => maTheoTenViet(c);
  assert.ok(MA_MON_VIET.length > 200); for (const x of MA_MON_VIET) assert.match(x, /^[A-Z]{2,4}\d{3}[a-z]?$/);
  assert.equal(m('web có môn thị giác máy tính không')[0], 'CPV301'); assert.equal(m('hoc tu tuong ho chi minh o dau')[0], 'HCM202'); assert.equal(m('môn triết học mác lênin')[0], 'MLN111'); assert.equal(m('kế toán quản trị')[0], 'ACC302', 'tên dài thắng tên ngắn');
  for (const c of ['kể về bạn đi', 'nên bắt đầu từ đâu', 'mua hàng trên web', 'học lập trình C#']) assert.deepEqual(m(c), [], c);
  assert.deepEqual(m('môn vĩ mô'), ['ECO121', 'CEM501']); assert.deepEqual(m('kinh tế vi mô'), ['ECO111', 'CME501']); assert.deepEqual(m('mon kinh te vi mo').slice(0, 2), ['ECO111', 'ECO121'], 'không dấu: nêu cả hai'); assert.deepEqual(m('vĩ mo'), ['ECO121', 'CEM501']);
  for (const [c, ma] of [['môn toán rời rạc', 'MAD101'], ['tối ưu hóa', 'MAO303'], ['tối ưu hoá', 'MAO303'], ['kĩ năng giao tiếp', 'SSG105'], ['thị giác mấy tính', 'CPV301'], ['mon ma doc', 'IAM302']] as const) assert.equal(m(c)[0], ma, c); for (const c of ['học mà đọc không hiểu', 'bạn dặn mình học', 'mỳ học']) assert.deepEqual(m(c), [], c);
  const hai = dungKho([...HANG_MON, { ...(HANG_MON[0] as object), slug: 'eco121-macroeconomics', ma: 'ECO121', khoa: 'Macroeconomics', baiId: 902 }] as never[]); assert.match(khoiAcademy('co mon vi mo khong', hai, SL, D), /ECO111[\s\S]*ECO121[\s\S]*nêu đủ các môn/); assert.doesNotMatch(khoiAcademy('có môn vĩ mô không', hai, SL, D), /ECO111/);
  const k2 = dungKho([...HANG_MON]); assert.match(khoiAcademy('web có dạy kinh tế vi mô không', k2, SL, D), /ECO111 "Microeconomics"/); assert.equal(khoiAcademy('kinh tế vi mô nghĩa là gì vậy', k2, SL, D), '');
});
test('khoá có phần Y không: nói rõ máy tìm có thấy hay không; khoá làm ra gì: đưa chương dự án', () => {
  assert.match(khoiKhoaDuocNhac('khoá docker có phần blockchain không', kho), /KHÔNG thấy bài nào/); assert.doesNotMatch(khoiKhoaDuocNhac('khoá docker có mấy chương', kho), /KHÔNG thấy bài nào/);
  assert.match(khoiKhoaDuocNhac('khoá docker làm ra sản phẩm gì', kho), /Mục lục không ghi rõ dự án|Chương làm dự án|Bài làm sản phẩm/);
});
