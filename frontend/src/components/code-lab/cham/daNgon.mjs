/**
 * Code Lab — ĐỀ ĐA NGÔN NGỮ (JS · Java · Python) — LÕI DÙNG CHUNG (07/12/2026).
 * Spec cho người soạn đề: docs/codelab-authoring/DA-NGON-NGU.md.
 *
 * MỘT tệp JS thuần (không phụ thuộc gì) vì bốn nơi cùng dùng nó:
 *   - bộ dựng đề (content/codelab/<track>/nguon/_dsa.mjs, chạy bằng node) — sinh code khởi đầu + bộ kiểm dạng dữ liệu;
 *   - máy chấm Python trong trình duyệt (chamPython.ts) — sinh harness Python, so kết quả;
 *   - dịch vụ chấm Java ở máy nhà (may-cham/, chạy bằng node, KHÔNG nằm trong repo frontend lúc chạy — cài bằng
 *     may-cham/cai-dat.sh, chép tệp này sang) — sinh harness Java, so kết quả;
 *   - test (daNgon.test.ts).
 * Kiểu TS: daNgon.d.mts. Sửa API thì sửa cả hai.
 *
 * ─── Ý tưởng ───
 * Đề JS cũ có `kiem[].goi` = biểu thức JS gọi hàm người học, `mongDoi` = kết quả lời giải JS. Đề khai thêm `kieu`
 * (vd "(int[] prices, int target) -> long") ⇒ bộ dựng CHẠY từng `goi` với một hàm "bắt" thay cho hàm người học để lấy
 * THAM SỐ THẬT dưới dạng dữ liệu (ListNode/TreeNode ⇒ mảng), rồi chạy lời giải JS trên đúng tham số đó để có kết quả
 * dạng dữ liệu ⇒ `kiem[].du = { args, mong }`. Kiểm hiệu năng (đầu vào sinh bằng mã, hàng trăm nghìn phần tử) KHÔNG
 * chép dữ liệu (vài MB/kiểm): `du = { sinh: 1 }` ⇒ lúc chấm, máy chấm chạy lại `goi` (mã của đề — tin được) với hàm
 * "bắt" để sinh tham số, đưa cho code Java/Python, rồi chạy `goi` LẦN NỮA với hàm trả về kết quả của người học để
 * ra bản tóm tắt, so với `mongDoi` bằng luật của máy chấm JS. Kết quả mong đợi KHÔNG BAO GIỜ vào hộp cát.
 */

// ─── từ vựng kiểu ────────────────────────────────────────────────────────────────────────────────
// Giữ nguyên tên (hai phiên soạn đề DSA khác dùng đúng các tên này). Hậu tố `?` = có thể null.
export const TU_VUNG_KIEU = ['int', 'long', 'double', 'bool', 'string', 'int[]', 'long[]', 'string[]', 'int[][]', 'string[][]', 'bool[]', 'ListNode', 'TreeNode'];

const TU_KHOA_JAVA = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record yield true false null'.split(' '));
const TU_KHOA_PY = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));

/** "int[]?" ⇒ { goc: 'int[]', nul: true }. Ném lỗi nếu ngoài từ vựng. */
export function tachKieu(k) {
  const s = String(k).trim();
  const nul = s.endsWith('?');
  const goc = nul ? s.slice(0, -1) : s;
  if (!TU_VUNG_KIEU.includes(goc)) throw new Error(`kiểu "${s}" ngoài từ vựng (${TU_VUNG_KIEU.join(' ')})`);
  return { goc, nul };
}

/** Tên tham số trong mã khởi đầu JS: `function f(a, b)` ⇒ ['a', 'b']. */
export function tenThamSoJs(maJs, ham) {
  const m = new RegExp(`function\\s+${ham}\\s*\\(([^)]*)\\)`).exec(String(maJs || ''));
  if (!m) return null;
  return m[1].split(',').map((x) => x.replace(/=.*$/, '').trim()).filter(Boolean);
}

/**
 * Đọc khai báo kiểu của đề. Dạng: "(int[] prices, int target) -> long" — tên tham số tuỳ chọn
 * ("(int[], int) -> long" lấy tên từ `tenMacDinh`, thường là tên trong code khởi đầu JS).
 * ⇒ { ham, vao: [{ kieu, ten }], ra, chuoi }
 */
export function docKieu(kieu, ham, tenMacDinh = []) {
  if (!ham || !/^[A-Za-z_$][\w$]*$/.test(ham)) throw new Error(`tên hàm "${ham}" không hợp lệ`);
  const m = /^\s*\(([^)]*)\)\s*->\s*(\S+)\s*$/.exec(String(kieu || ''));
  if (!m) throw new Error(`kieu "${kieu}" sai dạng — cần "(int[] a, int b) -> long"`);
  const phan = m[1].trim() ? m[1].split(',').map((x) => x.trim()) : [];
  const vao = phan.map((p, j) => {
    const [k, ten0] = p.split(/\s+/);
    tachKieu(k);
    const ten = ten0 || tenMacDinh[j] || `p${j}`;
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(ten) || TU_KHOA_JAVA.has(ten) || TU_KHOA_PY.has(ten)) throw new Error(`tên tham số "${ten}" không dùng được trong Java/Python`);
    return { kieu: k, ten };
  });
  if (tenMacDinh.length && tenMacDinh.length !== vao.length) throw new Error(`kieu khai ${vao.length} tham số, hàm JS có ${tenMacDinh.length}`);
  tachKieu(m[2]);
  return { ham, vao, ra: m[2], chuoi: `(${vao.map((v) => `${v.kieu} ${v.ten}`).join(', ')}) -> ${m[2]}` };
}

