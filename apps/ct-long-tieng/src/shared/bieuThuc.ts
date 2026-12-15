/**
 * EXPRESSIONS-LITE (J4) — biểu thức số cho thuộc tính lớp, kiểu After Effects mức nhẹ. KHÔNG `eval` / `Function`:
 * bộ tách từ + phân tích đệ quy tự viết, dựng cây rồi tính. Thuần, có test (`bieuThuc.test.ts`).
 *
 * Cú pháp: số, + − × ÷ (cũng nhận * / % ^), ngoặc, biến `time` (giây dựng), `t` (giây từ đầu lớp), `value` (giá trị
 * thuộc tính sau khung hoá), `PI`; hàm sin cos tan abs min max clamp floor ceil round sqrt pow linear ease
 * `wiggle(tanSo, bienDo)` (nhiễu tất định có seed theo lớp + thuộc tính ⇒ xem trước = bản xuất, lần nào cũng giống),
 * `loop(chuKy)` (lặp chuyển động khung hoá của chính thuộc tính theo chu kỳ giây), `lop("id").x` (thuộc tính của lớp
 * khác ở cùng giây). Lỗi cú pháp ⇒ `phanTich` trả `loi`; lúc tính, kết quả không hữu hạn ⇒ giữ `value`.
 */

export const THUOC_TINH_BT = ['x', 'y', 'xoay', 'doMo', 'tiLe', 'rong', 'cao', 'day', 'doMoNen', 'veTu', 'veDen'] as const;
export type ThuocTinhBt = (typeof THUOC_TINH_BT)[number];
export type BieuThuc = Partial<Record<ThuocTinhBt, string>>;
export const TEN_THUOC_TINH_BT: Record<ThuocTinhBt, string> = {
  x: 'Ngang (x)', y: 'Dọc (y)', xoay: 'Xoay', doMo: 'Độ đục', tiLe: 'Phóng', rong: 'Rộng', cao: 'Cao', day: 'Độ dày nét',
  doMoNen: 'Độ đục tô', veTu: 'Vẽ dần — từ', veDen: 'Vẽ dần — đến',
};

export const DAI_TOI_DA = 300;

type Nut =
  | { k: 'so'; v: number }
  | { k: 'chuoi'; v: string }
  | { k: 'bien'; ten: string }
  | { k: 'mot'; op: '-'; a: Nut }
  | { k: 'hai'; op: string; a: Nut; b: Nut }
  | { k: 'goi'; ten: string; ds: Nut[] }
  | { k: 'truong'; a: Nut; ten: string };

type Tu = { k: 'so'; v: number } | { k: 'ten'; v: string } | { k: 'chuoi'; v: string } | { k: 'dau'; v: string };

const HAM: Record<string, [number, number]> = {
  sin: [1, 1], cos: [1, 1], tan: [1, 1], abs: [1, 1], floor: [1, 1], ceil: [1, 1], round: [1, 1], sqrt: [1, 1],
  min: [1, 8], max: [1, 8], pow: [2, 2], clamp: [3, 3], wiggle: [2, 3], loop: [1, 1], linear: [5, 5], ease: [5, 5], lop: [1, 1],
};
const BIEN = new Set(['time', 't', 'value', 'PI', 'pi']);

function tachTu(s: string): Tu[] | string {
  const ra: Tu[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i += 1; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] ?? ''))) {
      const m = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(s.slice(i));
      if (!m) return `Số sai ở vị trí ${i + 1}`;
      ra.push({ k: 'so', v: Number(m[0]) });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i))!;
      ra.push({ k: 'ten', v: m[0] });
      i += m[0].length;
      continue;
    }
    if (c === '"' || c === "'") {
      const j = s.indexOf(c, i + 1);
      if (j < 0) return 'Thiếu dấu đóng chuỗi';
      ra.push({ k: 'chuoi', v: s.slice(i + 1, j) });
      i = j + 1;
      continue;
    }
    const doi: Record<string, string> = { '×': '*', '÷': '/', '−': '-' };
    if ('+-*/%^(),.'.includes(c) || c in doi) { ra.push({ k: 'dau', v: doi[c] ?? c }); i += 1; continue; }
    return `Ký tự không hợp lệ "${c}"`;
  }
  return ra;
}

