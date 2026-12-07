/**
 * ĐỀ XUẤT `kieu` cho đề DSA (07/12/2026) — đọc các tệp JSON đã xuất, chạy lời giải JS trên MỌI kiểm (cả hiệu năng) với
 * hàm được bọc để ghi lại KIỂU giá trị vào/ra, rồi suy ra khai báo theo từ vựng của DA-NGON-NGU.md.
 *   node content/codelab/dsa-interview-practice/nguon/_de-xuat-kieu.mjs [--chi <module>] [--json]
 * Chỉ là GỢI Ý: int/long suy từ giá trị đã thấy (đề nói "có thể vượt 2³¹" thì phải tự đổi sang long), mảng rỗng không
 * lộ kiểu phần tử. Đề nhận/trả object, hàm không trả gì (void), cây/danh sách có giá trị không phải số nguyên ⇒ "không
 * biểu diễn được".
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { TU_VUNG_KIEU } from '../../../../frontend/src/components/code-lab/cham/daNgon.mjs';

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const chi = process.argv.includes('--chi') ? process.argv[process.argv.indexOf('--chi') + 1] : null;

// mô tả kiểu (chạy TRONG vm): trả object nhỏ, không chép giá trị
const MO_TA = String.raw`
function __moTa(v, sau) {
  sau = sau || 0;
  if (v === null) return { t: 'null' };
  if (v === undefined) return { t: 'undefined' };
  if (typeof v === 'number') return { t: Math.floor(v) === v && isFinite(v) ? (Math.abs(v) > 2147483647 ? 'long' : 'int') : 'double' };
  if (typeof v === 'string') return { t: 'string' };
  if (typeof v === 'boolean') return { t: 'bool' };
  if (Array.isArray(v)) {
    var e = null, n = Math.min(v.length, 2000);
    for (var i = 0; i < n; i++) e = __gop(e, __moTa(v[i], sau + 1));
    return { t: 'arr', e: e };
  }
  if (typeof v === 'object') {
    var k = Object.keys(v).sort().join(',');
    if (k === 'next,val') { var ok = true, x = v, d = 0; while (x && d < 2000000) { if (typeof x.val !== 'number' || Math.floor(x.val) !== x.val) ok = false; x = x.next; d++; } return { t: ok && d < 2000000 ? 'ListNode' : 'ListNode-xau' }; }
    if (k === 'left,right,val') return { t: 'TreeNode' };
    return { t: 'object:' + k.slice(0, 40) };
  }
  return { t: typeof v };
}
function __gop(a, b) {
  if (!a) return b; if (!b) return a;
  if (a.t === 'null' || a.t === 'undefined') return Object.assign({}, b, { nul: true, und: a.t === 'undefined' || b.und });
  if (b.t === 'null' || b.t === 'undefined') return Object.assign({}, a, { nul: true, und: b.t === 'undefined' || a.und });
  var nul = a.nul || b.nul;
  if (a.t === 'arr' && b.t === 'arr') return { t: 'arr', e: __gop(a.e, b.e), nul: nul };
  var so = ['int', 'long', 'double'];
  if (so.indexOf(a.t) >= 0 && so.indexOf(b.t) >= 0) return { t: so[Math.max(so.indexOf(a.t), so.indexOf(b.t))], nul: nul };
  if (a.t === b.t) return { t: a.t, nul: nul };
  return { t: 'tron:' + String(a.t).slice(0, 30) + '|' + String(b.t).slice(0, 30), nul: nul };
}
`;

function tenKieu(m) {
  if (!m) return { k: null, ly: 'không thấy giá trị' };
  if (m.und && !m.nul) return { k: null, ly: 'undefined (void?)' };
  if (m.t === 'undefined') return { k: null, ly: 'hàm không trả gì (void)' };
  const q = m.nul ? '?' : '';
  if (m.t === 'ListNode' || m.t === 'TreeNode') return { k: m.t };
  if (['int', 'long', 'double', 'string', 'bool'].includes(m.t)) return { k: m.t + q };
  if (m.t === 'arr') {
    if (m.e && m.e.nul) return { k: null, ly: 'mảng có phần tử null' };
    let e = m.e; let sau = 1;
    while (e && e.t === 'arr') { if (e.e && e.e.nul) return { k: null, ly: 'mảng lồng có null' }; e = e.e; sau++; }
    const goc = e ? e.t : 'int';
    const k = goc + '[]'.repeat(sau);
    if (!TU_VUNG_KIEU.includes(k)) return { k: null, ly: `kiểu ${k} ngoài từ vựng` };
    return { k: k + q, ngo: !e };
  }
  return { k: null, ly: `không biểu diễn được: ${m.t}` };
}

const tep = fs.readdirSync(DIR).filter((f) => /^dsa-interview-practice__.*\.json$/.test(f)).sort();
const ra = [];
for (const f of tep) {
  const mod = f.replace(/^dsa-interview-practice__|\.json$/g, '');
  if (chi && mod !== chi) continue;
  const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
  for (const ex of j.exercises || j.de || []) {
    const tj = ex.testsJson || ex.tests;
    const giai = (ex.solutionCodeJson || [])[0]?.code ?? ex.loiGiai?.['solution.js'];
    const dau = (ex.starterCodeJson || [])[0]?.code ?? ex.khoiDau?.['solution.js'];
    const ham = (/function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(dau || '') || [])[1];
    const title = typeof ex.title === 'object' ? ex.title.en : ex.title || ex.tieuDe;
    if (!tj || !ham) { ra.push({ mod, title, ham, de: null, ly: 'không có hàm/bộ kiểm' }); continue; }
    const ctx = vm.createContext({ console: { log() {}, info() {}, warn() {}, error() {} } });
    vm.runInContext(MO_TA + giai + `\nvar __vao = [], __ra = null, __goc = ${ham}, __soGoi = 0, __goiMax = 0;
var __sau = 0;
${ham} = function () { if (__sau) return __goc.apply(this, arguments); __soGoi++; var a = arguments; for (var i = 0; i < a.length; i++) __vao[i] = __gop(__vao[i], __moTa(a[i])); __sau++; try { var r = __goc.apply(this, a); } finally { __sau--; } __ra = __gop(__ra, __moTa(r)); return r; };`, ctx);
    let loiGoi = null; let nhieuLan = 0;
    for (const k of tj.kiem || []) {
      if (typeof k.goi !== 'string') { loiGoi = `kiểm không có goi (${k.kiem || '?'})`; continue; }
      vm.runInContext('__soGoi = 0', ctx);
      try { vm.runInContext(k.goi, ctx, { timeout: 8000 }); } catch (e) { loiGoi = String(e.message || e); }
      const n = vm.runInContext('__soGoi', ctx);
      if (n !== 1) nhieuLan = Math.max(nhieuLan, n || -1);
    }
    const vao = vm.runInContext('JSON.stringify(__vao)', ctx);
    const raM = vm.runInContext('JSON.stringify(__ra)', ctx);
    const ten = (/function\s+[\w$]+\s*\(([^)]*)\)/.exec(dau) || [])[1]?.split(',').map((x) => x.trim()).filter(Boolean) || [];
    const ks = JSON.parse(vao).map(tenKieu);
    const kr = tenKieu(JSON.parse(raM));
    const loiKieu = [...ks.map((x, i) => (x.k ? null : `${ten[i] || i}: ${x.ly}`)), kr.k ? null : `ra: ${kr.ly}`].filter(Boolean);
    if (nhieuLan < 0) loiKieu.push('có kiểm không gọi hàm');
    if (loiGoi) loiKieu.push(`lỗi khi chạy kiểm: ${loiGoi.slice(0, 80)}`);
    const de = loiKieu.length ? null : `(${ks.map((x, i) => `${x.k} ${ten[i]}`).join(', ')}) -> ${kr.k}`;
    const ngo = [...ks, kr].some((x) => x.ngo);
    ra.push({ mod, title, ham, de, ngo, ly: loiKieu.join('; ') || null });
  }
}
if (process.argv.includes('--json')) console.log(JSON.stringify(ra, null, 1));
else for (const r of ra) console.log(`${r.de ? '✓' : '✗'} ${r.mod} · ${r.ham} — ${r.de || r.ly}${r.ngo ? '  (mảng rỗng: kiểu phần tử đoán là int)' : ''}`);
console.error(`${ra.filter((r) => r.de).length}/${ra.length} đề đề xuất được kieu`);
