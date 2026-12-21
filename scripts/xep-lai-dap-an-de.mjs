#!/usr/bin/env node
/**
 * Xếp lại VỊ TRÍ đáp án đúng trong các đề TỰ SOẠN bị dồn vào một chữ cái (WEB-23, 22/12/2026).
 *
 *   node scripts/xep-lai-dap-an-de.mjs                 # chỉ in phân bố + việc sẽ làm
 *   node scripts/xep-lai-dap-an-de.mjs --ghi           # ghi vào content/exams/*.mjs
 *   node scripts/xep-lai-dap-an-de.mjs --ra <ra.json>  # xuất phép hoán vị + chỗ sửa chữ cái
 *
 * Tất định: vị trí đích sinh từ hạt giống + mã đề, đáp án nhiễu xếp theo mã băm của CHỮ, không theo thứ tự đang có
 * ⇒ chạy lần hai không đổi gì. Sửa thẳng trên mã nguồn (AST của TypeScript): chỉ đổi chỗ phần tử trong `options`,
 * số trong `correct`/`correctIndexes`, và chữ cái phương án trong lời giải ở đúng các câu khai trong CHU_CAI.
 *
 * GIỮ NGUYÊN: phương án số đang xếp tăng dần; "None of the other choices" luôn ở cuối (các phương án khác vẫn đổi
 * chỗ được vì câu đó không nhắc vị trí); câu trong BO_QUA. Lượt thi cũ: academy-seed-exam.mjs tự đổi chỉ số theo.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const GOC = path.resolve(import.meta.dirname, '../content/exams');
const GHI = process.argv.includes('--ghi');
const RA = process.argv.includes('--ra') ? process.argv[process.argv.indexOf('--ra') + 1] : null;
const HAT_GIONG = 'WEB-23';

const DE = [
  ['CEA201.mjs', 'FE-D10'], ['MAE101.mjs', 'MAE-D10'],
  ['JPD113-Reading.mjs', 'READ-D7'], ['JPD113-Reading.mjs', 'READ-D8'], ['JPD113-Reading.mjs', 'READ-D16'],
  ...['FE2:FE-2', 'FE3:FE-3', 'FE4:FE-4', 'FE5:FE-5', 'PT1:PT1', 'PT2:PT2', 'PT3:PT3'].map((x) => [`NEXTJS-${x.split(':')[0]}.mjs`, x.split(':')[1]]),
  ...['FE2:FE-2', 'FE3:FE-3', 'FE4:FE-4', 'PT1:PT1', 'PT2:PT2', 'PT3:PT3'].map((x) => [`NODEJS-${x.split(':')[0]}.mjs`, x.split(':')[1]]),
  ['WF-FE.mjs', 'FE'], ['WF-PT2.mjs', 'PT2'],
];

/** Câu không được đổi chỗ, kèm lý do. */
const BO_QUA = {
  'NODEJS-PT3.mjs#PT3#7': 'phương án mang sẵn nhãn A/B/C của ba bài test trong đề',
  'JPD113-Reading.mjs#READ-D16#2': 'mốc giờ đang tăng dần (sáng → chiều → tối)',
};
/** Lời giải kể các phương án sai theo đúng thứ tự ⇒ giữ thứ tự tương đối của chúng. */
const GIU_THU_TU = new Set([
  'CEA201.mjs#FE-D10#5', 'CEA201.mjs#FE-D10#8', 'CEA201.mjs#FE-D10#36', 'MAE101.mjs#MAE-D10#48',
  'WF-PT2.mjs#PT2#4', 'WF-PT2.mjs#PT2#17',
]);
/** Câu mà lời giải GỌI phương án bằng chữ cái: chỉ chữ cái nằm trong đoạn khớp mới được đổi. */
const L = '[A-E]';
const CHU_CAI = {
  'CEA201.mjs#FE-D10#8': [`\\(${L}, ${L}\\) (?:describe DRAM|là đặc điểm của DRAM)`, `(?:the cheaper one|loại rẻ hơn) \\(${L}\\)`],
  'CEA201.mjs#FE-D10#16': [`(?:Option|Phương án) ${L} `],
  'CEA201.mjs#FE-D10#36': [`(?:Option|Phương án) ${L} (?:describes a decoder|mô tả bộ giải mã), ${L} (?:a|là) flip-flop (?:and|và) ${L} (?:an adder|là bộ cộng)`],
  'CEA201.mjs#FE-D10#48': [`(?:Option|Phương án) ${L} `],
  'MAE101.mjs#MAE-D10#39': [`(?:Option|Phương án) ${L} `],
  'MAE101.mjs#MAE-D10#41': [`\\((?:option|phương án) ${L} `],
  'MAE101.mjs#MAE-D10#48': [`(?:[Oo]ption|[Pp]hương án) ${L} `],
  'NODEJS-PT2.mjs#PT2#29': [`(?:option|phương án) ${L} `],
  'WF-PT2.mjs#PT2#4': [`(?:Option|Đáp án) ${L} (?:has|có)`, `, ${L} (?:has a trailing|có dấu phẩy)`, `(?:and|còn) ${L} (?:uses|dùng)`],
  'WF-PT2.mjs#PT2#5': [`(?:Option|Đáp án) ${L} `],
  'WF-PT2.mjs#PT2#17': [`(?:Option|Đáp án) ${L} `, `, ${L} (?:invents|bịa)`, `(?:and|còn) ${L} (?:annotates|gắn|chú|ghi|khai)`],
};

