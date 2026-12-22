// Phần dùng chung của dây chuyền viết lại đáp án quiz (QUIZ2212): nạp khoá, tìm chuỗi nguồn trong .mjs bằng AST, ghi trả từng đoạn.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import * as acorn from 'acorn';

export const GOC = path.resolve(import.meta.dirname, '../..');
export const KHO = process.env.QUIZ_KHO || '/Users/admin/Documents/claude-scratch-ae6/quiz-viet-lai'; // dữ liệu trung gian, NGOÀI repo
export const bam = (x) => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 12);
export const tach = (s) => { const [en, ...r] = String(s).split('|||'); return { en: en.trim(), vi: r.join('|||').trim() }; };
/** Chữ của một ngôn ngữ; chuỗi chỉ có một thứ tiếng (mã lệnh, tiếng Nhật, câu FE tiếng Anh) thì dùng chung. */
export const lay = (s, nn) => { const t = tach(s); return t[nn] || t.en; };
export const motNgu = (q) => !(q.options || []).some((o) => String(o).includes('|||')); // cả bốn đáp án gốc không dịch ⇒ giữ một thứ tiếng
export const tron = (arr, hat) => { // xáo có hạt giống ⇒ chạy lại ra cùng thứ tự
  const a = [...arr]; let h = parseInt(bam(String(hat)).slice(0, 8), 16);
  for (let i = a.length - 1; i > 0; i--) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const j = Math.floor((h / 2 ** 32) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const tepKhoa = (khoa) => path.join(GOC, 'content', `${khoa}.mjs`); // khoa = 'courses/redis' | 'academy/FER202'

/** Tệp SINH TỰ ĐỘNG (dòng đầu) hoặc nằm trong thư mục máy sinh ⇒ không được sửa. */
export function laTepSinh(tep, chu) {
  if (/\/content\/academy\/(_khoa-flm|_muc0-flm|_slide-flm)\//.test(tep)) return 'thư mục máy sinh';
  const dau = chu.slice(0, 600).split('\n').slice(0, 6).join('\n');
  return /^\W*(_[\w-]+\.mjs\W+)?SINH TỰ ĐỘNG/m.test(dau) ? 'đầu tệp ghi SINH TỰ ĐỘNG' : null;
}

export async function napKhoa(khoa, buster = '') {
  const m = await import(pathToFileURL(tepKhoa(khoa)).href + buster);
  return m.default ?? m;
}
/** Mọi mục { bai, slug, section, lesson } có quiz, theo đúng thứ tự khoá. */
export function cacQuiz(spec) {
  const secs = spec.sections || spec.course?.sections || [];
  return secs.flatMap((s) => (s.lessons || []).filter((l) => l?.quiz?.questions?.length).map((l) => ({ section: s, lesson: l })));
}

function duyetAst(n, cha, f) {
  if (!n || typeof n.type !== 'string') return;
  f(n, cha);
  for (const k in n) { const v = n[k]; if (k === 'type') continue; if (Array.isArray(v)) v.forEach((x) => duyetAst(x, n, f)); else if (v && typeof v.type === 'string') duyetAst(v, n, f); }
}
/** Giá trị chuỗi tĩnh của một biểu thức, hoặc null nếu phải chạy mã mới biết. */
export function chuoiTinh(n) {
  if (!n) return null;
  if (n.type === 'Literal' && typeof n.value === 'string') return n.value;
  if (n.type === 'TemplateLiteral' && !n.expressions.length) return n.quasis[0].value.cooked;
  if (n.type === 'BinaryExpression' && n.operator === '+') { const a = chuoiTinh(n.left); const b = chuoiTinh(n.right); return a != null && b != null ? a + b : null; }
  return null;
}
/** Như chuoiTinh, thêm dạng q('en', 'vi') ⇒ 'en|||vi' (helper hai chuỗi rất phổ biến trong repo). */
const laCap = (n) => n?.type === 'CallExpression' && n.callee.type === 'Identifier' && n.arguments.length === 2 && n.arguments.every((x) => chuoiTinh(x) != null);
const giaTri = (n) => chuoiTinh(n) ?? (laCap(n) ? n.arguments.map(chuoiTinh).join('|||') : null);
const nhoTep = new Map();
function phanTich(tep) {
  if (nhoTep.has(tep)) return nhoTep.get(tep);
  const chu = readFileSync(tep, 'utf8');
  const ast = acorn.parse(chu, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true });
  const nhap = []; const cau = []; const helper = new Map(); // tên helper ⇒ vị trí tham số explanation
  duyetAst(ast, null, (n) => { if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && /Function/.test(n.init?.type || '')) { const i = n.init.params.findIndex((x) => x.type === 'Identifier' && x.name === 'explanation'); if (i >= 0) helper.set(n.id.name, i); } });
  duyetAst(ast, null, (n, cha) => {
    if (/^(Import|Export(Named|All))Declaration$/.test(n.type) && typeof n.source?.value === 'string') nhap.push(n.source.value);
    // Dạng 1: { question, options: [...], correctIndex }. Dạng 2: Q(…, question, [...options], correctIndex, explanation?) hoặc [question, [...], …]
    let mang; let hoi = null; let nutHoi = null; let giai; let neo = null; let kieu;
    if (n.type === 'ObjectExpression') {
      const p = Object.fromEntries(n.properties.filter((x) => x.type === 'Property' && !x.computed).map((x) => [x.key.name ?? x.key.value, x]));
      if (p.options?.value.type !== 'ArrayExpression') return;
      mang = p.options.value; hoi = giaTri(p.question?.value); nutHoi = p.question?.value; giai = p.explanation?.value; neo = p.correctIndex ?? p.options; kieu = 'doi-tuong';
    } else if (n.type === 'ArrayExpression' && cha && (cha.type === 'CallExpression' || cha.type === 'ArrayExpression')) {
      const ds = cha.type === 'CallExpression' ? cha.arguments : cha.elements; const i = ds.indexOf(n);
      mang = n; hoi = ds.slice(0, i).map(giaTri).filter((x) => x != null); nutHoi = ds.slice(0, i); giai = ds.slice(i + 1).find((x) => giaTri(x) != null); kieu = 'tham-so'; if (!giai && cha.type === 'CallExpression' && helper.get(cha.callee.name) === ds.length) neo = ds[ds.length - 1];
    } else return;
    const op = mang.elements.map(giaTri);
    if (op.length > 1 && op.every((x) => x != null)) cau.push({ op, mang, hoi, nutHoi, giai, neo, kieu, vung: n.type === 'ObjectExpression' ? n : cha });
  });
  const r = { tep, chu, nhap, cau, sinh: laTepSinh(tep, chu) }; nhoTep.set(tep, r); return r;
}
export const quenTep = () => nhoTep.clear();
/** Mọi tệp .mjs trong content/ mà khoá nhập vào (bắc cầu). */
export function cayTep(khoa) {
  const thay = new Map(); const hang = [tepKhoa(khoa)];
  while (hang.length) {
    const t = hang.pop(); if (thay.has(t) || !existsSync(t) || !t.endsWith('.mjs')) continue;
    const r = phanTich(t); thay.set(t, r);
    for (const s of r.nhap) if (s.startsWith('.')) hang.push(path.resolve(path.dirname(t), s));
  }
  return [...thay.values()];
}
const xep = (a) => JSON.stringify([...a].sort());
/** Khoá nhận ra cùng một câu dù đề tổng hợp có đảo thứ tự đáp án. */
export const bamTap = (q) => bam([q.question, [...(q.options || [])].sort(), (q.code || '').trim()]);
/** Mọi chỗ khai ĐÚNG câu này (đề tổng hợp hay chép lại câu của quiz chương ⇒ sửa cùng một lượt). Trả { cho: [{ tep, muc }] } hoặc { loi }. */
export function timNguon(cay, q) {
  const kh = xep(q.options); let thay = []; // so theo TẬP đáp án: helper ở vài khoá đảo vị trí lúc chạy
  for (const r of cay) for (const c of r.cau) {
    if (xep(c.op) !== kh) continue;
    if (c.kieu === 'doi-tuong' ? c.hoi != null && c.hoi !== q.question : c.hoi.length && !c.hoi.some((h) => q.question === h || q.question.includes(h))) continue;
    thay.push({ tep: r.tep, muc: c, sinh: r.sinh });
  }
  if (thay.length > 1 && q.code) { const m = thay.filter((x) => { let co = false; duyetAst(x.muc.vung, null, (n) => { if (chuoiTinh(n)?.trim() === q.code.trim()) co = true; }); return co; }); if (m.length) thay = m; }
  if (!thay.length) return { loi: 'không thấy khai báo tĩnh (câu dựng bằng mã)' };
  const s = thay.find((x) => x.sinh); if (s) return { loi: `tệp máy sinh (${s.sinh}): ${path.relative(GOC, s.tep)} — sửa ở nguồn` };
  if (thay.some((x) => x.muc.kieu === 'tham-so' && !x.muc.neo && !(q.explanation && giaTri(x.muc.giai) === q.explanation))) return { loi: 'helper chưa nhận explanation — thêm tham số cho helper trước' };
  return { cho: thay };
}

/** Viết một chuỗi JS theo đúng kiểu nháy đang dùng ở chỗ đó. */
export function vietChuoi(s, nhay) {
  let t = s.replace(/\\/g, '\\\\').replace(/\r/g, '\\r').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029').replace(/\n/g, '\\n');
  t = nhay === '`' ? t.replace(/`/g, '\\`').replace(/\$\{/g, '\\${') : t.replaceAll(nhay, '\\' + nhay);
  return nhay + t + nhay;
}
const nhayCua = (chu, n) => { while (n.type === 'BinaryExpression') n = n.left; return chu[n.start]; };
function thayGiaTri(chu, n, moi) { // giữ dạng q('en','vi') nếu đang dùng
  if (!laCap(n)) return [{ start: n.start, end: n.end, moi: vietChuoi(moi, nhayCua(chu, n)) }];
  const t = tach(moi); return n.arguments.map((x, i) => ({ start: x.start, end: x.end, moi: vietChuoi(i ? t.vi : t.en, nhayCua(chu, x)) }));
}
/** Danh sách đoạn thay { start, end, moi } cho một chỗ khai — CHỈ chuỗi options + explanation. cu/moi: { options, explanation }. */
export function doanThay(chu, muc, cu, moi) {
  const ds = [];
  muc.mang.elements.forEach((e, i) => { const j = cu.options.indexOf(muc.op[i]); if (cu.options[j] !== moi.options[j]) ds.push(...thayGiaTri(chu, e, moi.options[j])); });
  if (moi.question && moi.question !== cu.question) { const n = [].concat(muc.nutHoi || []).find((x) => giaTri(x) === cu.question); if (!n) throw new Error(`không sửa được câu hỏi tại chỗ: ${cu.question.slice(0, 80)}`); ds.push(...thayGiaTri(chu, n, moi.question)); }
  if (moi.explanation && moi.explanation !== cu.explanation) {
    if (muc.giai && giaTri(muc.giai) != null) ds.push(...thayGiaTri(chu, muc.giai, moi.explanation));
    else {
      const dau = muc.mang.elements[0]; const nhay = nhayCua(chu, laCap(dau) ? dau.arguments[0] : dau); const { neo } = muc;
      if (muc.kieu === 'tham-so') { ds.push({ start: neo.end, end: neo.end, moi: `, ${vietChuoi(moi.explanation, nhay)}` }); return ds; }
      const dauDong = chu.lastIndexOf('\n', neo.start) + 1; const lui = chu.slice(dauDong, neo.start); // chèn ngay sau correctIndex, theo cùng thụt lề và kiểu khoá
      const kn = /["']/.test(chu[neo.key.start]) ? chu[neo.key.start] : '';
      ds.push({ start: neo.end, end: neo.end, moi: `,${/^\s*$/.test(lui) ? '\n' + lui : ' '}${kn}explanation${kn}: ${vietChuoi(moi.explanation, nhay)}` });
    }
  }
  return ds;
}
export function apDung(chu, ds) { return [...ds].sort((a, b) => b.start - a.start).reduce((s, d) => s.slice(0, d.start) + d.moi + s.slice(d.end), chu); }

/** HTML bài học ⇒ chữ thuần tiếng Việt (bỏ khối ml-en) để đưa kèm cho AI. */
export function chuBai(html) {
  let s = String(html || '').replace(/<(style|script|svg)[\s\S]*?<\/\1>/gi, ' ');
  if (/class="ml-vi/.test(s)) for (let i; (i = s.search(/<div class="ml-en/)) >= 0;) {
    const re = /<div\b|<\/div>/gi; re.lastIndex = i; let sau = 0; let m; let ket = s.length;
    while ((m = re.exec(s))) { sau += m[0][1] === '/' ? -1 : 1; if (!sau) { ket = re.lastIndex; break; } }
    s = s.slice(0, i) + s.slice(ket);
  }
  return s.replace(/<(br|\/p|\/div|\/li|\/tr|\/h\d|\/pre)[^>]*>/gi, '\n').replace(/<\/t[dh]>/gi, ' | ').replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim();
}

/** Bài dài ⇒ giữ những khối liên quan tới các câu đang viết nhất (chấm theo từ hiếm trùng nhau), đúng thứ tự gốc, tối đa `tran` ký tự. */
export function locBai(chu, caus, tran = 45000) {
  if (chu.length <= tran) return chu;
  const khoi = []; let k = ''; for (const d of chu.split('\n')) { if (k.length + d.length > 900 && k) { khoi.push(k); k = ''; } k += d + '\n'; } if (k) khoi.push(k);
  const tu = (s) => new Set((s.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || [])); const T = khoi.map(tu); const df = new Map(); T.forEach((t) => t.forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const diem = khoi.map(() => 0);
  for (const c of caus) { const Q = tu([c.question, ...c.options, c.explanation || '', c.code || ''].join(' ')); const D = T.map((t) => { let s = 0; for (const w of Q) if (t.has(w)) s += Math.log(khoi.length / df.get(w)); return s; }); [...D.keys()].sort((a, b) => D[b] - D[a]).slice(0, 12).forEach((i, h) => { diem[i] += 100 - h * 6 + D[i] / 100; }); }
  const giu = new Set(); let n = 0; for (const i of [...diem.keys()].sort((a, b) => diem[b] - diem[a])) { if (n + khoi[i].length > tran || !diem[i]) continue; giu.add(i); n += khoi[i].length; }
  return khoi.map((x, i) => (giu.has(i) ? x : giu.has(i - 1) ? '[…]\n' : '')).join('');
}
