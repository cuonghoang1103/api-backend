/**
 * LỆNH THỜI GIAN CHUẨN (M4, 15/12/2026) — đọc mốc / khoảng thời gian người dùng GÕ trong khung chat Trợ lý:
 *   "23", "23s", "23 giây", "23,5s", "0:23", "1:05", "01:05", "1:02:03", "1p05", "1p", "1 phút 5 giây", "1 phut ruoi",
 *   "phút 1 giây 5", "1m5s", "2m", "1h2m3s", "giây thứ 23" · khoảng "từ 23 tới 32", "23s-32s", "0:23–0:32", "1p05 đến 1p10"
 * và — khi có ngữ cảnh timeline — "cảnh thứ 3" (clip thứ 3), "chỗ cắt thứ 2", "đầu" / "cuối" / "hết", "chỗ đang đứng"
 * (đầu phát), "5 giây đầu", "3 giây cuối", "từ chỗ mình nói 'Docker' tới hết câu" (mốc từng từ trên timeline).
 *
 * MỌI mốc là giây TRÊN TIMELINE ĐANG XEM (sau các lần cắt). Hàm THUẦN, có test (`thoiGianNoi.test.ts`).
 */

/** Chữ thường, bỏ dấu tiếng Việt (đ ⇒ d), gộp khoảng trắng. */
export const boDauTg = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim();

const DON_VI: Array<[RegExp, number]> = [
  [/^(h|gio|tieng|hour|hours|hr)$/, 3600],
  [/^(m|p|ph|phut|min|mins|minute|minutes)$/, 60],
  [/^(s|giay|sec|secs|second|seconds|g)$/, 1],
];
const donVi = (w: string): number | null => { for (const [re, v] of DON_VI) if (re.test(w)) return v; return null; };

/** "1:05" / "01:05" / "1:02:03" (+ phần lẻ ",5"/".5" ở giây). */
function docHaiCham(s: string): number | null {
  const m = /^(\d{1,3}):(\d{1,2})(?::(\d{1,2}))?(?:[.,](\d+))?$/.exec(s);
  if (!m) return null;
  const le = m[4] ? Number(`0.${m[4]}`) : 0;
  if (m[3] !== undefined) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + le;
  if (Number(m[2]) >= 60) return null;
  return Number(m[1]) * 60 + Number(m[2]) + le;
}

/**
 * Một mốc thời gian (giây) từ chữ người dùng gõ; null = không hiểu. Không dùng ngữ cảnh (cảnh thứ N, chỗ nói "…" ⇒
 * `giaiMoc`). Số trần = giây.
 */