/** Phân tích một biểu thức; `cay` dùng cho `tinh`. */
export function phanTich(s: string): { cay?: Nut; loi?: string } {
  if (typeof s !== 'string' || !s.trim()) return { loi: 'Biểu thức trống' };
  if (s.length > DAI_TOI_DA) return { loi: `Dài quá ${DAI_TOI_DA} ký tự` };
  const tu = tachTu(s);
  if (typeof tu === 'string') return { loi: tu };
  if (tu.length > 200) return { loi: 'Biểu thức quá dài' };
  let p = 0;
  let sau = 0;
  const xem = () => tu[p];
  const la = (v: string) => xem()?.k === 'dau' && xem()!.v === v;
  const can = (v: string) => { if (!la(v)) throw new Error(`Thiếu "${v}"`); p += 1; };
  const bieu = (): Nut => {
    if ((sau += 1) > 40) throw new Error('Lồng ngoặc quá sâu');
    let a = nhan();
    while (la('+') || la('-')) { const op = (tu[p++] as { v: string }).v; a = { k: 'hai', op, a, b: nhan() }; }
    sau -= 1;
    return a;
  };
  const nhan = (): Nut => {
    let a = motNgoi();
    while (la('*') || la('/') || la('%')) { const op = (tu[p++] as { v: string }).v; a = { k: 'hai', op, a, b: motNgoi() }; }
    return a;
  };
  const motNgoi = (): Nut => {
    if (la('-')) { p += 1; return { k: 'mot', op: '-', a: motNgoi() }; }
    if (la('+')) { p += 1; return motNgoi(); }
    const a = hauTo();
    if (la('^')) { p += 1; return { k: 'hai', op: '^', a, b: motNgoi() }; }
    return a;
  };
  const hauTo = (): Nut => {
    let a = goc();
    while (la('.')) {
      p += 1;
      const x = xem();
      if (x?.k !== 'ten') throw new Error('Sau "." phải là tên thuộc tính');
      if (!(a.k === 'goi' && a.ten === 'lop')) throw new Error('Chỉ lop("id") mới có ".thuộc tính"');
      if (![...THUOC_TINH_BT, 'batDau', 'ketThuc'].includes(x.v)) throw new Error(`lop() không có thuộc tính "${x.v}"`);
      p += 1;
      a = { k: 'truong', a, ten: x.v };
    }
    if (a.k === 'goi' && a.ten === 'lop') throw new Error('lop("id") phải đi kèm .thuộc tính (vd lop("l2").x)');
    return a;
  };
  const goc = (): Nut => {
    const x = xem();
    if (!x) throw new Error('Biểu thức bị cụt');
    if (x.k === 'so') { p += 1; return { k: 'so', v: x.v }; }
    if (x.k === 'chuoi') { p += 1; return { k: 'chuoi', v: x.v }; }
    if (x.k === 'dau' && x.v === '(') { p += 1; const a = bieu(); can(')'); return a; }
    if (x.k === 'ten') {
      p += 1;
      if (la('(')) {
        p += 1;
        const ds: Nut[] = [];
        if (!la(')')) { ds.push(bieu()); while (la(',')) { p += 1; ds.push(bieu()); } }
        can(')');
        const h = HAM[x.v];
        if (!h) throw new Error(`Không có hàm "${x.v}"`);
        if (ds.length < h[0] || ds.length > h[1]) throw new Error(`${x.v}() cần ${h[0] === h[1] ? h[0] : `${h[0]}–${h[1]}`} tham số`);
        if (x.v === 'lop' && ds[0].k !== 'chuoi') throw new Error('lop() cần mã lớp trong ngoặc kép, vd lop("l2")');
        for (const n of ds) if (n.k === 'chuoi' && x.v !== 'lop') throw new Error('Chuỗi chỉ dùng trong lop("id")');
        return { k: 'goi', ten: x.v, ds };
      }
      if (!BIEN.has(x.v)) throw new Error(`Không biết "${x.v}" (có: time, t, value, PI)`);
      return { k: 'bien', ten: x.v };
    }
    throw new Error(`Không mong đợi "${x.v}"`);
  };
  try {
    const cay = bieu();
    if (p < tu.length) return { loi: `Thừa "${(tu[p] as { v: unknown }).v}"` };
    if (cay.k === 'chuoi') return { loi: 'Biểu thức phải ra số' };
    return { cay };
  } catch (e) {
    return { loi: (e as Error).message };
  }
}

const boNho = new Map<string, { cay?: Nut; loi?: string }>();
export function phanTichNho(s: string): { cay?: Nut; loi?: string } {
  let r = boNho.get(s);
  if (!r) {
    r = phanTich(s);
    if (boNho.size > 500) boNho.clear();
    boNho.set(s, r);
  }
  return r;
}

// ── Nhiễu tất định ───────────────────────────────────────────────────────────