// ─── chuyển đổi JS ⇄ dữ liệu ─────────────────────────────────────────────────────────────────────
// Viết dưới dạng CHUỖI MÃ (không phải hàm rồi toString()): bộ biên dịch (tsx/esbuild, SWC…) có thể chèn trợ giúp như
// `__name(...)` vào thân hàm — chép sang realm khác (vm, Worker) là ReferenceError (đã gặp 07/12/2026 với tsx).
// __ctJs2Dl(k, v): giá trị JS (đúng kiểu `k`) ⇒ dữ liệu JSON. ListNode ⇒ mảng giá trị; TreeNode ⇒ mảng theo tầng (null =
//   trống, bỏ null cuối). Sai kiểu ⇒ ném lỗi "kiểu …: …".
// __ctDl2Js(k, v): dữ liệu JSON ⇒ giá trị JS (ListNode ⇒ { val, next }, TreeNode ⇒ { val, left, right } — như __ds/__cay).

/** Mã JS định nghĩa `__ctJs2Dl` / `__ctDl2Js` (dùng trong realm khác: vm, Worker, new Function). */
export const MA_CHUYEN_JS = String.raw`
function __ctJs2Dl(k, v) {
  var nul = k.charAt(k.length - 1) === '?';
  var t = nul ? k.slice(0, -1) : k;
  function loi(m) { throw new Error('kiểu ' + k + ': ' + m); }
  function mo(x) { try { var s = JSON.stringify(x); return s && s.length > 60 ? s.slice(0, 57) + '...' : String(s); } catch (e) { return String(x); } }
  function so(x, kieu) {
    if (typeof x !== 'number' || !isFinite(x)) loi('cần số, nhận ' + mo(x));
    if (kieu === 'double') return x === 0 ? 0 : x;
    if (Math.floor(x) !== x) loi('cần số nguyên, nhận ' + x);
    if (kieu === 'int' && (x > 2147483647 || x < -2147483648)) loi('vượt int 32 bit: ' + x + ' (dùng long)');
    if (kieu === 'long' && Math.abs(x) > 9007199254740991) loi('vượt 2^53: ' + x);
    return x === 0 ? 0 : x;
  }
  function don(x, t1) {
    if (t1 === 'string') { if (typeof x !== 'string') loi('cần chuỗi, nhận ' + mo(x)); return x; }
    if (t1 === 'bool') { if (typeof x !== 'boolean') loi('cần true/false, nhận ' + mo(x)); return x; }
    return so(x, t1);
  }
  if (t === 'ListNode') {
    if (v == null) return [];
    var out = [], n = v, dem = 0;
    while (n != null) {
      if (++dem > 1000000) loi('danh sách quá dài hoặc có vòng');
      if (typeof n !== 'object') loi('nút không phải object');
      out.push(so(n.val, 'int'));
      n = n.next;
    }
    return out;
  }
  if (t === 'TreeNode') {
    if (v == null) return [];
    var ra = [], q = [v], h = 0;
    while (h < q.length) {
      var x = q[h++];
      if (x == null) { ra.push(null); continue; }
      if (q.length > 3000000) loi('cây quá lớn hoặc có vòng');
      if (typeof x !== 'object') loi('nút không phải object');
      ra.push(so(x.val, 'int'));
      q.push(x.left == null ? null : x.left, x.right == null ? null : x.right);
    }
    while (ra.length && ra[ra.length - 1] === null) ra.pop();
    return ra;
  }
  if (v === null || v === undefined) { if (nul) return null; loi('không được null/undefined'); }
  var m = /^(int|long|double|bool|string)((?:\[\])*)$/.exec(t);
  if (!m) loi('kiểu lạ');
  function mang(x, d) {
    if (d === 0) return don(x, m[1]);
    if (!Array.isArray(x)) loi('cần mảng, nhận ' + mo(x));
    var o = [];
    for (var i = 0; i < x.length; i++) o.push(mang(x[i], d - 1));
    return o;
  }
  return mang(v, m[2].length / 2);
}

function __ctDl2Js(k, v) {
  var t = k.charAt(k.length - 1) === '?' ? k.slice(0, -1) : k;
  if (t === 'ListNode') {
    var head = null;
    for (var i = (v || []).length - 1; i >= 0; i--) head = { val: v[i], next: head };
    return head;
  }
  if (t === 'TreeNode') {
    var a = v || [];
    if (!a.length || a[0] == null) return null;
    var root = { val: a[0], left: null, right: null }, q = [root], h = 0, j = 1;
    while (j < a.length) {
      var n = q[h++];
      if (a[j] != null) { n.left = { val: a[j], left: null, right: null }; q.push(n.left); }
      j++;
      if (j < a.length && a[j] != null) { n.right = { val: a[j], left: null, right: null }; q.push(n.right); }
      j++;
    }
    return root;
  }
  return v;
}
`;

let chuyen = null;
/** Biên dịch MA_CHUYEN_JS trong realm hiện tại — LƯỜI (trang app desktop cấm eval; chỉ gọi khi thật sự cần). */
function layChuyen() {
  if (!chuyen) chuyen = new Function(`${MA_CHUYEN_JS}\nreturn { js2dl: __ctJs2Dl, dl2js: __ctDl2Js };`)();
  return chuyen;
}
/** Giá trị JS ⇒ dữ liệu JSON theo kiểu `k` (xem MA_CHUYEN_JS). */
export function ctJs2Dl(k, v) { return layChuyen().js2dl(k, v); }
/** Dữ liệu JSON ⇒ giá trị JS theo kiểu `k`. */
export function ctDl2Js(k, v) { return layChuyen().dl2js(k, v); }

/** Giá trị "giả" đúng kiểu ra (dạng dữ liệu) — hàm bắt trả về nó để `goi` chạy tiếp tới lời gọi sau. */
export function macDinhDuLieu(k) {
  const { goc, nul } = tachKieu(k);
  if (nul) return null;
  if (goc === 'int' || goc === 'long' || goc === 'double') return 0;
  if (goc === 'bool') return false;
  if (goc === 'string') return '';
  return [];
}

/** Trần tổng dữ liệu tham số bắt được của MỘT kiểm (độ dài chuỗi JSON). */
export const TRAN_THAM_SO_KY_TU = 24000000;