export function docGiay(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : null;
  if (typeof v !== 'string') return null;
  let s = boDauTg(v).replace(/[“”"'‘’«»]/g, '');
  // Bỏ chữ dẫn: "lúc", "ở", "tại", "giây thứ", "phút thứ", "mốc", "khoảng", "tầm", "chỗ"…
  s = s.replace(/^(?:(?:luc|o|tai|toi|den|tu|moc|khoang|tam|cho|doan|vao|thu|giay thu|phut thu|thoi diem)\s+)+/, '').replace(/\s*(?:nhe|nha|nhé|a|di)$/, '').trim();
  // Còn chữ dẫn khác trước con số ("cắt và xoá đoạn 23s") ⇒ bỏ, trừ đơn vị đứng trước số ("phút 1 giây 5").
  s = s.replace(/^(?:(?!(?:h|gio|m|p|ph|phut|s|giay|min|sec)\s)[a-z]+\s+)+(?=\d|(?:h|gio|m|p|ph|phut|s|giay|min|sec)\s+\d)/, '');
  if (!s) return null;
  const hc = docHaiCham(s.replace(/\s+/g, ''));
  if (hc !== null) return hc;
  // "1 phut ruoi" / "phut ruoi" ⇒ + 30 s.
  let ruoi = 0;
  if (/\bphut ruoi\b|\bp ruoi\b/.test(s)) { ruoi = 30; s = s.replace(/\bruoi\b/, ''); }
  // Tách số / chữ: "1p05" ⇒ 1 p 05; "1m5s" ⇒ 1 m 5 s; "23,5s" ⇒ 23.5 s.
  const tok = s.replace(/(\d)\s*[,.]\s*(\d)/g, '$1.$2').match(/\d+(?:\.\d+)?|[a-z]+/g) ?? [];
  const so = (x: string | undefined) => (x !== undefined && /^\d/.test(x) ? Number(x) : null);
  // Kiểu "phút 1 giây 5" (đơn vị đứng TRƯỚC số): đọc từng cặp (đơn vị, số).
  if (tok.length >= 2 && donVi(tok[0] ?? '') !== null && so(tok[1]) !== null) {
    let t = 0;
    for (let k = 0; k < tok.length; k += 2) {
      const dv = donVi(tok[k]);
      const n = so(tok[k + 1]);
      if (dv === null || n === null) return null;
      t += dv * n;
    }
    return t + ruoi;
  }
  let tong = 0;
  let coSo = false;
  let i = 0;
  let donViTruoc: number | null = null; // đơn vị vừa dùng ⇒ số trần đi sau là đơn vị nhỏ hơn ("1p05", "1m5", "1h2")
  while (i < tok.length) {
    const a = tok[i];
    const n = so(a);
    if (n !== null) {
      const dv = donVi(tok[i + 1] ?? '');
      if (dv !== null) { tong += n * dv; donViTruoc = dv; coSo = true; i += 2; continue; }
      // Số trần: sau "p"/"m" ⇒ giây; sau "h" ⇒ phút; đứng một mình ⇒ giây.
      tong += donViTruoc === 3600 ? n * 60 : n;
      donViTruoc = donViTruoc === 3600 ? 60 : 1;
      coSo = true;
      i += 1;
      continue;
    }
    // Đơn vị đứng TRƯỚC số: "phút 1 giây 5".
    const dv = donVi(a);
    const sau = so(tok[i + 1]);
    if (dv !== null && sau !== null && donVi(tok[i + 2] ?? '') === null) { tong += sau * dv; donViTruoc = dv; coSo = true; i += 2; continue; }
    if (dv !== null) { i += 1; continue; }
    return null; // chữ lạ
  }
  return coSo ? tong + ruoi : ruoi ? ruoi + 60 : null;
}

/** Tách "từ A tới B" / "A-B" / "A đến B" thành hai vế (chưa đọc số). Chuỗi trong ngoặc được giữ nguyên. */
export function tachKhoang(v: string): [string, string] | null {
  const ngoac: string[] = [];
  let s = v.replace(/(["“”'‘’«»])(.+?)(["“”'‘’«»])/g, (_m, _a, x: string) => { ngoac.push(x); return ` §${ngoac.length - 1}§ `; });
  s = boDauTg(s).replace(/^(?:(?:xoa|cat|bo|cat bo|doan|khoang|tu|o|luc)\s+)+/, '');
  const m = /^(.+?)\s*(?:->|→|–|—|~|\bden\b|\btoi\b|\bcho den\b|\bsang\b|(?<=\d\s?[a-z]*)\s*-\s*(?=\d))\s*(.+)$/.exec(s);
  if (!m) return null;
  const tra = (x: string) => x.replace(/§(\d+)§/g, (_m, i: string) => `"${ngoac[Number(i)]}"`).replace(/^\s*(?:tu|luc|o|giay)\s+/, '').trim();
  return [tra(m[1]), tra(m[2])];
}

export interface TuTl { a: number; b: number; w: string }
export interface NguCanhTg {
  /** Tổng độ dài bản dựng (giây). */
  tong: number;
  /** Mốc bắt đầu (giây dựng) của từng clip trên rãnh chính, theo thứ tự. */
  dauClip: number[];
  /** Đầu phát (giây dựng). */
  dauPhat?: number;
  /** Từng từ trên timeline (đã qua cắt / tốc độ) — tuTrenTimeline. */
  tu?: TuTl[];
}

export type KetQuaMoc = { t: number; moTa: string } | { loi: string };
export type KetQuaKhoang = { a: number; b: number; moTa: string } | { loi: string };

/** Mốc thời gian dạng "mm:ss" (thêm ".s" khi lẻ). */
export function mmss(t: number): string {
  const x = Math.max(0, Math.round(t * 10) / 10);
  const p = Math.floor(x / 60);
  const g = x - p * 60;
  const gs = Number.isInteger(g) ? String(g).padStart(2, '0') : g.toFixed(1).padStart(4, '0');
  return `${String(p).padStart(2, '0')}:${gs}`;
}

const SO_CHU: Record<string, number> = { nhat: 1, mot: 1, hai: 2, ba: 3, bon: 4, tu: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10, cuoi: -1, 'cuoi cung': -1 };
const thuTu = (x: string): number | null => (/^\d+$/.test(x) ? Number(x) : SO_CHU[x] ?? null);
const chuanTu = (w: string) => boDauTg(w).replace(/[^\p{L}\p{N}]+/gu, '');

/** Vị trí (chỉ số từ đầu / cuối) của cụm `cum` trong danh sách từ; `lan` = lần xuất hiện thứ mấy (1..). */
function timCum(tu: TuTl[], cum: string, lan = 1): { dau: number; cuoi: number } | null {
  const can = cum.split(/\s+/).map(chuanTu).filter(Boolean);
  if (!can.length) return null;
  let gap = 0;
  for (let i = 0; i + can.length <= tu.length; i++) {
    if (can.every((c, k) => chuanTu(tu[i + k].w) === c || (k === can.length - 1 && chuanTu(tu[i + k].w).startsWith(c)))) {
      gap += 1;
      if (gap === lan) return { dau: i, cuoi: i + can.length - 1 };
    }
  }
  return null;
}

/** Từ cuối câu chứa từ i (gặp . ? ! … hoặc khoảng nghỉ ≥ 0,7 s; tối đa 40 từ). */
function cuoiCau(tu: TuTl[], i: number): number {
  for (let k = i; k < tu.length && k < i + 40; k++) {
    if (/[.?!…]["”')]*$/.test(tu[k].w.trim())) return k;
    if (k + 1 < tu.length && tu[k + 1].a - tu[k].b >= 0.7) return k;
  }
  return Math.min(tu.length - 1, i + 39);
}
function dauCau(tu: TuTl[], i: number): number {
  for (let k = i; k > 0 && k > i - 40; k--) {
    if (/[.?!…]["”')]*$/.test(tu[k - 1].w.trim()) || tu[k].a - tu[k - 1].b >= 0.7) return k;
  }
  return Math.max(0, i - 39);
}

/** Lấy cụm trong ngoặc (nếu có) của một vế: "chỗ mình nói 'Docker'" ⇒ "Docker". */
const trongNgoac = (s: string): string | null => /["“”'‘’«»](.+?)["“”'‘’«»]/.exec(s)?.[1] ?? null;

/**
 * Một mốc trên timeline từ chữ (kèm ngữ cảnh). `vai` = 'dau' | 'cuoi' cho biết đang đọc vế trái hay phải của một khoảng
 * (cụm lời ở vế phải ⇒ lấy CUỐI từ; "hết câu" chỉ có nghĩa với vế phải).
 */
export function giaiMoc(v: unknown, n: NguCanhTg, vai: 'dau' | 'cuoi' = 'dau', neo?: { tuChiSo?: number }): KetQuaMoc & { tuChiSo?: number } {
  if (typeof v === 'number') return Number.isFinite(v) ? { t: Math.max(0, Math.min(n.tong, v)), moTa: mmss(v) } : { loi: 'Mốc không hợp lệ.' };
  if (typeof v !== 'string' || !v.trim()) return { loi: 'Thiếu mốc thời gian.' };
  const cum = trongNgoac(v);
  const s = boDauTg(v.replace(/(["“”'‘’«»]).+?(["“”'‘’«»])/g, ' '));
  // Lời nói: "chỗ mình nói 'Docker'", "chữ 'container' thứ 2".
  if (cum) {
    if (!n.tu?.length) return { loi: `Chưa có mốc từng từ để tìm "${cum}" — gọi tao_phu_de cho nguồn rồi thử lại, hoặc nói bằng thời gian (vd "1:05").` };
    const lanM = /\b(?:lan|thu)\s+(\d+|hai|ba|bon|nam|cuoi)\b/.exec(s);
    const lan = lanM ? thuTu(lanM[1]) ?? 1 : 1;
    const x = lan === -1 ? (() => { let cuoi: { dau: number; cuoi: number } | null = null; for (let k = 1; ; k++) { const y = timCum(n.tu!, cum, k); if (!y) return cuoi; cuoi = y; } })() : timCum(n.tu, cum, lan);
    if (!x) return { loi: `Không thấy chữ "${cum}" trong lời của bản dựng${lan > 1 ? ` (lần thứ ${lan})` : ''}.` };
    const i = vai === 'cuoi' ? x.cuoi : x.dau;
    return { t: vai === 'cuoi' ? n.tu[i].b : n.tu[i].a, moTa: `chỗ nói "${cum}" (${mmss(n.tu[x.dau].a)})`, tuChiSo: i };
  }
  if (/^(?:dau|dau video|dau clip|bat dau|tu dau|0)$/.test(s)) return { t: 0, moTa: 'đầu' };
  if (/^(?:cuoi|het|het video|cuoi video|ket thuc|het bai|cuoi cung)$/.test(s)) return { t: n.tong, moTa: 'cuối' };
  if (/^(?:het cau|cuoi cau)$/.test(s)) {
    if (neo?.tuChiSo === undefined || !n.tu?.length) return { loi: '"Hết câu" cần vế đầu là một chỗ nói (vd từ chỗ nói \'Docker\' tới hết câu).' };
    const k = cuoiCau(n.tu, neo.tuChiSo);
    return { t: n.tu[k].b, moTa: `hết câu (${mmss(n.tu[k].b)})` };
  }
  if (/^(?:dau cau)$/.test(s)) {
    if (neo?.tuChiSo === undefined || !n.tu?.length) return { loi: '"Đầu câu" cần một chỗ nói làm mốc.' };
    const k = dauCau(n.tu, neo.tuChiSo);
    return { t: n.tu[k].a, moTa: `đầu câu (${mmss(n.tu[k].a)})` };
  }
  if (/^(?:dau phat|cho dang dung|cho dang xem|dang dung|o day|day|bay gio|hien tai)$/.test(s)) {
    return n.dauPhat === undefined ? { loi: 'Không biết đầu phát đang ở đâu.' } : { t: n.dauPhat, moTa: `đầu phát (${mmss(n.dauPhat)})` };
  }
  // "cảnh thứ 3" / "clip 3" ⇒ đầu (vế trái) hoặc cuối (vế phải) của clip đó.
  const canh = /^(?:canh|clip|doan|shot)\s*(?:thu|so)?\s*(\d+|nhat|mot|hai|ba|bon|tu|nam|sau|bay|tam|chin|muoi|cuoi|cuoi cung)$/.exec(s);
  if (canh) {
    const k = thuTu(canh[1]);
    const N = n.dauClip.length;
    const idx = k === -1 ? N - 1 : (k ?? 0) - 1;
    if (idx < 0 || idx >= N) return { loi: `Bản dựng chỉ có ${N} cảnh (clip).` };
    const a = n.dauClip[idx];
    const b = idx + 1 < N ? n.dauClip[idx + 1] : n.tong;
    return { t: vai === 'cuoi' ? b : a, moTa: `${vai === 'cuoi' ? 'cuối' : 'đầu'} cảnh thứ ${idx + 1}` };
  }
  // "chỗ cắt thứ 2" / "cắt thứ 2".
  const cat = /^(?:cho )?(?:cat|noi|chuyen canh)\s*(?:thu|so)?\s*(\d+|nhat|mot|hai|ba|bon|tu|nam|cuoi)$/.exec(s);
  if (cat) {
    const ds = n.dauClip.slice(1);
    const k = thuTu(cat[1]);
    const idx = k === -1 ? ds.length - 1 : (k ?? 0) - 1;
    if (idx < 0 || idx >= ds.length) return { loi: `Bản dựng có ${ds.length} chỗ cắt${ds.length ? `: ${ds.map(mmss).join(', ')}` : ''}.` };
    return { t: ds[idx], moTa: `chỗ cắt thứ ${idx + 1} (${mmss(ds[idx])})` };
  }
  const g = docGiay(s.replace(/^(?:cho cat|cho noi|cho|canh|doan)\s+(?:luc|o)?\s*/, ''));
  if (g === null) return { loi: `Không hiểu mốc thời gian "${v}". Dùng: 23 · "0:23" · "1:05" · "1p05" · "1 phút 5 giây" · "1m5s" · "cảnh thứ 3" · "chỗ nói 'Docker'".` };
  if (g > n.tong + 0.05) return { loi: `Mốc ${mmss(g)} vượt quá độ dài bản dựng (${mmss(n.tong)}). Thời gian tính trên timeline đang xem, sau các lần cắt.` };
  return { t: g, moTa: mmss(g) };
}

/**
 * Một khoảng trên timeline. Nhận: chuỗi khoảng ("từ 23 tới 32", "cảnh thứ 2", "5 giây đầu", "3s cuối",
 * "từ chỗ nói 'X' tới hết câu", "câu có chữ 'X'") hoặc cặp tu/den (số hoặc chuỗi).
 */
export function giaiKhoang(x: { doan?: unknown; tu?: unknown; den?: unknown }, n: NguCanhTg): KetQuaKhoang {
  let tu = x.tu;
  let den = x.den;
  if (typeof x.doan === 'string' && x.doan.trim() && tu === undefined && den === undefined) {
    const s = boDauTg(x.doan.replace(/(["“”'‘’«»]).+?(["“”'‘’«»])/g, ' "" '));
    // "N giây đầu" / "N giây cuối".
    const dc = /^(?:(?:xoa|cat|bo|cat bo)\s+)?(.+?)\s+(dau|cuoi)(?: video| clip)?$/.exec(s);
    if (dc) {
      const g = docGiay(dc[1]);
      if (g !== null && g > 0) return dc[2] === 'dau' ? { a: 0, b: Math.min(g, n.tong), moTa: `${mmss(g)} đầu` } : { a: Math.max(0, n.tong - g), b: n.tong, moTa: `${mmss(g)} cuối` };
    }
    // "cảnh thứ 2" ⇒ cả clip.
    if (/^(?:(?:xoa|cat|bo)\s+)?(?:canh|clip|doan|shot)\s*(?:thu|so)?\s*\S+$/.test(s)) {
      const lai = s.replace(/^(?:(?:xoa|cat|bo)\s+)?/, '');
      const a = giaiMoc(lai, n, 'dau');
      const b = giaiMoc(lai, n, 'cuoi');
      if ('loi' in a) return a;
      if ('loi' in b) return b;
      return { a: a.t, b: b.t, moTa: a.moTa.replace(/^đầu /, '') };
    }
    // "câu có chữ 'X'" / "cả câu 'X'" ⇒ trọn câu chứa cụm.
    if (/^(?:ca )?cau(?: co chu| co tu| noi)?\s*""$/.test(s) && n.tu?.length) {
      const cum = trongNgoac(x.doan);
      const m = cum ? timCum(n.tu, cum) : null;
      if (!m) return { loi: `Không thấy chữ "${cum}" trong lời của bản dựng.` };
      const a = dauCau(n.tu, m.dau);
      const b = cuoiCau(n.tu, m.cuoi);
      return { a: n.tu[a].a, b: n.tu[b].b, moTa: `câu có "${cum}"` };
    }
    const hai = tachKhoang(x.doan);
    if (!hai) return { loi: `Không hiểu khoảng "${x.doan}". Dùng: "từ 23 tới 32" · "0:23–0:32" · "1p05 đến 1p10" · "cảnh thứ 2" · "5 giây đầu" · "từ chỗ nói 'Docker' tới hết câu".` };
    [tu, den] = hai;
  }
  if (tu === undefined || den === undefined) return { loi: 'Cần cả mốc đầu (tu) và mốc cuối (den), hoặc doan = "từ … tới …".' };
  const a = giaiMoc(tu, n, 'dau');
  if ('loi' in a) return a;
  const b = giaiMoc(den, n, 'cuoi', { tuChiSo: a.tuChiSo });
  if ('loi' in b) return b;
  if (b.t - a.t < 0.05) return { loi: `Mốc cuối (${mmss(b.t)}) phải sau mốc đầu (${mmss(a.t)}).` };
  return { a: a.t, b: Math.min(n.tong, b.t), moTa: `${a.moTa} → ${b.moTa}` };
}