/** Băm chuỗi ra số nguyên 32 bit (FNV-1a). */
export function bamChuoi(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** Giá trị ngẫu nhiên tất định −1..1 tại số nguyên i với seed. */
function ngauNhien(i: number, seed: number): number {
  let h = (Math.imul(i | 0, 0x27d4eb2d) ^ seed) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return ((h >>> 0) / 0xffffffff) * 2 - 1;
}

/** Nhiễu giá trị trơn 1 chiều (nội suy cosin… dùng smoothstep bậc 5), −1..1. */
function nhieu1(x: number, seed: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  return ngauNhien(i, seed) * (1 - u) + ngauNhien(i + 1, seed) * u;
}

/** wiggle: tổng 2 quãng (biên độ quãng sau ½, như mặc định AE) — trả −1..1 (nhân biên độ ở ngoài). */
export function nhieuWiggle(time: number, tanSo: number, seed: number): number {
  const x = time * Math.max(0, tanSo);
  return (nhieu1(x, seed) + 0.5 * nhieu1(x * 2 + 17.3, seed ^ 0x9e3779b9)) / 1.5;
}

// ── Tính ─────────────────────────────────────────────────────────────────────

export interface NguCanh {
  /** Giây dựng. */
  time: number;
  /** Giây từ đầu lớp. */
  t: number;
  /** Giá trị thuộc tính sau khung hoá. */
  value: number;
  /** Seed của wiggle (băm từ mã lớp + tên thuộc tính). */
  seed: number;
  /** Giá trị khung hoá của chính thuộc tính ở giây r (từ đầu lớp) — cho loop(). */
  khungHoa?: (r: number) => number;
  /** Thuộc tính của lớp khác ở cùng giây — cho lop("id").x. */
  lop?: (id: string, ten: string) => number;
}

function tinhNut(n: Nut, c: NguCanh): number {
  switch (n.k) {
    case 'so': return n.v;
    case 'chuoi': return NaN;
    case 'bien': return n.ten === 'time' ? c.time : n.ten === 't' ? c.t : n.ten === 'value' ? c.value : Math.PI;
    case 'mot': return -tinhNut(n.a, c);
    case 'hai': {
      const a = tinhNut(n.a, c);
      const b = tinhNut(n.b, c);
      switch (n.op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b === 0 ? 0 : a / b;
        case '%': return b === 0 ? 0 : ((a % b) + b) % b;
        default: return Math.pow(a, b);
      }
    }
    case 'truong': {
      const id = (n.a as { ds: Nut[] }).ds[0] as { v: string };
      return c.lop ? c.lop(id.v, n.ten) : 0;
    }
    case 'goi': {
      const v = n.ds.map((x) => (x.k === 'chuoi' ? 0 : tinhNut(x, c)));
      switch (n.ten) {
        case 'sin': return Math.sin(v[0]);
        case 'cos': return Math.cos(v[0]);
        case 'tan': return Math.tan(v[0]);
        case 'abs': return Math.abs(v[0]);
        case 'floor': return Math.floor(v[0]);
        case 'ceil': return Math.ceil(v[0]);
        case 'round': return Math.round(v[0]);
        case 'sqrt': return Math.sqrt(Math.max(0, v[0]));
        case 'min': return Math.min(...v);
        case 'max': return Math.max(...v);
        case 'pow': return Math.pow(v[0], v[1]);
        case 'clamp': return Math.min(Math.max(v[0], Math.min(v[1], v[2])), Math.max(v[1], v[2]));
        case 'wiggle': return c.value + v[1] * nhieuWiggle(c.time, v[0], (c.seed ^ Math.imul((v[2] ?? 0) | 0, 0x45d9f3b)) >>> 0);
        case 'loop': {
          const p = v[0];
          if (!(p > 1e-3) || !c.khungHoa) return c.value;
          return c.khungHoa(((c.t % p) + p) % p);
        }
        case 'linear':
        case 'ease': {
          const [x, x0, x1, y0, y1] = v;
          let u = x1 === x0 ? (x >= x1 ? 1 : 0) : (x - x0) / (x1 - x0);
          u = Math.min(1, Math.max(0, u));
          if (n.ten === 'ease') u = u * u * (3 - 2 * u);
          return y0 + (y1 - y0) * u;
        }
        default: return NaN;
      }
    }
  }
}

/** Tính biểu thức; hỏng / không hữu hạn ⇒ `value`. */
export function tinhBieuThuc(s: string, c: NguCanh): number {
  const { cay } = phanTichNho(s);
  if (!cay) return c.value;
  const v = tinhNut(cay, c);
  return Number.isFinite(v) ? v : c.value;
}

/** Biểu thức có đổi theo thời gian (time / t / wiggle / loop / lop) — bản xuất phải vẽ từng khung. */
export function phuThuocThoiGian(s: string): boolean {
  const { cay } = phanTichNho(s);
  if (!cay) return false;
  const duyet = (n: Nut): boolean => {
    if (n.k === 'bien') return n.ten === 'time' || n.ten === 't';
    if (n.k === 'goi') return ['wiggle', 'loop', 'lop'].includes(n.ten) || n.ds.some(duyet);
    if (n.k === 'truong') return true;
    if (n.k === 'mot') return duyet(n.a);
    if (n.k === 'hai') return duyet(n.a) || duyet(n.b);
    return false;
  };
  return duyet(cay);
}

/** Chuẩn hoá trường `bieuThuc` (dữ liệu không tin): chỉ thuộc tính biết, chuỗi ≤ 300 ký tự, phân tích được. */
export function chuanHoaBieuThuc(v: unknown): BieuThuc | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const o = v as Record<string, unknown>;
  const ra: BieuThuc = {};
  for (const k of THUOC_TINH_BT) {
    const s = o[k];
    if (typeof s === 'string' && s.trim() && s.length <= DAI_TOI_DA && !phanTichNho(s.trim()).loi) ra[k] = s.trim();
  }
  return Object.keys(ra).length ? ra : undefined;
}