/**
 * Mã JS (chương trình) mà khi chạy trong realm sạch trả về CHUỖI JSON `[[args lời gọi 1], [args lời gọi 2], …]` — mọi
 * lời gọi `ham` trong `goi`, theo thứ tự. Hàm "bắt" ghi tham số (dạng dữ liệu) rồi trả về giá trị giả đúng kiểu ra để
 * `goi` chạy tiếp; phần tóm tắt cuối `goi` có thể ném lỗi vì giá trị giả — bỏ qua khi đã bắt được ≥ 1 lời gọi.
 * Bộ dựng đề thử VÒNG TRÒN (maTomTat với kết quả thật ⇒ phải ra lại mongDoi) nên `goi` mà đầu vào lời gọi sau phụ thuộc
 * kết quả lời gọi trước bị loại ngay lúc dựng. Chạy bằng `new Function('return eval(arguments[0])')(ma)` hoặc
 * `vm.runInContext(ma)` — giá trị là biểu thức cuối.
 */
export function maBatThamSo(goi, spec) {
  return `${MA_CHUYEN_JS}
var __ctBat = [], __ctDai = 0;
var __ctKieuVao = ${JSON.stringify(spec.vao.map((v) => v.kieu))};
var ${spec.ham} = function () {
  var a = Array.prototype.slice.call(arguments);
  if (a.length !== __ctKieuVao.length) throw new Error('KIEU: đề gọi ${spec.ham} với ' + a.length + ' tham số, kieu khai ' + __ctKieuVao.length);
  var d;
  try { d = a.map(function (x, j) { return __ctJs2Dl(__ctKieuVao[j], x); }); } catch (e) { throw new Error('KIEU: ' + e.message); }
  __ctDai += JSON.stringify(d).length;
  if (__ctDai > ${TRAN_THAM_SO_KY_TU}) throw new Error('KIEU: tham số của kiểm quá lớn (> ${TRAN_THAM_SO_KY_TU / 1e6} triệu ký tự JSON)');
  __ctBat.push(d);
  return __ctDl2Js(${JSON.stringify(spec.ra)}, ${JSON.stringify(macDinhDuLieu(spec.ra))});
};
try { (${goi}); } catch (e) { if (!__ctBat.length || /^KIEU: /.test(String(e && e.message))) throw e; }
if (!__ctBat.length) throw new Error('kiểm không gọi ${spec.ham}');
JSON.stringify(__ctBat);`;
}

/**
 * Mã JS trả về CHUỖI JSON của `goi` khi lời gọi `ham` thứ n trả về phần tử n của `ketQuaJson` (CHUỖI JSON mảng kết quả
 * dạng dữ liệu, đổi sang JS theo kiểu ra). `goi` tự sinh lại đầu vào (cùng hạt giống ⇒ cùng đầu vào như lúc bắt) rồi rút
 * gọn kết quả thành bản tóm tắt / giá trị để so với `mongDoi`. Kết quả `undefined` ⇒ {"$js":"undefined"} như harness JS.
 */
export function maTomTat(goi, spec, ketQuaJson) {
  return `${MA_CHUYEN_JS}
var __ctN = 0, __ctKq = JSON.parse(${JSON.stringify(ketQuaJson)});
var ${spec.ham} = function () {
  if (__ctN >= __ctKq.length) throw new Error('đề gọi ${spec.ham} nhiều lần hơn lúc bắt tham số');
  return __ctDl2Js(${JSON.stringify(spec.ra)}, __ctKq[__ctN++]);
};
var __ctV = (${goi});
if (__ctN !== __ctKq.length) throw new Error('đề gọi ${spec.ham} ' + __ctN + ' lần, lúc bắt ' + __ctKq.length + ' lần');
__ctV === undefined ? '{"$js":"undefined"}' : JSON.stringify(__ctV);`;
}

/** Chạy một đoạn mã maBatThamSo/maTomTat ngay trong realm hiện tại (trình duyệt: cần CSP 'unsafe-eval'). */
export function chayMaJs(ma) {
  // eval gián tiếp ⇒ phạm vi toàn cục, biến `var` của mã không rò ra ngoài nhờ bọc trong hàm
  return (0, eval)(`(function () { return eval(${JSON.stringify(ma)}); })()`);
}

// ─── so sánh (cùng luật máy chấm JS: mảng theo thứ tự, object không kể thứ tự khoá, số chính xác trừ khi có sai số) ──

/** So sâu như `bangSau` của máy chấm JS. `saiSo` (tuyệt đối) áp cho mọi số nếu có. */
export function bangSau(a, b, saiSo) {
  if (typeof a === 'number' && typeof b === 'number') return saiSo ? Math.abs(a - b) <= saiSo : a === b;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return a === b;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => bangSau(x, b[i], saiSo));
  const ka = Object.keys(a); const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && bangSau(a[k], b[k], saiSo));
}

/** Sai số mặc định cho kiểu `double` khi đề không khai `saiSo`: |a − b| ≤ 1e-6 · max(1, |b|). */
export const SAI_SO_DOUBLE = 1e-6;

/** So kết quả dạng dữ liệu của Java/Python với `mong` theo kiểu ra. */
export function soKetQua(kieuRa, nhan, mong, saiSo) {
  const { goc } = tachKieu(kieuRa);
  if (goc.startsWith('double')) {
    const tol = typeof saiSo === 'number' && saiSo > 0 ? saiSo : null;
    const gan = (a, b) => {
      if (typeof a === 'number' && typeof b === 'number') return tol != null ? Math.abs(a - b) <= tol : Math.abs(a - b) <= SAI_SO_DOUBLE * Math.max(1, Math.abs(b));
      if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => gan(x, b[i]));
      return a === b;
    };
    return gan(nhan, mong);
  }
  return bangSau(nhan, mong, typeof saiSo === 'number' && saiSo > 0 ? saiSo : undefined);
}