const bam = (s) => createHash('sha256').update(s).digest('hex');
/** Số ngẫu nhiên tất định trong [0, n). */
const mayNgauNhien = (hat) => { let i = 0; return (n) => parseInt(bam(`${hat}:${i++}`).slice(0, 12), 16) % n; };
const tron = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const chuTran = (s) => String(s).split('|||')[0].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const laKhongCai = (s) => /^(none of the other|all of the|none of the above)/i.test(chuTran(s));

/** Phương án là số/khoảng có thứ tự và đang tăng (hoặc giảm) đều. */
export function dangXepTheoSo(vb) {
  const so = vb.map((s) => { const m = chuTran(s).match(/^[~≈$]*\s*(-?\d[\d,]*(?:\.\d+)?)(.*)$/); return m ? parseFloat(m[1].replace(/,/g, '')) : NaN; });
  if (so.length < 3 || so.some(Number.isNaN)) return false;
  return so.every((x, i) => !i || x > so[i - 1]) || so.every((x, i) => !i || x < so[i - 1]);
}

/** Trả mảng `moi`: moi[vị trí mới] = vị trí cũ. */
function xepCau(khoa, vb, dung, dich, soCuoi) {
  const n = vb.length;
  const giu = GIU_THU_TU.has(khoa);
  for (let lan = 0; ; lan++) {
    const o = Array(n).fill(-1);
    for (let i = n - soCuoi; i < n; i++) o[i] = i;
    [...dung].sort((a, b) => a - b).forEach((d, i) => { o[dich[i]] = d; });
    const nhieu = [...vb.keys()].filter((i) => !dung.includes(i) && i < n - soCuoi);
    if (!giu) nhieu.sort((a, b) => (bam(`${khoa}:${lan}:${vb[a]}`) < bam(`${khoa}:${lan}:${vb[b]}`) ? -1 : 1));
    for (let i = 0; i < n; i++) if (o[i] < 0) o[i] = nhieu.shift();
    if (giu || lan > 50 || !dangXepTheoSo(o.map((i) => vb[i]).slice(0, n - soCuoi))) return o;
  }
}

