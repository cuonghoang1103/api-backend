/**
 * PRO192 practice (Java OOP) · bộ dựng đề CHẠY TRÊN MÁY người học (01/11/2026).
 *
 * Quyết định của chủ web 01/11: "Không cần chấm trên web — có đề, output, đáp án… đầy đủ để tôi tự làm trên máy cá nhân và
 * tự chạy tự chấm." ⇒ mọi đề `tests: { loai: 'manual', chayTaiMay }` (như 23 đề manual của testing-practice): trang hiện nút
 * "Tự đánh dấu đã giải"; code khởi đầu (⬇ "Tải .zip") mang theo:
 *   src/…            code của người học (starter: thân hàm thay bằng TODO; lời giải: bản đầy đủ)
 *   cham/…           lớp kiểm của đề (harness gọi lớp người học, soi cấu trúc bằng reflection) — chỉ đề OOP
 *   tests/N.in|.out  ca mẫu (ca ẩn KHÔNG có tệp, chỉ nằm mã hoá trong cham.mjs)
 *   cham.mjs         máy chấm Node (khuôn _cham-mau.mjs): javac → chạy từng ca (so output đã chuẩn hoá xuống dòng/khoảng
 *                    trắng cuối dòng, diff từng dòng) → luật mã nguồn (đề LAB211: luật thầy) → điểm. Cùng một tệp cho mọi đề,
 *                    khác mỗi khối `DE`.
 *
 * OUTPUT MONG ĐỢI không viết tay: `_dung.mjs` chạy LỜI GIẢI bằng chính cham.mjs (`--record`) rồi ghi `_ket-qua.json`
 * (khoá = id đề, kèm băm lời giải + ca) — nguồn đề đọc lại tệp đó. Đổi lời giải/ca mà chưa chạy _dung.mjs ⇒ bộ xuất báo lỗi.
 *
 * Khởi đầu suy ra từ lời giải bằng dấu:      //>> <mã giữ chỗ> ⏎ <dòng 2…>
 *                                              …thân lời giải…
 *                                            //<<
 * ⇒ khởi đầu thay cả khối bằng mã giữ chỗ (cùng thụt lề), lời giải bỏ hai dòng dấu. `khoiDau: { 'Tệp.java': '…' }` để
 * cho hẳn một tệp khởi đầu khác.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { rutThan } from './_rut-than.mjs';

const DAY = path.dirname(fileURLToPath(import.meta.url));
export const KHOA = 'object-oriented-programming';
const CACHE = path.join(DAY, '_ket-qua.json');
const MAU = fs.readFileSync(path.join(DAY, '_cham-mau.mjs'), 'utf8');
export const KIEM_JAVA = fs.readFileSync(path.join(DAY, '_Kiem.java'), 'utf8');

let cache = null;
const docCache = () => (cache ??= fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {});
/** _dung.mjs gom các đề cần chạy lời giải để ghi output mong đợi. */
export const CAN_GHI = [];

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** <code>…</code> có escape — dùng cho mọi tên kiểu generic trong đề (List<String> …). */
export const c = (s) => `<code>${esc(s)}</code>`;
/** khối <pre> có escape. */
export const pre = (s) => `<pre>${esc(String(s).replace(/^\n/, '').replace(/\s+$/, ''))}</pre>`;
export const j = String.raw;
/** Luật `need` đòi nhiều thứ nhưng KHÔNG đòi thứ tự khai báo (dùng kèm flags: 'g'). */
export const caHai = (...res) => '^' + res.map((r) => `(?=[\\s\\S]*(?:${r}))`).join('');

/** Bỏ dấu //>> … //<< ⇒ { giai, khoi }. */
export function tachDau(src) {
  const lines = String(src).replace(/^\n/, '').replace(/\s+$/, '').split('\n');
  const giai = [], khoi = [];
  let trong = false;
  for (const l of lines) {
    const m = /^(\s*)\/\/>>\s?(.*)$/.exec(l);
    if (m) {
      if (trong) throw new Error('//>> lồng nhau');
      trong = true;
      for (const x of m[2].split('⏎')) khoi.push((m[1] + x.replace(/^ /, '').replace(/ $/, '')).replace(/\s+$/, ''));
      continue;
    }
    if (/^\s*\/\/<<\s*$/.test(l)) {
      if (!trong) throw new Error('//<< thừa');
      trong = false;
      continue;
    }
    giai.push(l);
    if (!trong) khoi.push(l);
  }
  if (trong) throw new Error('thiếu //<<');
  return { giai: giai.join('\n') + '\n', khoi: khoi.join('\n') + '\n' };
}

const bam = (x) => crypto.createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 16);
const hai = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : { en: v, vi: v });