/** Chuỗi ngắn để hiện "nhận/mong đợi". */
export function ngan(v, toiDa = 200) {
  let s;
  try { s = JSON.stringify(v); } catch { s = String(v); }
  if (s === undefined) s = 'undefined';
  return s.length > toiDa ? `${s.slice(0, toiDa - 3)}...` : s;
}

// ─── Java ──────────────────────────────────────────────────────────────────────────────────────

const JAVA = { int: 'int', long: 'long', double: 'double', bool: 'boolean', string: 'String', 'int[]': 'int[]', 'long[]': 'long[]', 'string[]': 'String[]', 'int[][]': 'int[][]', 'string[][]': 'String[][]', 'bool[]': 'boolean[]', ListNode: 'ListNode', TreeNode: 'TreeNode' };
const JAVA_HOP = { int: 'Integer', long: 'Long', double: 'Double', bool: 'Boolean' };
/** Bộ đổi JSON ⇒ Java trong harness (lớp __CtC). */
const JAVA_DOC = { int: 'i', long: 'l', double: 'd', bool: 'b', string: 's', 'int[]': 'ia', 'long[]': 'la', 'string[]': 'sa', 'int[][]': 'ia2', 'string[][]': 'sa2', 'bool[]': 'ba', ListNode: 'ds', TreeNode: 'cay' };

export function kieuJava(k) {
  const { goc, nul } = tachKieu(k);
  return nul && JAVA_HOP[goc] ? JAVA_HOP[goc] : JAVA[goc];
}

function macDinhJava(k) {
  const { goc, nul } = tachKieu(k);
  if (nul) return 'null';
  if (goc === 'int' || goc === 'long') return '0';
  if (goc === 'double') return '0.0';
  if (goc === 'bool') return 'false';
  if (goc === 'string') return '""';
  if (goc === 'ListNode' || goc === 'TreeNode') return 'null';
  return `new ${JAVA[goc].replace(/\[\]/, '[0]')}`;
}

const dungNode = (spec) => {
  const tat = [...spec.vao.map((v) => v.kieu), spec.ra].map((k) => tachKieu(k).goc);
  return { ds: tat.includes('ListNode'), cay: tat.includes('TreeNode') };
};

/** Chữ ký Java: "public long countPairs(int[] prices, int target)". */
export function chuKyJava(spec) {
  return `public ${kieuJava(spec.ra)} ${spec.ham}(${spec.vao.map((v) => `${kieuJava(v.kieu)} ${v.ten}`).join(', ')})`;
}

/** Code khởi đầu Java (LeetCode: class Solution). */
export function khoiDauJava(spec, ghiChu = '') {
  const { ds, cay } = dungNode(spec);
  const dinhNghia = [
    ds ? ' * Definition for singly-linked list (provided by the grader — do not redeclare):\n *   class ListNode { int val; ListNode next; ListNode() {} ListNode(int val) {…} ListNode(int val, ListNode next) {…} }' : '',
    cay ? ' * Definition for a binary tree node (provided by the grader — do not redeclare):\n *   class TreeNode { int val; TreeNode left, right; TreeNode() {} TreeNode(int val) {…} TreeNode(int val, TreeNode left, TreeNode right) {…} }' : '',
  ].filter(Boolean).join('\n *\n');
  return `import java.util.*;

${dinhNghia ? `/**\n${dinhNghia}\n */\n` : ''}class Solution {
    ${chuKyJava(spec)} {
        // ${ghiChu || 'Write your solution here'}
        return ${macDinhJava(spec.ra)};
    }
}
`;
}

/**
 * Harness Java (tệp __CtMain.java, lớp `__CtMain`): đọc tệp vào `[[i, [[args lời gọi 1], …]], …]`, gọi
 * `new Solution().<ham>(…)` cho từng lời gọi của từng kiểm trong một luồng riêng (stack 512 MB — đệ quy sâu như
 * LeetCode), đo thời gian CHỈ các lời gọi, in một dòng `@@CT {json}` mỗi kiểm ra stdout GỐC (`ra` = mảng kết quả từng
 * lời gọi; stdout/stderr của người học bị gom riêng, ≤ 2 KB/kiểm).
 * Quá `tranMs` ⇒ in dòng quá giờ rồi `halt` (Java 21 không dừng được luồng) — dịch vụ chấm chạy lại từ kiểm sau.
 *   java … __CtMain <tệp vào> <chỉ số bắt đầu> <tranMs>
 */