function keHoach(tep, ma, cauHoi) {
  const rnd = mayNgauNhien(`${HAT_GIONG}:${tep}:${ma}`);
  const cau = cauHoi.map((q, i) => {
    if ((q.kind ?? 'MCQ') !== 'MCQ') return null;
    const khoa = `${tep}#${ma}#${i + 1}`;
    const vb = q.options.map((o) => o.text);
    if (new Set(vb).size !== vb.length) throw new Error(`${khoa}: hai phương án trùng chữ`);
    const soCuoi = laKhongCai(vb.at(-1)) ? 1 : 0;
    if (vb.slice(0, soCuoi ? -1 : undefined).some(laKhongCai)) throw new Error(`${khoa}: "none/all" không ở cuối`);
    let boQua = BO_QUA[khoa] ?? null;
    if (!boQua && (q.imageUrl || /<img/i.test(q.prompt + JSON.stringify(q.options)))) boQua = 'câu có ảnh';
    if (!boQua && dangXepTheoSo(soCuoi ? vb.slice(0, -1) : vb)) boQua = 'phương án số đang tăng dần';
    if (!boQua && q.correctIndexes.some((d) => d >= vb.length - soCuoi)) boQua = 'đáp án đúng là "none/all"';
    return { i, khoa, vb, soCuoi, dung: q.correctIndexes, boQua };
  });
  const don = cau.filter((c) => c && c.dung.length === 1);
  const tuDo = don.filter((c) => !c.boQua);
  const dem = [0, 0, 0, 0];
  for (const c of don) if (c.boQua) dem[c.dung[0]]++;
  // Chia đều: mỗi lượt cho chữ đang ít nhất, hoà thì bốc thăm.
  const tui = tuDo.map(() => { const it = Math.min(...dem); const u = tron([0, 1, 2, 3].filter((x) => dem[x] === it), rnd)[0]; dem[u]++; return u; });
  const chuoiDai = (gan) => { let max = 0, chay = 0, truoc = -1; for (const c of cau) { const v = c && c.dung.length === 1 ? (c.boQua ? c.dung[0] : gan.get(c.i)) : -1; chay = v >= 0 && v === truoc ? chay + 1 : 1; truoc = v; if (v >= 0) max = Math.max(max, chay); } return max; };
  let gan;
  for (let lan = 0; lan < 5000; lan++) { const t = tron(tui, rnd); gan = new Map(tuDo.map((c, k) => [c.i, t[k]])); if (chuoiDai(gan) <= (lan < 2500 ? 2 : 3)) break; }
  // Câu nhiều đáp án: đi vòng qua mọi tổ hợp vị trí để không dồn vào "A và B".
  let vong = {};
  return cau.map((c) => {
    if (!c) return null;
    if (c.boQua) return { ...c, moi: c.vb.map((_, i) => i) };
    if (c.dung.length === 1) return { ...c, moi: xepCau(c.khoa, c.vb, c.dung, [gan.get(c.i)], c.soCuoi) };
    const n = c.vb.length - c.soCuoi; const k = c.dung.length; const kv = `${n}:${k}`;
    if (!vong[kv]?.length) { const th = []; const di = (tu, a) => { if (a.length === k) return th.push(a); for (let x = tu; x < n; x++) di(x + 1, [...a, x]); }; di(0, []); vong[kv] = tron(th, rnd); }
    return { ...c, moi: xepCau(c.khoa, c.vb, c.dung, vong[kv].pop(), c.soCuoi) };
  });
}

const tenThuoc = (p) => (ts.isPropertyAssignment(p) ? (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) ? p.name.text : null) : null);
const lay = (o, ten) => o.properties.find((p) => tenThuoc(p) === ten)?.initializer;

/** Danh sách object literal của từng câu trong đề `ma`, đúng thứ tự. */
function nutCau(sf, ma) {
  let thay = null;
  const di = (n) => {
    if (ts.isObjectLiteralExpression(n)) { const c = lay(n, 'code'); const q = lay(n, 'questions'); if (c && ts.isStringLiteralLike(c) && c.text === ma && q) { thay = q; return; } }
    ts.forEachChild(n, di);
  };
  di(sf);
  if (!thay || !ts.isArrayLiteralExpression(thay)) throw new Error(`${ma}: không thấy mảng questions viết thẳng trong tệp`);
  return thay.elements.map((e) => { const o = ts.isCallExpression(e) ? e.arguments[0] : e; if (!o || !ts.isObjectLiteralExpression(o)) throw new Error(`${ma}: câu không phải object literal`); return o; });
}

