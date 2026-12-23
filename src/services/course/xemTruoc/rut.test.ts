/** Bộ rút xem trước bài (mục 5) và phép chọn câu hỏi. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { haiBaCau, noiBai, rutXemTruoc, soCuaBai } from './rut.js';
import { chonCauHoi } from './cauHoi.js';
import { chuHtml, dungNoiDung, type HangXemTruoc } from './index.js';

const { default: khoaLog } = await import(new URL('../../../../content/courses/log-tu-a-den-z.mjs', import.meta.url).href) as { default: { sections: { title: string; lessons: { slug: string; title: string; content: string }[] }[] } };
const BAI = khoaLog.sections.flatMap((s) => s.lessons.map((l, i) => ({ ...l, chuong: s.title, viTri: i + 1 })));
const vi = (s: string) => s.split('|||').pop()!;
const lay = (slug: string) => BAI.find((b) => b.slug === slug)!;

test('bài 7.5: 9 khái niệm, 6 nguồn, thực hành 30 phút, nhắc 7.2 và 7.4 (mục 8)', () => {
  const r = rutXemTruoc(lay('log-7-5-kernel-dmesg').content, { so: '7.5' });
  assert.equal(r.khaiNiem.length, 9);
  assert.equal(r.nguon.length, 6);
  assert.equal(r.thucHanh?.phut, 30);
  assert.ok(['7.2', '7.4'].every((x) => r.nhac.includes(x)));
  assert.equal(r.dangSoan, false);
});

test('bài 7.5 nối đúng bài: nên học trước 7.2, 7.4; dùng lại ở 13.1', () => {
  const ds = BAI.map((b, i) => ({ id: i + 1, slug: b.slug, thuTu: i, so: soCuaBai(vi(b.title), vi(b.chuong), b.viTri), ...(({ nhac, nhacSlug }) => ({ nhac, nhacSlug }))(rutXemTruoc(b.content ?? '')) }));
  const kq = noiBai(ds).get(ds.find((b) => b.slug === 'log-7-5-kernel-dmesg')!.id)!;
  const so = (ids: number[]) => ids.map((i) => ds[i - 1]!.so);
  assert.ok(['7.2', '7.4'].every((x) => so(kq.nenHocTruoc).includes(x)), so(kq.nenHocTruoc).join());
  assert.ok(so(kq.dungLaiO).length > 0 && so(kq.dungLaiO).every((x) => Number(x!.split('.')[0]) >= 7));
});

test('hai ngôn ngữ không lẫn nhau', () => {
  const c = lay('log-8-3-auth-log').content;
  const v = rutXemTruoc(c); const e = rutXemTruoc(c, { ngonNgu: 'en' });
  assert.match(v.namDuoc[0]!, /Dòng sshd/);
  assert.doesNotMatch(e.namDuoc.join(' '), /[ăâđêôơư]/);
  assert.equal(v.khaiNiem.length, e.khaiNiem.length);
});

test('số phiên bản không bị coi là số bài; tên bài không có số thì lấy số chương và vị trí (KH-16)', () => {
  assert.deepEqual(rutXemTruoc('<p>Cần Python 3.12, xem Bài 7.2 và 7.4, Node 22.1.</p>').nhac, ['7.2', '7.4']);
  assert.equal(soCuaBai('Log router và Wi-Fi ở nhà', 'Chương 11 — Mạng', 3), '11.3');
  assert.equal(soCuaBai('8.3 — Đọc auth.log', 'Chương 8', 9), '8.3');
});

test('cắt câu không cắt trong mã, số, tên miền', () => {
  assert.equal(haiBaCau('Đặt `retries: process.env.CI ? 2 : 0`. Xong. Ba. Bốn.', 400), 'Đặt `retries: process.env.CI ? 2 : 0`. Xong. Ba.');
  assert.equal(haiBaCau('Trên example.com mất 1.5 giây. Hai.'), 'Trên example.com mất 1.5 giây. Hai.');
});

test('khung "đang soạn" được nhận ra, không giả làm bài đã viết', () => {
  const r = rutXemTruoc('<h2>Tên</h2><h3>Bài này sẽ dạy</h3><ul><li>Kết nối agent với MCP</li><li>Gọi tool qua giao thức</li></ul>');
  assert.equal(r.dangSoan, true);
  assert.equal(r.namDuoc.length, 2);
  assert.equal(r.lenh.length, 0);
});

test('mổ xẻ: mảnh nào cũng có mặt trong mẫu, lời giải lấy từ bảng ngay dưới', () => {
  const r = rutXemTruoc('<h3>Bước 2 — đọc free</h3><div class="out">$ free -m\n      total  used\nMem:  7934  3262</div><p>Từng cột:</p><ul><li><code>total</code>: RAM nhân dùng được.</li><li><code>used</code>: đang bị chiếm.</li><li><code>labflow</code>: không có trong mẫu</li></ul>');
  assert.deepEqual(r.moXe.map((m) => [m.ten, m.truong.map((t) => t.t)]), [['Đọc free', ['total', 'used']]]);
});

test('câu hỏi: về đúng bài được gọi tên, bỏ câu gọi phương án bằng chữ cái và câu thiếu bản dịch', () => {
  const q = (hoi: string, vi2: string, them = {}) => ({ question: hoi, options: ['Một', 'Hai'], correctIndex: 1, explanation: vi2, ...them });
  const bai = [{ id: 1, so: '1.1', chu: 'logrotate xoay tệp' }, { id: 2, so: '1.2', chu: 'journald vòng đệm' }];
  const kq = chonCauHoi([q('Câu về <code>logrotate</code> thứ nhất?', 'Xem Bài 1.1 đã nói.'), q('Câu thứ hai về xoay tệp?', 'Bài 1.1 giải thích.'), q('Đáp án A hay B đúng?', 'Bài 1.1: câu A và B.'), q('Which one?', 'Lesson 1.2 says so.'), q('Câu về journald?', 'Bài 1.2.')], bai, 'vi');
  assert.deepEqual([...kq.keys()], [1]);
  assert.equal(kq.get(1)!.length, 2);
  assert.ok(kq.get(1)!.some((c) => c.hoi.includes('`logrotate`')));
});

const HANG: HangXemTruoc = {
  ngonNgu: 'vi', dangSoan: false, trangThai: 'nhap', cauHoi: 'a `<img src=x onerror=1>` <b>', lienTuong: null, namDuoc: ['x'], khaiNiem: [], thucHanh: null, nguon: [], chuyenThat: [],
  lenh: [{ ten: 'T', lenh: 'ls', ketQua: ['a'], giaiThich: '' }], hinh: null, noiLienTuong: { cau: [{ cau: 'nháp', mau: 'x' }] }, moXe: null, moPhong: { tieuDe: 'nháp', khoi: [{ kieu: 'chu', chu: 'x' }] }, cauHoi3: null,
};
test('phần soạn chưa soát thì không ra ngoài; chữ luôn được thoát', async () => {
  const d = await dungNoiDung(HANG, true);
  assert.equal(d.noiLienTuong, null); assert.equal(d.moPhong, undefined);
  assert.ok(d.lenh); assert.doesNotMatch(JSON.stringify(d), /<img|<b>/);
  assert.equal(chuHtml('một ` lẻ'), 'một ` lẻ');
});
test('chưa có quyền xem bài: không nhận mô phỏng và lệnh, chỉ biết là đang khoá', async () => {
  const d = await dungNoiDung({ ...HANG, trangThai: 'da-soat' }, false);
  assert.equal(d.moPhong, undefined); assert.equal(d.lenh, undefined);
  assert.deepEqual(d.khoaPhan, ['moPhong', 'lenh']);
});

test('bước seed nằm trước mốc cắt của deploy-nha.sh', () => {
  const s = fs.readFileSync(new URL('../../../../deploy.sh', import.meta.url), 'utf8');
  assert.ok(s.indexOf('xem-truoc-seed.mjs --apply') > 0 && s.indexOf('xem-truoc-seed.mjs --apply') < s.lastIndexOf('report_seed "IELTS seed"'));
});

test('chữ rút ra viết hoa đầu câu, tên lệnh thì giữ nguyên', () => {
  const r = rutXemTruoc('<h3>Tình huống đời thật</h3><ul><li><strong>Deploy lúc OJT:</strong> deploy xong mà dịch vụ cứ lặp vòng khởi động lại mãi.</li><li><strong>Quên mật khẩu:</strong> → <code>journalctl</code> trên từng máy chủ rồi thu hẹp dần theo unit.</li></ul><h3>Bước 2 — mức: -p</h3><div class="out">$ ls\na</div><h3>Bước 3 — grep cho nhanh</h3><div class="out">$ ls -l\nb</div>');
  assert.deepEqual(r.chuyenThat.map((c) => c.chu.slice(0, 12)), ['Deploy xong ', '`journalctl`']);
  assert.deepEqual(r.lenh.map((l) => l.ten), ['Mức: -p', 'grep cho nhanh']);
});

test('chuyện thật phải có ngày tháng, và một chuyện không hiện hai lần', () => {
  const r = rutXemTruoc('<h3>Góc kẻ xấu, và ở công ty làm thế nào</h3><p><strong>Thử dấu nháy đơn.</strong> Nhập một dấu nháy vào ô tìm kiếm rồi xem máy chủ trả gì.</p><p><strong>Cloudflare, 2022.</strong> Vận hành Kafka với hơn một nghìn tỉ tin nhắn giữa các dịch vụ.</p>');
  assert.deepEqual(r.chuyenThat.map((c) => [c.loai, c.ten]), [['hacker', 'Cloudflare, 2022'], ['di-lam', 'Thử dấu nháy đơn']]);
});

test('bản tiếng Anh: bỏ chua nghĩa Việt trong ngoặc, bỏ phần bài chỉ có tiếng Việt, giữ tên người', () => {
  const r = rutXemTruoc(`<p class="lead">An index signature (chữ ký chỉ mục) lets Bình book a lab in Hà Nội without naming every key first.</p>
    <h3>Summary</h3><ul><li>Unicode code points and UTF-8</li><li>Mã điểm Unicode và cách mã hoá</li></ul>
    <h3>Glossary</h3><div class="kv"><span class="k">closure (bao đóng)</span><span class="v">A function plus what it captured.</span></div><div class="kv"><span class="k">scope</span><span class="v">phạm vi, vùng code nơi biến tồn tại</span></div>`, { ngonNgu: 'en' });
  assert.equal(r.cauHoi, 'An index signature lets Bình book a lab in Hà Nội without naming every key first.');
  assert.deepEqual(r.namDuoc, ['Unicode code points and UTF-8']);
  assert.deepEqual(r.khaiNiem, [{ ten: 'closure', nghia: 'A function plus what it captured.' }]);
});
test('dấu ngược có sẵn trong bài không nuốt đoạn mã đứng sau', () => {
  const r = rutXemTruoc('<p class="lead">Bấm Alt+` để mở menu, rồi gõ <code>git log</code> trong cửa sổ dòng lệnh bên dưới.</p>');
  assert.equal(r.cauHoi, 'Bấm Alt+\u02cb để mở menu, rồi gõ `git log` trong cửa sổ dòng lệnh bên dưới.');
});

test('khoảng trắng trước tên mở đầu bằng dấu chấm hay hai chấm là của bài', () => {
  const r = rutXemTruoc('<h3>Thuật ngữ</h3><ul><li><strong>Bytecode</strong>: lệnh cho JVM, nằm trong tệp .class .</li><li><strong>Root</strong>: biến đặt ở :root , dùng cho cả trang .</li></ul>');
  assert.deepEqual(r.khaiNiem.map((k) => k.nghia.toLowerCase()), ['lệnh cho jvm, nằm trong tệp .class.', 'biến đặt ở :root, dùng cho cả trang.']);
});

test('lưới .kv rời: bản Việt và bản Anh của một bài ra cùng một mục', () => {
  const kv = (ds: string[][]) => ds.map(([k, v]) => `<div class="kv"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('');
  const hai = (en: string[][], vi: string[][]) => { const h = `<div class="ml-en">${kv(en)}</div><div class="ml-vi">${kv(vi)}</div>`; return (['vi', 'en'] as const).map((ngonNgu) => rutXemTruoc(h, { ngonNgu })); };
  const kho = hai([['SQLite', 'A library that reads one file.'], ['Key-value / cache (Redis)', 'Fast lookups by key.']], [['SQLite', 'Một thư viện đọc một file.'], ['Khoá-giá trị / cache (Redis)', 'Tra theo khoá, rất nhanh.']]);
  assert.deepEqual(kho.map((r) => [r.khaiNiem.length, r.namDuoc.length]), [[2, 0], [2, 0]]);
  const loi = hai([['“MongoDB, because no schema is faster”', 'Then you write joins by hand.'], ['Copying a famous company', 'Their scale is not yours.'], ['Three databases for two people', 'Each one needs backups.']], [['“MongoDB vì không lược đồ thì nhanh hơn”', 'Rồi tự viết lại phép nối.'], ['Bắt chước công ty nổi tiếng', 'Quy mô của họ không phải của bạn.'], ['Ba cơ sở dữ liệu cho hai người', 'Cái nào cũng cần sao lưu.']]);
  assert.deepEqual(loi.map((r) => [r.khaiNiem.length, r.namDuoc.length]), [[0, 3], [0, 3]]);
});

test('không bỏ mục nào vì tên dài; bản Việt và bản Anh đủ như nhau', async () => {
  const bai = async (tep: string, slug: string) => {
    const m = await import(new URL(`../../../../content/courses/${tep}.mjs`, import.meta.url).href) as { default: { sections: { lessons: { slug: string; content?: string }[] }[] } };
    return m.default.sections.flatMap((x) => x.lessons).find((l) => l.slug === slug)!.content!;
  };
  for (const [tep, slug, so] of [['background-jobs', 'job-4-6-quiz', 17], ['java-core-chuyen-sau', 'jvc-11-4-quiz', 6]] as const) {
    const h = await bai(tep, slug);
    for (const ngonNgu of ['vi', 'en'] as const) assert.equal(rutXemTruoc(h, { ngonNgu }).khaiNiem.length, so, `${slug} ${ngonNgu}`);
  }
  const dai = 'Confused Deputy / Indirect Prompt Injection (Phó tướng bị lừa / tiêm chỉ dẫn gián tiếp)';
  assert.equal(rutXemTruoc(`<h3>Thuật ngữ</h3><div class="kv"><span class="k">${dai}</span><span class="v">Lệnh độc giấu trong dữ liệu.</span></div>`).khaiNiem[0]?.ten, dai);
});

test('câu nói sai trong ngoặc kép là điều cần nhớ, không phải thuật ngữ', () => {
  const kv = (k: string, v: string) => `<div class="kv"><span class="k">${k}</span><span class="v">${v}</span></div>`;
  const r = rutXemTruoc(kv('MySQL', 'Máy chủ SQL phổ biến.') + kv('MongoDB', 'Kho document.') + kv('“MongoDB không có giao dịch”', 'Có từ bản 4.0.'));
  assert.deepEqual([r.khaiNiem.length, r.namDuoc], [2, ['“MongoDB không có giao dịch”: Có từ bản 4.0.']]);
});

test('bài lab: dòng điểm bị bỏ, mục đánh số chỉ thành điều cần nhớ; tiêu đề "Lab 1 summary" là tóm tắt', () => {
  const kv = (ds: string[]) => ds.map((k) => `<div class="kv"><span class="k">${k}</span><span class="v">Giải thích của mục này.</span></div>`).join('');
  const lab = rutXemTruoc(kv(['Hạn mức', 'Phòng', '1 · tuần tự', '2 · hai bản', 'Đúng — 6 điểm', '1 điểm', 'Cursor — 2']));
  assert.deepEqual([lab.khaiNiem.map((k) => k.ten), lab.namDuoc.length], [['Hạn mức', 'Phòng'], 0]);
  const nhac = rutXemTruoc(kv(['1 · Kết nối vượt 80% của max_connections', '2 · idle in transaction quá 60 giây', '3 · Đĩa trống xuống dưới 20%']));
  assert.deepEqual([nhac.khaiNiem.length, nhac.namDuoc.map((x) => x.split(':')[0])], [0, ['Kết nối vượt 80% của max_connections', 'Idle in transaction quá 60 giây', 'Đĩa trống xuống dưới 20%']]);
  assert.deepEqual(rutXemTruoc('<h3>📌 Lab 1 summary</h3><ul><li>A process owns its memory.</li></ul>', { ngonNgu: 'en' }).namDuoc, ['A process owns its memory.']);
});

test('mã trong câu giữ nguyên dấu cách trước dấu chấm, chữ quanh nó vẫn được dọn', () => {
  assert.deepEqual(rutXemTruoc('<h3>📌 Tóm tắt</h3><ul><li><code>COPY . .</code> , rồi <code>git add .</code> .</li></ul>').namDuoc, ['`COPY . .`, rồi `git add .`.']);
});

test('số mũ, chỉ số dưới và ký hiệu có dấu chấm hỏi không bị nuốt', () => {
  const r = (s: string) => rutXemTruoc(`<h3>📌 Tóm tắt</h3><ul><li>${s}</li></ul>`).namDuoc[0];
  assert.equal(r('2<sup>32−p</sup> − 2 host, 2<sup>53</sup>, log<sub>2</sub> n'), '2^(32−p) − 2 host, 2⁵³, log₂ n');
  assert.equal(r('e<sup>−x</sup>, A<sup>T</sup>, x<sub>i</sub>, x<sub>n−1</sub>, H<sub>max</sub>, f<sup>(k)</sup>'), 'e^(−x), A^T, x_i, x_(n−1), H_max, f^(k)');
  // Chữ ngay sau chỉ số thì phải ngăn ra, không thì đọc thành một chỉ số dài.
  assert.equal(r('z<sub>α</sub>σ/√n, k<sub>B</sub>T/q, A<sup>T</sup>A, V<sub>th</sub>I, x<sub>i</sub>x<sub>j</sub>'), 'z_α·σ/√n, k_B·T/q, A^T·A, V_th·I, x_i·x_j');
  assert.equal(r('H<sub>2</sub>O, x<sub>12</sub>, 2<sup>n</sup> log n, x<sub>i</sub><sup>2</sup>, x<sub>i</sub> là số, f<sub>X</sub>(x), e<sup>−x</sup>y'), 'H₂O, x₁₂, 2ⁿ log n, x_i², x_i là số, f_X(x), e^(−x)y');
  assert.equal(r('log<sub>b</sub>a, Σ<sub>i</sub>x<sub>i</sub>, ∫<sub>a</sub><sup>b</sup>e<sup>x</sup>dx'), 'log_b a, Σ_i x_i, ∫_a^b e^x dx');
  assert.equal(r("σ<sub>cid='DBI202' AND cid='CSD201'</sub>(R)"), "σ_(cid='DBI202' AND cid='CSD201')(R)");
  assert.equal(r('ngày 1<sup>st</sup>, chuỗi optional chaining ?. và a ?? b, rồi spread ... xong !'), 'ngày 1st, chuỗi optional chaining ?. và a ?? b, rồi spread ... xong!');
});