/** Khối "chạy máy chấm" cuối đề (EN/VI) — lệnh chính xác cho Windows và macOS. */
function khoiChay(de, lang) {
  const nd = de.src === 'src' ? 'src/' : `${de.src}/`;
  if (lang === 'vi') {
    return `<h4>Chạy máy chấm trên máy bạn</h4>
<p>Website KHÔNG chấm bài này. Bấm <b>Tải .zip</b> ở khung code, giải nén, sửa code trong <code>${nd}</code>, rồi trong thư mục bài (thư mục chứa <code>cham.mjs</code>) chạy:</p>
<pre>node cham.mjs</pre>
<p>Giải nén ra một thư mục mang tên bài (gọi là <code>&lt;thư-mục&gt;</code>). <b>Windows</b> (PowerShell): <code>cd "$env:USERPROFILE\\Downloads\\&lt;thư-mục&gt;"</code> — cmd: <code>cd /d %USERPROFILE%\\Downloads\\&lt;thư-mục&gt;</code> — rồi <code>node cham.mjs</code>. <b>macOS</b> (Terminal): <code>cd ~/Downloads/&lt;thư-mục&gt;</code> rồi <code>node cham.mjs</code>. Mẹo: gõ <code>cd </code> rồi kéo thư mục vào cửa sổ terminal. Cần Node.js 18+ và JDK ${de.javaMin === 8 ? '8 trở lên (khuyên 17 hoặc 21)' : `${de.javaMin} trở lên`} — <code>javac -version</code> phải chạy được.</p>
<p>Máy chấm biên dịch <code>${nd}</code> bằng <code>javac</code>, chạy ${de.cases.length} ca (${de.cases.filter((x) => x.h).length} ca ẩn — không in trong đề), so output từng dòng (bỏ qua khoảng trắng cuối dòng và kiểu xuống dòng Windows/macOS), in diff dòng sai${de.rules.length || de.lab211 ? ', soát luật mã nguồn' : ''} rồi cho điểm. In <b>ALL CHECKS PASSED</b> ⇒ quay lại đây bấm <b>Tự đánh dấu đã giải</b>. <code>node cham.mjs --case 2 --show</code> in input và toàn bộ output của bạn cho ca 2.</p>`;
  }
  return `<h4>Run the grader on your machine</h4>
<p>The website does NOT grade this exercise. Press <b>Tải .zip</b> (download) above the code, unzip it, edit the code in <code>${nd}</code>, then inside the exercise folder (the one with <code>cham.mjs</code>) run:</p>
<pre>node cham.mjs</pre>
<p>The zip unpacks into a folder named after the exercise (<code>&lt;folder&gt;</code> below). <b>Windows</b> (PowerShell): <code>cd "$env:USERPROFILE\\Downloads\\&lt;folder&gt;"</code> — cmd: <code>cd /d %USERPROFILE%\\Downloads\\&lt;folder&gt;</code> — then <code>node cham.mjs</code>. <b>macOS</b> (Terminal): <code>cd ~/Downloads/&lt;folder&gt;</code> then <code>node cham.mjs</code>. Tip: type <code>cd </code> and drag the folder into the terminal window. You need Node.js 18+ and JDK ${de.javaMin === 8 ? '8 or newer (17 or 21 recommended)' : `${de.javaMin}+`} — <code>javac -version</code> must work.</p>
<p>The grader compiles <code>${nd}</code> with <code>javac</code>, runs ${de.cases.length} case(s) (${de.cases.filter((x) => x.h).length} hidden — not printed in this text), compares your output line by line (trailing spaces and Windows/macOS line endings ignored), prints a diff of the wrong lines${de.rules.length || de.lab211 ? ', checks the source rules' : ''} and gives a score. When it prints <b>ALL CHECKS PASSED</b>, come back and press <b>Tự đánh dấu đã giải</b> (self-mark as solved). <code>node cham.mjs --case 2 --show</code> prints the input and your whole output for case 2.</p>`;
}

/**
 * Một đề Java chạy trên máy.
 * spec: { id, tieuDe, doKho, phut, khaiNiem, the, moTa{en,vi}, yeuCau{en[],vi[]}, dauVao, dauRa, rangBuoc?,
 *         main ('Main' | 'main.Main' | lớp harness), tep { 'Main.java': lời giải có dấu //>> //<< } (dưới src/),
 *         khoiDau? { tệp: starter riêng }, harness? { 'KiemTra.java': … } (dưới cham/, kèm Kiem.java khi kiem: true),
 *         ca: [{ ten, vao | phien:[…], tepCa?:{}, an? }], quyTac?: [{ id, en, vi, re, flags?, file?, need?, chuoi? }], lab211?,
 *           (luật soi mã đã bỏ chú thích và nội dung chuỗi; cần soi cả chữ trong "…" thì chuoi: true)
 *         sai?: [{ ten, thay: [['Tệp.java', cũ, mới]] }] (lời giải cài lỗi: _dung.mjs chạy, máy chấm PHẢI bắt; không ghi vào JSON),
 *         dung?: [{ ten, thay: [['Tệp.java', cũ, mới]] }] (bài ĐÚNG viết kiểu khác: máy chấm PHẢI cho đạt — chống luật chấm oan),
 *         java: 8 | 17 (bản javac --release để KIỂM — _dung.mjs), loose?, timeoutMs?, goiY, loiHayGap, giaiThich, thuatNgu?, dangBai? }
 */