export function harnessJava(spec) {
  const { ds, cay } = dungNode(spec);
  const doc = spec.vao.map((v, j) => {
    const { goc, nul } = tachKieu(v.kieu);
    const fn = nul && JAVA_HOP[goc] ? `${JAVA_DOC[goc]}N` : JAVA_DOC[goc];
    return `    ${kieuJava(v.kieu)} p${j} = __CtC.${fn}(a.get(${j}));`;
  }).join('\n');
  const goi = `new Solution().${spec.ham}(${spec.vao.map((_, j) => `p${j}`).join(', ')})`;
  return `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

${ds ? `class ListNode {
    int val; ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
` : ''}${cay ? `class TreeNode {
    int val; TreeNode left; TreeNode right;
    TreeNode() {}
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
}
` : ''}
final class __CtGom extends OutputStream {
    private final byte[] b = new byte[2048]; private int n = 0; boolean tran = false;
    public synchronized void write(int x) { if (n < b.length) b[n++] = (byte) x; else tran = true; }
    public synchronized void write(byte[] a, int o, int l) { for (int i = 0; i < l; i++) write(a[o + i]); }
    synchronized String lay() { String s = new String(b, 0, n, StandardCharsets.UTF_8); n = 0; boolean t = tran; tran = false; return t ? s + "\\n…(cắt bớt)" : s; }
}

final class __CtC {
    // ── JSON tối giản: đối tượng ⇒ Map, mảng ⇒ ArrayList, số nguyên ⇒ Long, số thực ⇒ Double ──
    private final String s; private int p = 0;
    __CtC(String s) { this.s = s; }
    static Object doc(String s) { __CtC c = new __CtC(s); Object v = c.gt(); return v; }
    private void tr() { while (p < s.length() && Character.isWhitespace(s.charAt(p))) p++; }
    private Object gt() {
        tr(); char c = s.charAt(p);
        if (c == '[') { p++; ArrayList<Object> a = new ArrayList<>(); tr(); if (s.charAt(p) == ']') { p++; return a; }
            for (;;) { a.add(gt()); tr(); char d = s.charAt(p++); if (d == ']') return a; } }
        if (c == '{') { p++; LinkedHashMap<String, Object> m = new LinkedHashMap<>(); tr(); if (s.charAt(p) == '}') { p++; return m; }
            for (;;) { tr(); String k = (String) gt(); tr(); p++; m.put(k, gt()); tr(); char d = s.charAt(p++); if (d == '}') return m; } }
        if (c == '"') { p++; StringBuilder b = new StringBuilder();
            for (;;) { char d = s.charAt(p++); if (d == '"') return b.toString();
                if (d == '\\\\') { char e = s.charAt(p++);
                    switch (e) { case 'n': b.append('\\n'); break; case 't': b.append('\\t'); break; case 'r': b.append('\\r'); break;
                        case 'b': b.append('\\b'); break; case 'f': b.append('\\f'); break;
                        case 'u': b.append((char) Integer.parseInt(s.substring(p, p + 4), 16)); p += 4; break; default: b.append(e); }
                } else b.append(d); } }
        if (s.startsWith("null", p)) { p += 4; return null; }
        if (s.startsWith("true", p)) { p += 4; return Boolean.TRUE; }
        if (s.startsWith("false", p)) { p += 5; return Boolean.FALSE; }
        int q = p; boolean thuc = false;
        while (p < s.length() && "+-0123456789.eE".indexOf(s.charAt(p)) >= 0) { char d = s.charAt(p++); if (d == '.' || d == 'e' || d == 'E') thuc = true; }
        String so = s.substring(q, p);
        return thuc ? (Object) Double.parseDouble(so) : (Object) Long.parseLong(so);
    }
    @SuppressWarnings("unchecked") static List<Object> L(Object o) { return (List<Object>) o; }
    static int i(Object o) { long v = ((Number) o).longValue(); if (v != (int) v) throw new IllegalArgumentException("vượt int"); return (int) v; }
    static Integer iN(Object o) { return o == null ? null : i(o); }
    static long l(Object o) { return ((Number) o).longValue(); }
    static Long lN(Object o) { return o == null ? null : l(o); }
    static double d(Object o) { return ((Number) o).doubleValue(); }
    static Double dN(Object o) { return o == null ? null : d(o); }
    static boolean b(Object o) { return (Boolean) o; }
    static Boolean bN(Object o) { return (Boolean) o; }
    static String s(Object o) { return (String) o; }
    static int[] ia(Object o) { if (o == null) return null; List<Object> a = L(o); int[] r = new int[a.size()]; for (int k = 0; k < r.length; k++) r[k] = i(a.get(k)); return r; }
    static long[] la(Object o) { if (o == null) return null; List<Object> a = L(o); long[] r = new long[a.size()]; for (int k = 0; k < r.length; k++) r[k] = l(a.get(k)); return r; }
    static boolean[] ba(Object o) { if (o == null) return null; List<Object> a = L(o); boolean[] r = new boolean[a.size()]; for (int k = 0; k < r.length; k++) r[k] = b(a.get(k)); return r; }
    static String[] sa(Object o) { if (o == null) return null; List<Object> a = L(o); String[] r = new String[a.size()]; for (int k = 0; k < r.length; k++) r[k] = s(a.get(k)); return r; }
    static int[][] ia2(Object o) { if (o == null) return null; List<Object> a = L(o); int[][] r = new int[a.size()][]; for (int k = 0; k < r.length; k++) r[k] = ia(a.get(k)); return r; }
    static String[][] sa2(Object o) { if (o == null) return null; List<Object> a = L(o); String[][] r = new String[a.size()][]; for (int k = 0; k < r.length; k++) r[k] = sa(a.get(k)); return r; }
${ds ? `    static ListNode ds(Object o) { if (o == null) return null; List<Object> a = L(o); ListNode h = null; for (int k = a.size() - 1; k >= 0; k--) h = new ListNode(i(a.get(k)), h); return h; }
` : ''}${cay ? `    static TreeNode cay(Object o) {
        if (o == null) return null; List<Object> a = L(o); if (a.isEmpty() || a.get(0) == null) return null;
        TreeNode root = new TreeNode(i(a.get(0))); ArrayDeque<TreeNode> q = new ArrayDeque<>(); q.add(root); int k = 1;
        while (k < a.size()) { TreeNode n = q.poll();
            if (a.get(k) != null) { n.left = new TreeNode(i(a.get(k))); q.add(n.left); } k++;
            if (k < a.size() && a.get(k) != null) { n.right = new TreeNode(i(a.get(k))); q.add(n.right); } k++; }
        return root;
    }
` : ''}
    // ── ghi JSON ──
    static String j(int v) { return Integer.toString(v); }
    static String j(long v) { return Long.toString(v); }
    static String j(double v) { return Double.isFinite(v) ? Double.toString(v) : "null"; }
    static String j(boolean v) { return v ? "true" : "false"; }
    static String j(Integer v) { return v == null ? "null" : j((int) v); }
    static String j(Long v) { return v == null ? "null" : j((long) v); }
    static String j(Double v) { return v == null ? "null" : j((double) v); }
    static String j(Boolean v) { return v == null ? "null" : j((boolean) v); }
    static String j(String v) {
        if (v == null) return "null";
        StringBuilder b = new StringBuilder("\\"");
        for (int k = 0; k < v.length(); k++) { char c = v.charAt(k);
            if (c == '"' || c == '\\\\') b.append('\\\\').append(c);
            else if (c < 0x20) b.append(String.format("\\\\u%04x", (int) c)); else b.append(c); }
        return b.append('"').toString();
    }
    static String j(int[] a) { if (a == null) return "null"; StringBuilder b = new StringBuilder("["); for (int k = 0; k < a.length; k++) { if (k > 0) b.append(','); b.append(a[k]); } return b.append(']').toString(); }
    static String j(long[] a) { if (a == null) return "null"; StringBuilder b = new StringBuilder("["); for (int k = 0; k < a.length; k++) { if (k > 0) b.append(','); b.append(a[k]); } return b.append(']').toString(); }
    static String j(boolean[] a) { if (a == null) return "null"; StringBuilder b = new StringBuilder("["); for (int k = 0; k < a.length; k++) { if (k > 0) b.append(','); b.append(a[k]); } return b.append(']').toString(); }
    static String j(String[] a) { if (a == null) return "null"; StringBuilder b = new StringBuilder("["); for (int k = 0; k < a.length; k++) { if (k > 0) b.append(','); b.append(j(a[k])); } return b.append(']').toString(); }
    static String j(int[][] a) { if (a == null) return "null"; StringBuilder b = new StringBuilder("["); for (int k = 0; k < a.length; k++) { if (k > 0) b.append(','); b.append(j(a[k])); } return b.append(']').toString(); }
    static String j(String[][] a) { if (a == null) return "null"; StringBuilder b = new StringBuilder("["); for (int k = 0; k < a.length; k++) { if (k > 0) b.append(','); b.append(j(a[k])); } return b.append(']').toString(); }
${ds ? `    static String j(ListNode h) { StringBuilder b = new StringBuilder("["); int n = 0; while (h != null) { if (++n > 1000000) throw new IllegalStateException("ListNode trả về quá dài hoặc có vòng"); if (n > 1) b.append(','); b.append(h.val); h = h.next; } return b.append(']').toString(); }
` : ''}${cay ? `    static String j(TreeNode r) {
        ArrayList<String> o = new ArrayList<>(); ArrayDeque<TreeNode> q = new ArrayDeque<>(); ArrayList<TreeNode> ds = new ArrayList<>(); ds.add(r);
        for (int h = 0; h < ds.size(); h++) { TreeNode n = ds.get(h); if (n == null) { o.add("null"); continue; }
            if (ds.size() > 3000000) throw new IllegalStateException("TreeNode trả về quá lớn hoặc có vòng");
            o.add(Integer.toString(n.val)); ds.add(n.left); ds.add(n.right); }
        int e = o.size(); while (e > 0 && o.get(e - 1).equals("null")) e--;
        return "[" + String.join(",", o.subList(0, e)) + "]";
    }
` : ''}}

public class __CtMain {
    /** Một lời gọi: đổi tham số (không tính giờ) rồi gọi Solution, cộng thời gian vào ns[0]. */
    static String goi(List<Object> a, long[] ns) throws Throwable {
${doc}
    long t0 = System.nanoTime();
    ${kieuJava(spec.ra)} r = ${goi};
    ns[0] += System.nanoTime() - t0;
    return __CtC.j(r);
    }

    /** Một kiểm = một hay nhiều lời gọi (kiểm hiệu năng có thể gọi nhiều lần) ⇒ mảng JSON kết quả. */
    static String goiHet(List<Object> calls, long[] ns) throws Throwable {
        StringBuilder b = new StringBuilder("[");
        for (int c = 0; c < calls.size(); c++) { if (c > 0) b.append(','); b.append(goi(__CtC.L(calls.get(c)), ns)); }
        return b.append(']').toString();
    }

    static String dong(Throwable e) {
        for (StackTraceElement f : e.getStackTrace()) if ("Solution.java".equals(f.getFileName())) return Integer.toString(f.getLineNumber());
        return "null";
    }

    public static void main(String[] argv) throws Exception {
        PrintStream out = new PrintStream(new FileOutputStream(FileDescriptor.out), true, "UTF-8");
        Object vao = __CtC.doc(new String(Files.readAllBytes(Paths.get(argv[0])), StandardCharsets.UTF_8));
        int tu = Integer.parseInt(argv[1]);
        long tranMs = Long.parseLong(argv[2]);
        __CtGom gom = new __CtGom();
        PrintStream ps = new PrintStream(gom, true, "UTF-8");
        System.setOut(ps); System.setErr(ps);
        List<Object> ds = __CtC.L(vao);
        for (int k = tu; k < ds.size(); k++) {
            List<Object> t = __CtC.L(ds.get(k));
            int i = ((Number) t.get(0)).intValue();
            final List<Object> a = __CtC.L(t.get(1));
            final String[] kq = new String[1]; final Throwable[] loi = new Throwable[1]; final long[] ns = new long[1];
            Thread th = new Thread(null, () -> { try { kq[0] = goiHet(a, ns); } catch (Throwable e) { loi[0] = e; } }, "ct-kiem", 512L << 20);
            th.setDaemon(true);
            long t0 = System.nanoTime();
            th.start();
            th.join(tranMs);
            String o = __CtC.j(gom.lay());
            if (th.isAlive()) {
                out.println("@@CT {\\"k\\":" + k + ",\\"i\\":" + i + ",\\"tle\\":true,\\"ms\\":" + ((System.nanoTime() - t0) / 1000000) + ",\\"out\\":" + o + "}");
                out.flush();
                Runtime.getRuntime().halt(0);
            }
            if (loi[0] != null) {
                Throwable e = loi[0];
                String ten = e.getClass().getName().replaceFirst("^java\\\\.lang\\\\.", "");
                String tdiep = e.getMessage() == null ? ten : ten + ": " + e.getMessage();
                out.println("@@CT {\\"k\\":" + k + ",\\"i\\":" + i + ",\\"loi\\":" + __CtC.j(tdiep) + ",\\"dong\\":" + dong(e) + ",\\"out\\":" + o + "}");
            } else {
                out.println("@@CT {\\"k\\":" + k + ",\\"i\\":" + i + ",\\"ok\\":true,\\"ms\\":" + (ns[0] / 1000) / 1000.0 + ",\\"ra\\":" + kq[0] + ",\\"out\\":" + o + "}");
            }
            out.flush();
        }
        out.println("@@CT-XONG");
        out.flush();
        Runtime.getRuntime().halt(0);
    }
}
`;
}

// ─── Python ────────────────────────────────────────────────────────────────────────────────────

const PY = { int: 'int', long: 'int', double: 'float', bool: 'bool', string: 'str', 'int[]': 'List[int]', 'long[]': 'List[int]', 'string[]': 'List[str]', 'int[][]': 'List[List[int]]', 'string[][]': 'List[List[str]]', 'bool[]': 'List[bool]', ListNode: 'Optional[ListNode]', TreeNode: 'Optional[TreeNode]' };

export function kieuPython(k) {
  const { goc, nul } = tachKieu(k);
  return nul && !PY[goc].startsWith('Optional') ? `Optional[${PY[goc]}]` : PY[goc];
}

function macDinhPython(k) {
  const { goc, nul } = tachKieu(k);
  if (nul || goc === 'ListNode' || goc === 'TreeNode') return 'None';
  if (goc === 'int' || goc === 'long') return '0';
  if (goc === 'double') return '0.0';
  if (goc === 'bool') return 'False';
  if (goc === 'string') return '""';
  return '[]';
}

/** Chữ ký Python: "def countPairs(self, prices: List[int], target: int) -> int:". */
export function chuKyPython(spec) {
  return `def ${spec.ham}(self${spec.vao.map((v) => `, ${v.ten}: ${kieuPython(v.kieu)}`).join('')}) -> ${kieuPython(spec.ra)}:`;
}

export function khoiDauPython(spec, ghiChu = '') {
  const { ds, cay } = dungNode(spec);
  const dinhNghia = [
    ds ? '# Definition for singly-linked list (provided by the grader — do not redeclare):\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next' : '',
    cay ? '# Definition for a binary tree node (provided by the grader — do not redeclare):\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right' : '',
  ].filter(Boolean).join('\n#\n');
  return `from typing import List, Optional

${dinhNghia ? `${dinhNghia}\n\n` : ''}class Solution:
    ${chuKyPython(spec)}
        # ${ghiChu || 'Write your solution here'}
        return ${macDinhPython(spec.ra)}
`;
}

/** Trần đệ quy của harness Python (CPython mặc định 1000 — quá thấp cho cây lệch). Đo trong Pyodide: xem docs/so-loi.md. */
export const TRAN_DE_QUY_PY = 20000;

/**
 * Harness Python (chạy trong Pyodide). Định nghĩa trong không gian tên toàn cục:
 *   __ct_nap(src) ⇒ '' nếu nạp được code người học, ngược lại JSON {loi, dong}
 *   __ct_chay(calls_json) ⇒ JSON {ok, ra: [kết quả từng lời gọi], ms, out} | {loi, dong, out}   (calls = [[args…], …])
 * Code người học chạy trong dict riêng (có sẵn ListNode, TreeNode, typing.*), lớp `Solution` hoặc hàm cấp cao cùng tên.
 */
export function harnessPython(spec) {
  const cfg = JSON.stringify({ ham: spec.ham, vao: spec.vao.map((v) => v.kieu), ra: spec.ra });
  return `import json as __ct_json, sys as __ct_sys, io as __ct_io, time as __ct_time
from typing import *

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
    def __repr__(self):
        return 'ListNode(%r)' % (self.val,)

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
    def __repr__(self):
        return 'TreeNode(%r)' % (self.val,)

__CT = __ct_json.loads(${JSON.stringify(cfg)})

def __ct_ds(a):
    h = None
    for x in reversed(a or []):
        h = ListNode(x, h)
    return h

def __ct_cay(a):
    if not a or a[0] is None:
        return None
    root = TreeNode(a[0]); q = [root]; h = 0; i = 1
    while i < len(a):
        n = q[h]; h += 1
        if a[i] is not None:
            n.left = TreeNode(a[i]); q.append(n.left)
        i += 1
        if i < len(a) and a[i] is not None:
            n.right = TreeNode(a[i]); q.append(n.right)
        i += 1
    return root

def __ct_raDs(h):
    out = []
    while h is not None:
        if len(out) >= 1000000:
            raise ValueError('ListNode trả về quá dài hoặc có vòng')
        out.append(h.val); h = h.next
    return out

def __ct_raCay(r):
    out = []; q = [r]; h = 0
    while h < len(q):
        n = q[h]; h += 1
        if n is None:
            out.append(None); continue
        if len(q) > 3000000:
            raise ValueError('TreeNode trả về quá lớn hoặc có vòng')
        out.append(n.val); q.append(n.left); q.append(n.right)
    while out and out[-1] is None:
        out.pop()
    return out

def __ct_vao(k, v):
    t = k.rstrip('?')
    if t == 'ListNode': return __ct_ds(v)
    if t == 'TreeNode': return __ct_cay(v)
    if t == 'double' and v is not None: return float(v)
    return v

def __ct_ra(k, v):
    t = k.rstrip('?')
    if t == 'ListNode': return __ct_raDs(v)
    if t == 'TreeNode': return __ct_raCay(v)
    if isinstance(v, tuple): return list(v)
    return v

def __ct_dong(e):
    tb = e.__traceback__; d = None
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == 'solution.py':
            d = tb.tb_lineno
        tb = tb.tb_next
    return d

__ct_ns = None
# đệ quy sâu như LeetCode (cây/danh sách lệch ~10^3–10^4 tầng); quá sâu ⇒ RecursionError, không sập
__ct_sys.setrecursionlimit(max(__ct_sys.getrecursionlimit(), ${TRAN_DE_QUY_PY}))

def __ct_nap(src):
    global __ct_ns
    ns = {'__name__': '__solution__', 'ListNode': ListNode, 'TreeNode': TreeNode}
    exec('from typing import *', ns)
    try:
        exec(compile(src, 'solution.py', 'exec'), ns)
    except SyntaxError as e:
        return __ct_json.dumps({'loi': 'SyntaxError: %s' % (e.msg,), 'dong': e.lineno})
    except BaseException as e:
        return __ct_json.dumps({'loi': '%s: %s' % (type(e).__name__, e), 'dong': __ct_dong(e)})
    S = ns.get('Solution')
    if not ((S is not None and hasattr(S, __CT['ham'])) or callable(ns.get(__CT['ham']))):
        return __ct_json.dumps({'loi': 'Không thấy class Solution có phương thức %s (hay hàm %s)' % (__CT['ham'], __CT['ham']), 'dong': None})
    __ct_ns = ns
    return ''

def __ct_chay(calls_json):
    calls = __ct_json.loads(calls_json)
    S = __ct_ns.get('Solution')
    buf = __ct_io.StringIO(); cu_out = __ct_sys.stdout; cu_err = __ct_sys.stderr
    __ct_sys.stdout = buf; __ct_sys.stderr = buf
    ms = 0.0
    kq = []
    try:
        for a in calls:
            vao = [__ct_vao(k, x) for k, x in zip(__CT['vao'], a)]
            fn = getattr(S(), __CT['ham']) if (S is not None and hasattr(S, __CT['ham'])) else __ct_ns[__CT['ham']]
            t0 = __ct_time.perf_counter()
            r = fn(*vao)
            ms += (__ct_time.perf_counter() - t0) * 1000
            kq.append(r)
    except BaseException as e:
        __ct_sys.stdout = cu_out; __ct_sys.stderr = cu_err
        return __ct_json.dumps({'loi': '%s: %s' % (type(e).__name__, e) if str(e) else type(e).__name__, 'dong': __ct_dong(e), 'out': buf.getvalue()[:2000]})
    finally:
        __ct_sys.stdout = cu_out; __ct_sys.stderr = cu_err
    try:
        return __ct_json.dumps({'ok': True, 'ra': [__ct_ra(__CT['ra'], r) for r in kq], 'ms': ms, 'out': buf.getvalue()[:2000]}, allow_nan=False)
    except (TypeError, ValueError) as e:
        return __ct_json.dumps({'loi': 'Kết quả trả về không đổi được sang JSON (%s)' % (e,), 'dong': None, 'out': buf.getvalue()[:2000]})
`;
}

// ─── chấm một kết quả thô (của Java hoặc Python) ⇒ { dat, thay, mong?, loi? } ──────────────────────

/**
 * Các lời gọi (tham số dạng dữ liệu) của một kiểm: kiểm dữ liệu ⇒ [du.args]; kiểm sinh ⇒ chạy maBatThamSo(goi) bằng
 * `chayMa` (realm của môi trường: vm ở máy chấm Java, eval trong trình duyệt). ⇒ chuỗi JSON `[[args…], …]`.
 */
export function thamSoKiem(spec, kiem, chayMa) {
  const du = kiem.du || {};
  if (Array.isArray(du.args)) return JSON.stringify([du.args]);
  if (du.sinh) return String(chayMa(maBatThamSo(kiem.goi, spec)));
  throw new Error('kiểm không có dữ liệu đa ngôn ngữ (du)');
}

/**
 * kq: { ok, ra: [kết quả từng lời gọi], ms, out } | { loi, dong, out } | { tle: true, ms }
 * kiem: mục kiểm của đề (có `du`, `mongDoi`, `saiSo`, `an`, `goi`).
 * chayMa(ma) ⇒ giá trị biểu thức cuối (kiểm sinh — chạy maTomTat trong realm của môi trường).
 * Kiểm ẩn: không trả "nhận/mong đợi" (có thể suy ra đáp án).
 */
export function danhGia(spec, kiem, kq, chayMa) {
  const an = !!kiem.an;
  const mo = (s) => (an ? undefined : s);
  if (!kq) return { dat: false, thay: 'không có kết quả (chương trình dừng sớm — System.exit()/exit()?)' };
  if (kq.tle) return { dat: false, thay: `quá giờ${kq.ms ? ` (${kq.ms} ms)` : ''} — vòng lặp vô hạn hoặc thuật toán quá chậm?`, tle: true };
  if (kq.loi) return { dat: false, thay: `${kq.loi}${kq.dong ? ` (dòng ${kq.dong})` : ''}${kq.out && !an ? ` · in ra: ${ngan(kq.out, 120)}` : ''}`, loi: true };
  const ra = Array.isArray(kq.ra) ? kq.ra : [];
  const du = kiem.du || {};
  if (du.sinh) {
    let tt;
    try { tt = JSON.parse(String(chayMa(maTomTat(kiem.goi, spec, JSON.stringify(ra))))); } catch (e) {
      return { dat: false, thay: `kết quả không dùng được (${e && e.message ? e.message : e})` };
    }
    return { dat: bangSau(tt, kiem.mongDoi, typeof kiem.saiSo === 'number' ? kiem.saiSo : undefined), thay: mo(ngan(tt)), mong: mo(ngan(kiem.mongDoi)) };
  }
  const dat = ra.length === 1 && soKetQua(spec.ra, ra[0], du.mong, kiem.saiSo);
  return { dat, thay: mo(ngan(ra[0])), mong: mo(ngan(du.mong)) };
}

/** Đề này chấm được bằng ngôn ngữ `ngon` không (tests_json có daNgon + mọi kiểm có `du`)? */
export function coDaNgon(tj, ngon) {
  const d = tj && tj.daNgon;
  if (!d || typeof d.kieu !== 'string' || !Array.isArray(d.ngon) || !d.ngon.includes(ngon)) return false;
  const kiem = Array.isArray(tj.kiem) ? tj.kiem : [];
  return kiem.length > 0 && kiem.every((k) => k && k.du && (Array.isArray(k.du.args) || k.du.sinh));
}

/** Spec từ tests_json.daNgon (đã kiểm khi dựng đề). */
export function specCuaDe(tj) {
  const d = tj.daNgon;
  return docKieu(d.kieu, d.ham);
}