const xuat = {}; const chuDaSua = [];
for (const tep of [...new Set(DE.map((d) => d[0]))]) {
  const duong = path.join(GOC, tep);
  const nguon = readFileSync(duong, 'utf8');
  const spec = (await import(pathToFileURL(duong).href)).default;
  const sf = ts.createSourceFile(tep, nguon, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const sua = [];
  for (const [, ma] of DE.filter((d) => d[0] === tep)) {
    const de = spec.exams.find((e) => e.code === ma);
    if (de.source !== 'SAMPLE') throw new Error(`${tep} ${ma}: không phải đề tự soạn`);
    const nut = nutCau(sf, ma);
    if (nut.length !== de.questions.length) throw new Error(`${tep} ${ma}: ${nut.length} nút ≠ ${de.questions.length} câu`);
    const kh = keHoach(tep, ma, de.questions);
    const dem = (f) => { const c = [0, 0, 0, 0, 0]; for (const k of kh) if (k && k.dung.length === 1) c[f(k)]++; return c.slice(0, 4).join('/'); };
    const boQua = kh.filter((k) => k?.boQua);
    console.log(`${tep.replace('.mjs', '')} ${ma}: ${dem((k) => k.dung[0])} → ${dem((k) => k.moi.indexOf(k.dung[0]))}` + (boQua.length ? ` · giữ nguyên: ${boQua.map((k) => `${k.i + 1} (${k.boQua})`).join(', ')}` : ''));
    kh.forEach((k, i) => {
      if (!k || k.moi.every((x, y) => x === y)) return;
      const o = nut[i];
      const opt = lay(o, 'options'); const khoaDung = lay(o, 'correct') ?? lay(o, 'correctIndexes');
      if (!opt || !ts.isArrayLiteralExpression(opt) || opt.elements.length !== k.vb.length || !khoaDung) throw new Error(`${k.khoa}: hình dạng lạ`);
      k.moi.forEach((cu, moi) => { if (cu !== moi) sua.push([opt.elements[moi].getStart(sf), opt.elements[moi].getEnd(), opt.elements[cu].getText(sf)]); });
      const dungMoi = k.dung.map((d) => k.moi.indexOf(d)).sort((a, b) => a - b);
      const so = ts.isArrayLiteralExpression(khoaDung) ? [...khoaDung.elements] : [khoaDung];
      if (so.length !== dungMoi.length || so.some((x) => !ts.isNumericLiteral(x))) throw new Error(`${k.khoa}: correct lạ`);
      so.forEach((x, j) => sua.push([x.getStart(sf), x.getEnd(), String(dungMoi[j])]));
      const doi = {};
      if (CHU_CAI[k.khoa]) {
        const e = lay(o, 'explanation'); const goc = e.getText(sf); let moi = goc;
        for (const mau of CHU_CAI[k.khoa]) {
          // Ghi dấu \u0001 trước chữ đã đổi để mẫu sau không đổi lại lần nữa.
          moi = moi.replace(new RegExp(mau, 'g'), (doan) => doan.replace(/(?<![\p{L}\p{N}])[A-E](?![\p{L}\p{N}])/gu, (c) => '\u0001' + 'ABCDE'[k.moi.indexOf('ABCDE'.indexOf(c))]));
        }
        const soCho = moi.split('\u0001').length - 1; moi = moi.replaceAll('\u0001', '');
        if (!soCho) throw new Error(`${k.khoa}: không khớp chữ cái nào trong lời giải`);
        doi.tu = goc; doi.den = moi; chuDaSua.push(`${k.khoa}: ${soCho} chữ`);
        sua.push([e.getStart(sf), e.getEnd(), moi]);
      }
      (xuat[`${tep}#${ma}`] ??= {})[i + 1] = { moi: k.moi, dung: dungMoi, ...doi };
    });
  }
  sua.sort((a, b) => b[0] - a[0]);
  let ra = nguon; for (const [a, b, s] of sua) ra = ra.slice(0, a) + s + ra.slice(b);
  if (GHI && ra !== nguon) writeFileSync(duong, ra);
}
console.log('Chữ cái trong lời giải:', chuDaSua.join(' · ') || 'không đổi');
console.log(GHI ? 'ĐÃ GHI' : 'CHẠY THỬ — thêm --ghi để ghi');
if (RA) writeFileSync(RA, JSON.stringify(xuat));