export function deJava(s) {
  const javaMin = s.java ?? 8;
  const src = s.src ?? 'src';
  const giai = {}, khoi = {};
  for (const [f, text] of Object.entries(s.tep)) {
    const t = tachDau(text);
    giai[`${src}/${f}`] = t.giai;
    khoi[`${src}/${f}`] = t.khoi;
  }
  for (const [f, text] of Object.entries(s.khoiDau || {})) {
    if (text == null) delete khoi[`${src}/${f}`];
    else khoi[`${src}/${f}`] = String(text).replace(/^\n/, '').replace(/\s+$/, '') + '\n';
  }
  const harness = {};
  for (const [f, text] of Object.entries(s.harness || {})) harness[`cham/${f}`] = String(text).replace(/^\n/, '').replace(/\s+$/, '') + '\n';
  if (s.kiem) harness['cham/Kiem.java'] = KIEM_JAVA;
  const caGoc = s.ca.map((x) => ({ name: hai(x.ten).en, ...(x.phien ? { sessions: x.phien.map(chuanVao) } : { input: chuanVao(x.vao ?? '') }), ...(x.tepCa ? { files: x.tepCa } : {}), ...(x.args ? { args: x.args } : {}) }));
  // tuỳ chọn chạy ảnh hưởng tới output ghi lại ⇒ vào khoá băm (chỉ khi có, để băm các đề cũ không đổi)
  const tuyChon = { ...(s.homNay ? { homNay: s.homNay } : {}), ...(s.captcha ? { captcha: s.captcha } : {}) };
  const khoaBam = bam({ giai, harness, caGoc, main: s.main, v: 1, ...(Object.keys(tuyChon).length ? { tuyChon } : {}) });
  const daGhi = (s.ketQua ?? docCache())[s.id];
  const coKq = daGhi && daGhi.bam === khoaBam;
  if (!coKq && !process.env.PRO192_DUNG) throw new Error(`${s.id}: output mong đợi chưa có / đã cũ — chạy: node content/codelab/pro192-practice/nguon/_dung.mjs`);
  const ra = coKq ? daGhi.ra : caGoc.map(() => null);
  // tệp của ca (data/*.csv của lab) giống nhau giữa các ca ⇒ lưu MỘT lần trong DE.shared, ca chỉ giữ khoá (cham.mjs gọn)
  const shared = {};
  const gonTep = (x) => {
    if (!x.files) return x;
    const k = 'f' + bam(x.files).slice(0, 8);
    shared[k] = x.files;
    const { files, ...rest } = x;
    return { ...rest, filesRef: k };
  };
  const cases = caGoc.map((x, i) => (s.ca[i].an ? { h: Buffer.from(JSON.stringify({ ...gonTep(x), expected: ra[i] }), 'utf8').toString('base64') } : { ...gonTep(x), expected: ra[i] }));
  const DE = {
    id: s.id, title: hai(s.tieuDe).en, src, extra: Object.keys(harness).length ? ['cham'] : [], main: s.main || 'Main', javaMin,
    timeoutMs: s.timeoutMs ?? 10000, loose: !!s.loose, lab211: !!s.lab211, ...(s.release ? { release: s.release } : {}), ...tuyChon,
    rules: (s.quyTac || []).map((r) => ({ id: r.id, en: r.en, vi: r.vi, re: r.re, ...(r.flags ? { flags: r.flags } : {}), ...(r.file ? { file: r.file } : {}), ...(r.need ? { need: true } : {}), ...(r.chuoi ? { chuoi: true } : {}) })),
    cases,
    ...(Object.keys(shared).length ? { shared } : {}),
  };
  const cham = MAU.replace('/*@@DE@@*/null', JSON.stringify(DE, null, 1)).replace('@@TEN@@', `${s.id} — ${DE.title}`);
  const mau = {};
  s.ca.forEach((x, i) => {
    if (x.an || s.khongMau) return;
    if (x.phien) x.phien.forEach((p, k) => { mau[`tests/${i + 1}${k ? `-session${k + 1}` : ''}.in`] = chuanVao(p); });
    else mau[`tests/${i + 1}.in`] = caGoc[i].input || '\n';
    // tệp mà ca cần trong thư mục chạy (vd data/books.csv) — để tự chạy tay được: java -cp … Main < tests/1.in (trong tests/1/)
    for (const [f, t] of Object.entries(x.tepCa || {})) mau[`tests/${i + 1}/${f}`] = t;
    if (ra[i] != null) mau[`tests/${i + 1}.out`] = ra[i];
  });
  if (process.env.PRO192_DUNG) CAN_GHI.push({ id: s.id, bam: khoaBam, coKq, java: javaMin, src, giai, khoi, harness, cham, cases: caGoc, sai: s.sai || [], dung: s.dung || [] });

  const moTa = hai(s.moTa), yc = s.yeuCau || { en: [], vi: [] };
  const viDu = s.ca.map((x, i) => [x, i]).filter(([x]) => !x.an).slice(0, s.soViDu ?? 2).map(([x, i]) => ({
    input: { en: x.phien ? x.phien.map((p, k) => `— session ${k + 1} —\n${p}`).join('\n') : (x.vao || '(no input)'), vi: x.phien ? x.phien.map((p, k) => `— lần chạy ${k + 1} —\n${p}`).join('\n') : (x.vao || '(không nhập gì)') },
    output: catDong(ra[i] ?? '(run _dung.mjs)', i),
    explanation: { en: `Case ${i + 1} — ${hai(x.ten).en}.`, vi: `Ca ${i + 1} — ${hai(x.ten).vi}.` },
  }));
  return {
    tieuDe: s.tieuDe,
    ngonNgu: 'java',
    doKho: s.doKho,
    phut: s.phut,
    ...(s.dangBai ? { dangBai: s.dangBai } : {}),
    khaiNiem: s.khaiNiem || [],
    tienQuyet: s.tienQuyet || [],
    the: ['java', 'pro192', 'run-locally', ...(s.the || [])],
    moTa: { en: `${moTa.en}\n${khoiChay(DE, 'en')}`, vi: `${moTa.vi}\n${khoiChay(DE, 'vi')}` },
    yeuCau: yc,
    dauVao: s.dauVao,
    dauRa: s.dauRa,
    rangBuoc: [
      ...(s.rangBuoc || []),
      { en: `Java ${javaMin === 8 ? '8+ syntax only (it must also compile on the JDK 8 of the exam room)' : `${javaMin}+`}; no build tool — plain javac. Main class: ${DE.main}.`, vi: `Cú pháp Java ${javaMin === 8 ? '8 (phải biên dịch được cả trên JDK 8 của phòng thi)' : `${javaMin}+`}; không cần công cụ build — javac thuần. Lớp chạy: ${DE.main}.` },
    ],
    viDu,
    goiY: s.goiY,
    loiHayGap: s.loiHayGap,
    giaiThich: s.giaiThich,
    ...(s.thuatNgu ? { thuatNgu: s.thuatNgu } : {}),
    khoiDau: { ...khoi, ...harness, ...mau, 'cham.mjs': cham },
    loiGiai: { ...giai, ...harness, ...mau, 'cham.mjs': cham },
    tests: {
      loai: 'manual',
      chayTaiMay: {
        lenh: 'node cham.mjs', lyDo: 'java', runner: 'javac+java', java: javaMin, main: DE.main,
        tep: Object.keys(khoi).filter((f) => f.endsWith('.java')),
        ...(s.khoiDauLoi ? { khoiDauKhongBienDich: true } : {}),
        ca: DE.cases.length, caAn: DE.cases.filter((x) => x.h).length, luat: DE.rules.map((r) => r.id).concat(DE.lab211 ? ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'] : []),
      },
    },
    loaiKiem: 'manual',
  };
}
/** Ví dụ trong đề: output dài (lab) cắt còn 40 dòng, phần còn lại xem tests/N.out. */
function catDong(t, i) {
  const d = String(t).split('\n');
  return d.length <= 41 ? t : `${d.slice(0, 40).join('\n')}\n… (+${d.length - 40} lines — full expected output: tests/${i + 1}.out)`;
}
/** stdin của một ca: giữ NGUYÊN (dòng trống đầu là cố ý — kiểm "bắt buộc nhập"), luôn kết thúc bằng \n. */
function chuanVao(v) {
  const t = String(v);
  return t.endsWith('\n') ? t : t + '\n';
}

/** Một module (một bài học) — `slug` = slug bài học Academy. */
export function moDun({ slug, ten, de, baiHoc }) {
  return { slug, ten, khoa: KHOA, baiHoc: baiHoc || slug, ngonNgu: 'java', de };
}

/** Lỗi hay gặp dùng chung cho đề chạy chương trình (đề vẫn cần ≥ 1 lỗi riêng). */
export const LOI_CHUNG = {
  tenLop: { en: 'The public class name differs from the file name (public class Main must be in Main.java) — javac refuses to compile, the grader scores 0.', vi: 'Tên lớp public khác tên tệp (public class Main phải nằm trong Main.java) — javac từ chối biên dịch, máy chấm cho 0 điểm.' },
  inThem: { en: 'Printing extra text (a debug line, a different prompt, a missing space after ":") — the output is compared line by line, so one extra character fails the case.', vi: 'In thêm chữ (dòng gỡ lỗi, lời nhắc khác, thiếu dấu cách sau ":") — output so từng dòng, thừa một ký tự là trượt ca.' },
  nextInt: { en: 'Mixing nextInt() with nextLine(): the newline left by nextInt() is read as an empty line. Read every line with nextLine() and parse it.', vi: 'Trộn nextInt() với nextLine(): ký tự xuống dòng nextInt() để lại bị đọc thành dòng rỗng. Đọc mọi dòng bằng nextLine() rồi parse.' },
  soSanhChuoi: { en: 'Comparing strings with == instead of equals() — it compares references, so two equal texts read from the keyboard are "different".', vi: 'So chuỗi bằng == thay vì equals() — nó so tham chiếu, nên hai chuỗi giống nhau đọc từ bàn phím vẫn "khác nhau".' },
};

/** Cài lỗi vào đáp án ⇒ code khởi đầu của đề "sửa lỗi review" (chỉ tệp đổi; tepMoi = tệp thêm, null = bỏ tệp). */
function caiBay(giai, { thay = [], tepMoi = {} }) {
  const khoi = {};
  for (const { tep, tim, thanh } of thay) {
    const goc = khoi[tep] ?? giai[tep];
    if (goc == null || !goc.includes(tim)) throw new Error(`bẫy: không thấy đoạn cần thay trong ${tep}: ${tim.slice(0, 60)}`);
    khoi[tep] = goc.replace(tim, thanh);
  }
  return { ...khoi, ...tepMoi };
}

/**
 * Luật thầy LAB211 soát được bằng máy (memory feedback_lab211_loi_thay_da_bat): chỉ view/main in ra màn hình, chỉ main
 * có Scanner, service không giữ/gọi repository ("CRUD không được nằm trong service" — P0011 26/10), Scanner là biến cục bộ.
 */
export const LUAT_THAY = [
  { id: 'T1', en: 'only view/ and main/ print to the screen (controller, service, repository, model, dto, utils never call System.out)', vi: 'chỉ view/ và main/ in ra màn hình (controller, service, repository, model, dto, utils không gọi System.out)', re: String.raw`\bSystem\s*\.\s*(out|err)\b`, file: '^(?!view/|main/)' },
  { id: 'T2', en: 'the keyboard (Scanner) is read only in main/', vi: 'chỉ main/ đọc bàn phím (Scanner)', re: String.raw`\bScanner\b`, file: '^(?!main/)' },
  { id: 'T3', en: 'a service never holds or calls a repository — the controller calls the repository (CRUD) and hands the data to the service', vi: 'service không giữ, không gọi repository — controller gọi repository (CRUD) rồi đưa dữ liệu cho service', re: String.raw`\b\w*Repository\b`, file: '^service/' },
  { id: 'T4', en: 'the Scanner is a local variable of main(), not a static field', vi: 'Scanner là biến cục bộ của main(), không phải trường static', re: String.raw`\bstatic\b[^;(]*\bScanner\b`, file: '^main/' },
];

/**
 * Lab CT Library / bài LAB211 (dự án nhiều package của nguồn bài học, vendor ở _lab/<lab>.json bằng _lay-lab.mjs).
 * Ca 1 = harness/input.txt chính thức của lab (+ input-2.txt = lần MỞ LẠI chương trình, + data/ của Lab 9); `ca` thêm ca ẩn.
 * Luật review LAB211 bật sẵn (lab211: true). Danh sách TODO của starter in tự động vào đề.
 */
export function deLab(lab, s) {
  const L = JSON.parse(fs.readFileSync(path.join(DAY, '_lab', `${lab}.json`), 'utf8'));
  // `bay`: code khởi đầu = ĐÁP ÁN cài sẵn lỗi (đề "sửa lỗi review") thay cho bản rút thân — { thay: [{ tep, tim, thanh }], tepMoi: {} }
  const khoiLab = s.bay ? caiBay(L.giai, s.bay) : L.khoi;
  const todo = [];
  for (const [f, t] of Object.entries(khoiLab)) {
    if (t == null) continue;
    t.split('\n').forEach((line, i) => { const m = /\/\/\s*(TODO\b.*)$/.exec(line); if (m) todo.push(`<code>src/${esc(f)}:${i + 1}</code> — ${esc(m[1].trim())}`); });
  }
  const tepCa = L.data ? Object.fromEntries(Object.entries(L.data).map(([f, t]) => [`data/${f}`, t])) : null;
  const ca0 = {
    ten: { en: `the lab's official harness input (harness/input.txt${L.vao2 ? ' + input-2.txt after a restart' : ''})`, vi: `input chính thức của lab (harness/input.txt${L.vao2 ? ' + input-2.txt sau khi mở lại' : ''})` },
    ...(L.vao2 ? { phien: [L.vao, L.vao2] } : { vao: L.vao }),
    ...(tepCa ? { tepCa } : {}),
  };
  // Ca ẩn dựng từ input chính thức: `thay` = [[chữ cũ, chữ mới]] đổi DỮ LIỆU (tên, ISBN, email…) mà giữ nguyên luồng nhập;
  // `menuRac` = lựa chọn menu chạy sau một loạt lựa chọn sai (chữ, số âm, ngoài khoảng, dòng trống).
  const doi = (t) => (s.thay || []).reduce((x, [a, b]) => x.split(a).join(b), t);
  const them = [];
  if (s.thay) them.push({ ten: { en: 'the official session with other data (titles, codes, names…)', vi: 'phiên chính thức với dữ liệu khác (tên, mã, họ tên…)' }, ...(L.vao2 ? { phien: [doi(L.vao), doi(L.vao2)] } : { vao: doi(L.vao) }), an: true });
  if (s.menuRac) them.push({ ten: { en: 'wrong menu choices of every kind, then a listing and exit', vi: 'chọn menu sai đủ kiểu, rồi liệt kê và thoát' }, vao: `abc\n-3\n99\n\n 1x\n${s.menuRac}\n${s.menuThoat ?? '0'}\n`, an: true });
  const ca = [ca0, ...them, ...(s.ca || [])].map((x) => ({ ...x, ...(tepCa && !x.tepCa ? { tepCa } : {}) }));
  const moTa = hai(s.moTa);
  const dsTodo = todo.length ? `<p><b>Your TODOs in the starter</b> (search "TODO" — NetBeans: Window › Action Items):</p><ul>${todo.map((t) => `<li>${t}</li>`).join('')}</ul>` : '';
  const dsTodoVi = todo.length ? `<p><b>Các TODO trong code khởi đầu</b> (tìm "TODO" — NetBeans: Window › Action Items):</p><ul>${todo.map((t) => `<li>${t}</li>`).join('')}</ul>` : '';
  const lop = `<p>Project layers (LAB211 review standard): <code>constants</code> (Message, Constants) · <code>model</code> · <code>dto</code> · <code>repository</code> (keeps the data, CRUD) · <code>service</code> (business rules on data the controller hands it) · <code>controller</code> · <code>view</code> · <code>utils</code> (Validation) · <code>main</code> (menu, Scanner). Main class <code>main.Main</code>.</p>`;
  const lopVi = `<p>Các tầng của dự án (chuẩn review LAB211): <code>constants</code> (Message, Constants) · <code>model</code> · <code>dto</code> · <code>repository</code> (giữ dữ liệu, CRUD) · <code>service</code> (luật nghiệp vụ trên dữ liệu controller đưa vào) · <code>controller</code> · <code>view</code> · <code>utils</code> (Validation) · <code>main</code> (menu, Scanner). Lớp chạy <code>main.Main</code>.</p>`;
  return deJava({
    id: s.id || `pro192-${lab}`,
    tieuDe: s.tieuDe, doKho: s.doKho || 'HARD', phut: s.phut || 90, dangBai: s.dangBai || 'lab',
    khaiNiem: s.khaiNiem, the: ['ct-library', 'lab211-style', ...(s.the || [])],
    moTa: { en: `${moTa.en}\n${lop}\n${dsTodo}`, vi: `${moTa.vi}\n${lopVi}\n${dsTodoVi}` },
    yeuCau: s.yeuCau || (s.bay ? {
      en: ['Fix the given code so that it passes the review: change only what the description points at — the behaviour on screen stays the same.', 'Case 1 replays the lab’s official harness input; the hidden cases use other data and other wrong inputs.', 'The grader checks the LAB211 review rules L1–L7 and the lecturer’s layering rules T1–T4 (who prints, who reads the keyboard, who calls the repository).'],
      vi: ['Sửa code cho sẵn để qua review: chỉ đổi những gì đề chỉ ra — hành vi trên màn hình giữ nguyên.', 'Ca 1 chạy lại input chính thức của lab; các ca ẩn dùng dữ liệu khác và những lần nhập sai khác.', 'Máy chấm soát luật review LAB211 L1–L7 và luật chia tầng của thầy T1–T4 (ai in, ai đọc bàn phím, ai gọi repository).'],
    } : {
      en: ['Finish every TODO; keep each class in its layer (no Scanner outside main, no printing outside view/main).', 'Case 1 replays the lab’s official harness input; the hidden cases use other data and other wrong inputs.', 'The grader also checks the LAB211 review rules L1–L7 (no System.exit, only nextLine(), List/Map declarations, no empty catch, private fields, switch with default, @Override).'],
      vi: ['Làm hết các TODO; mỗi lớp đúng tầng của nó (không Scanner ngoài main, không in ngoài view/main).', 'Ca 1 chạy lại input chính thức của lab; các ca ẩn dùng dữ liệu khác và những lần nhập sai khác.', 'Máy chấm soát thêm luật review LAB211 L1–L7 (không System.exit, chỉ nextLine(), khai báo List/Map, không catch rỗng, trường private, switch có default, @Override).'],
    }),
    dauVao: s.dauVao || { en: 'Keyboard input to the menu, one value per line (see tests/1.in).', vi: 'Nhập bàn phím cho menu, mỗi giá trị một dòng (xem tests/1.in).' },
    dauRa: s.dauRa || { en: 'Exactly the screens of the reference solution (menu, prompts, messages, tables).', vi: 'Đúng từng màn hình của đáp án (menu, lời nhắc, thông báo, bảng).' },
    main: 'main.Main', lab211: s.lab211 ?? true, java: 8, release: 8, timeoutMs: s.timeoutMs ?? 15000, homNay: s.homNay, captcha: s.captcha,
    tep: L.giai, khoiDau: khoiLab, ca, quyTac: [...(lab.startsWith('l211-') && s.luatThay !== false ? LUAT_THAY : []), ...(s.quyTac || [])], soViDu: 1,
    khoiDauLoi: s.khoiDauLoi,
    goiY: s.goiY, loiHayGap: s.loiHayGap, giaiThich: s.giaiThich, thuatNgu: s.thuatNgu,
  });
}

/**
 * 🎯 Luyện PE (Thi cuối kỳ): một câu của đề PE thật (prompt Exam Room, nguon/_pe/<Tên>.json do _lay-pe.mjs chép) với lời giải TỰ
 * VIẾT của khoá, Main = bản thay Main.class của đề (dựng lại bằng javap), mỗi khối .in = một lần chạy như phần mềm chấm của trường.
 * Khởi đầu = lớp của người học với trường giữ nguyên, mọi hàm/constructor rút thân (TODO), bỏ chú thích (chú thích là gợi ý/đáp án).
 */
const boChuThich = (code) => code.split('\n')
  .filter((l) => !/^\s*\/\//.test(l))
  .map((l) => { const i = l.indexOf('//'); return i > 0 && ((l.slice(0, i).match(/"/g) || []).length % 2 === 0) ? l.slice(0, i).replace(/\s+$/, '') : l; })
  .join('\n');
const LOI_PE = {
  chung: [
    { en: 'A method name, a parameter type or order, or a return type that differs from the box — the given Main.class was compiled against the box: compile error / NoSuchMethodError, 0 for that test case.', vi: 'Tên phương thức, kiểu hay thứ tự tham số, hoặc kiểu trả về lệch với hộp UML — Main.class đề cho được biên dịch theo hộp: lỗi biên dịch / NoSuchMethodError, 0 điểm ca đó.' },
    { en: 'Printing inside your method instead of returning the value — Main prints the result after OUTPUT:, one extra line and the test case fails.', vi: 'In ra trong phương thức thay vì trả giá trị — Main in kết quả sau OUTPUT:, thừa một dòng là trượt ca.' },
  ],
  1: { en: 'Getting the twist of a getter wrong (upper-case the whole text vs only the first letter, > vs >=) — the marks are in the twists, not in the fields.', vi: 'Sai cú xoắn của getter (viết hoa cả chuỗi hay chỉ chữ đầu, > hay >=) — điểm nằm ở cú xoắn, không ở các trường.' },
  2: { en: 'Re-declaring the parent’s fields in the child (or copying its logic) instead of super(...) and the parent’s getters/setters — the parent’s fields are private.', vi: 'Khai báo lại trường của cha trong con (hoặc chép logic) thay vì super(...) và getter/setter của cha — trường của cha là private.' },
  3: { en: 'f2/f3 working on a copy of the list — the paper checks the list it passed in, which must change in place.', vi: 'f2/f3 làm trên bản sao của list — đề kiểm chính list đã truyền vào, list đó phải đổi tại chỗ.' },
  4: { en: 'Off-by-one on the edges of a string (no dot, a single character, the first/last position) — the hidden test cases love edges.', vi: 'Lệch một ở mép chuỗi (không có dấu chấm, một ký tự, vị trí đầu/cuối) — ca ẩn rất thích các mép.' },
};
export function dePe(ten, s = {}) {
  const P = JSON.parse(fs.readFileSync(path.join(DAY, '_pe', `${ten}.json`), 'utf8'));
  const khoi = {};
  for (const [f, t] of Object.entries(P.hoc)) khoi[f] = rutThan(boChuThich(t), () => true);
  const tom = (x) => x.replace(/^(Đề )?PE\d+ \(\w+\) (question|câu) \d,? \d (marks?|điểm)? ?—\s*/, '').replace(/^(Đề )?PE\d+ \(\w+\) (question|câu) \d,? ?—?\s*/, '');
  const caVi = (t) => t.replace('paper sample', 'mẫu của đề').replace('own test', 'ca tự thêm').replace(' again', ' lần nữa');
  const tepHoc = Object.keys(P.hoc).map((f) => `<code>src/${f}</code>`).join(', ');
  const tepCho = Object.keys(P.cho).map((f) => `<code>src/${f}</code>`).join(', ');
  return deJava({
    id: s.id || `pro192-pe-${ten.replace(/^PeQ/, 'q').toLowerCase()}`,
    tieuDe: { en: `${P.pe} Q${P.cau} — ${tom(P.tieuDe.en)}`, vi: `${P.pe} câu ${P.cau} — ${tom(P.tieuDe.vi)}` },
    doKho: P.cau === 1 ? 'EASY' : 'MEDIUM', phut: s.phut || [0, 15, 20, 25, 20][P.cau], dangBai: 'pe',
    khaiNiem: s.khaiNiem || [],
    the: ['pe', `pe-q${P.cau}`],
    moTa: {
      en: `<p><b>${P.pe} (${P.ky}) · question ${P.cau} · ${P.diem} marks</b> — the real paper of the PRO192 practical exam, as in the Exam Room. In the exam room the project contains the compiled <code>Main.class</code>${Object.keys(P.cho).length > 1 ? ' and the interface' : ''}; here ${tepCho} is a stand-in rebuilt from that byte code (same prompts, same reads, same <code>OUTPUT:</code>) — do not change it. You write ${tepHoc} (Java 8, default package).</p>\n${P.deBai.en}`,
      vi: `<p><b>${P.pe} (${P.ky}) · câu ${P.cau} · ${P.diem} điểm</b> — đề thật của kỳ thi thực hành PRO192, như trong Exam Room. Ở phòng thi project có sẵn <code>Main.class</code> đã biên dịch${Object.keys(P.cho).length > 1 ? ' và interface' : ''}; ở đây ${tepCho} là bản thay dựng lại từ byte code đó (cùng lời nhắc, cùng cách đọc, cùng <code>OUTPUT:</code>) — không sửa. Bạn viết ${tepHoc} (Java 8, package mặc định).</p>\n${P.deBai.vi}`,
    },
    yeuCau: {
      en: ['Names, parameter types and order, return types exactly as in the box — Main was compiled against them.', 'Do not change the given files; Java 8 only (the exam room compiles with JDK 8).', 'Each test case is one run of Main, as the marking software does; the sample test cases of the paper are visible, our own extra ones are hidden.'],
      vi: ['Tên, kiểu và thứ tự tham số, kiểu trả về đúng như hộp UML — Main được biên dịch theo chúng.', 'Không sửa các tệp cho sẵn; chỉ Java 8 (phòng thi biên dịch bằng JDK 8).', 'Mỗi ca là một lần chạy Main, như phần mềm chấm; các ca mẫu của đề hiện ra, các ca tự thêm thì ẩn.'],
    },
    dauVao: { en: 'What the given Main asks for, then the test case number (see tests/N.in).', vi: 'Những gì Main cho sẵn hỏi, rồi số test case (xem tests/N.in).' },
    dauRa: { en: 'The screen of Main; the part after OUTPUT: is what the paper’s samples show.', vi: 'Màn hình của Main; phần sau OUTPUT: là thứ các mẫu của đề cho thấy.' },
    main: 'Main', java: 8, release: 8,
    tep: { ...P.hoc, ...P.cho }, khoiDau: khoi,
    ca: P.ca.map((x) => ({ ten: { en: x.ten, vi: caVi(x.ten) }, vao: x.vao, ...(/own/i.test(x.ten) ? { an: true } : {}) })),
    soViDu: 2,
    goiY: P.goiY.length >= 2 ? P.goiY : [...P.goiY, { en: 'Start from the box: fields, the two constructors, then one method per test case — run node cham.mjs --case N after each one.', vi: 'Bắt đầu từ hộp UML: trường, hai constructor, rồi mỗi test case một phương thức — chạy node cham.mjs --case N sau mỗi cái.' }],
    loiHayGap: [...LOI_PE.chung, LOI_PE[P.cau]],
    giaiThich: P.giaiThich.en ? P.giaiThich : { en: '<p>The reference is the course’s own solution, checked against every sample of the paper.</p>', vi: '<p>Lời giải là bản tự viết của khoá, đã đối chiếu mọi mẫu của đề.</p>' },
  });
}
