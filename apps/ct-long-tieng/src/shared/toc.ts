/**
 * Tốc độ clip + đường cong (speed ramp) — hàm thuần, có test. Một clip có tốc độ gốc `toc` (0,1–8) nhân với hình
 * dạng đường cong theo vị trí trong khúc nguồn. Đường cong được rời rạc hoá thành các đoạn tốc độ không đổi: xem
 * trước (playbackRate) và bản xuất (setpts/atempo từng đoạn) dùng CHUNG bảng này nên khớp nhau từng khung.
 *
 * J7 (16/12/2026):
 *  - Đường cong TỰ CHỈNH `diemToc` [[u, hệ số]…] (u = vị trí 0..1 theo thứ tự PHÁT, hệ số 0,1..8 nhân với `toc`), nội suy
 *    Hermite đơn điệu (= bezier với tay nắm tự động, không vọt quá điểm) trên thang log2 — kiểu "Speed Ramp" CapCut/Premiere.
 *  - `cuaSo` [u0, u1] = clip là MỘT KHÚC của đường cong mẹ (sau khi tách / cắt bớt): lưới đoạn tính theo toạ độ của mẹ ⇒
 *    hai nửa cộng lại đúng bằng clip cũ, đường cong không bị "là phẳng" như trước.
 *  - `nguoc` = chạy ngược: thứ tự phát đi từ b về a (giây nguồn GIẢM). Các hàm ở đây vẫn nói bằng giây NGUỒN thật.
 *  - `dongBang` = đóng băng khung: khung tại giây nguồn `a` đứng yên `dongBang` giây.
 */
export type DuongCong = 'deu' | 'tang' | 'giam' | 'montage' | 'hero' | 'bullet' | 'nhay-vao' | 'nhay-ra' | 'jump-cut' | 'flash-vao' | 'flash-ra';

export const TEN_DUONG_CONG: Record<DuongCong, string> = {
  deu: 'Đều', tang: 'Chậm → nhanh', giam: 'Nhanh → chậm', montage: 'Montage (nhanh–chậm–nhanh)',
  hero: 'Hero (chậm ở giữa)', bullet: 'Bullet time', 'nhay-vao': 'Lướt vào', 'nhay-ra': 'Lướt ra',
  'jump-cut': 'Jump Cut (vụt nhanh giữa clip)', 'flash-vao': 'Flash in (vụt vào rồi chậm)', 'flash-ra': 'Flash out (chậm rồi vụt ra)',
};

/** Điểm đường cong [u 0..1, hệ số tốc độ]. */
export type DiemToc = [number, number];

/** Preset mới (J7) khai bằng điểm — cùng đường nội suy với đường cong tự chỉnh. */
const DIEM_PRESET: Partial<Record<DuongCong, DiemToc[]>> = {
  'jump-cut': [[0, 1], [0.36, 1], [0.5, 5], [0.64, 1], [1, 1]],
  'flash-vao': [[0, 6], [0.22, 2.2], [0.45, 0.45], [0.72, 0.8], [1, 1]],
  'flash-ra': [[0, 1], [0.28, 0.8], [0.55, 0.45], [0.78, 2.2], [1, 6]],
};

const HINH: Record<DuongCong, (u: number) => number> = {
  deu: () => 1,
  tang: (u) => 0.4 + 2.2 * u * u,
  giam: (u) => 0.4 + 2.2 * (1 - u) * (1 - u),
  montage: (u) => 0.35 + 2.6 * (2 * u - 1) ** 2,
  hero: (u) => 1.4 - 1.1 * Math.exp(-(((u - 0.5) / 0.18) ** 2)),
  bullet: (u) => 1.6 - 1.45 * Math.exp(-(((u - 0.5) / 0.22) ** 2)),
  'nhay-vao': (u) => 1 + 3 * Math.max(0, 1 - u / 0.3) ** 2,
  'nhay-ra': (u) => 1 + 3 * Math.max(0, (u - 0.7) / 0.3) ** 2,
  'jump-cut': (u) => noiSuyDiem(DIEM_PRESET['jump-cut']!, u),
  'flash-vao': (u) => noiSuyDiem(DIEM_PRESET['flash-vao']!, u),
  'flash-ra': (u) => noiSuyDiem(DIEM_PRESET['flash-ra']!, u),
};

/** Preset cũ (trước J7) giữ 12 đoạn để bản dựng cũ xuất ra y hệt; preset mới + đường tự chỉnh dùng 24 đoạn (mịn hơn). */
export const BUOC_CONG = 12;
export const BUOC_CONG_MIN = 24;
const PRESET_CU = new Set<DuongCong>(['tang', 'giam', 'montage', 'hero', 'bullet', 'nhay-vao', 'nhay-ra']);
export const TOC_MIN = 0.1;
export const TOC_MAX = 8;
/** Đóng băng khung dài tối đa (giây). */
export const DONG_BANG_MAX = 30;

/** Tiếng khi đổi tốc độ: giữ (giữ cao độ — atempo nối tiếp / rubberband), tắt đoạn đổi nhanh, tắt hẳn. */
export type TiengToc = 'giu' | 'tat-nhanh' | 'tat';

export interface CoToc {
  a: number; b: number; toc?: number; duongCong?: DuongCong; diemToc?: DiemToc[]; cuaSo?: [number, number];
  nguoc?: unknown; dongBang?: number; tiengToc?: TiengToc;
}
/** Đoạn tốc độ không đổi theo thứ tự PHÁT: a = giây nguồn lúc bắt đầu đoạn, b = lúc hết (clip ngược ⇒ a > b). */
export interface BuocToc { a: number; b: number; v: number; cam?: boolean }

const kep = (v: number) => Math.max(TOC_MIN, Math.min(TOC_MAX, v));

/** Chuẩn hoá điểm đường cong: u tăng dần trong [0, 1], hệ số kẹp 0,1..8, có điểm ở 0 và 1, tối đa 16 điểm. */
export function chuanHoaDiemToc(v: unknown): DiemToc[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const ds = v.filter((p): p is [number, number] => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map(([u, s]) => [Math.max(0, Math.min(1, u)), Math.round(kep(s) * 1000) / 1000] as DiemToc)
    .sort((p, q) => p[0] - q[0])
    .filter((p, i, a) => i === 0 || p[0] - a[i - 1][0] > 0.005)
    .slice(0, 16);
  if (ds.length < 2) return undefined;
  if (ds[0][0] > 0) ds.unshift([0, ds[0][1]]);
  if (ds[ds.length - 1][0] < 1) ds.push([1, ds[ds.length - 1][1]]);
  return ds;
}

/**
 * Nội suy Hermite đơn điệu (Fritsch–Carlson) trên y = log2(hệ số): mượt như bezier, không vọt quá giá trị các điểm
 * (đường cong không bao giờ vượt 8× hay dưới 0,1× giữa hai điểm hợp lệ). Trình chỉnh vẽ ĐÚNG đường này.
 */
export function noiSuyDiem(diem: DiemToc[], u: number): number {
  const n = diem.length;
  if (n === 0) return 1;
  if (n === 1 || u <= diem[0][0]) return diem[0][1];
  if (u >= diem[n - 1][0]) return diem[n - 1][1];
  const x = diem.map((p) => p[0]);
  const y = diem.map((p) => Math.log2(p[1]));
  const d: number[] = [];
  for (let i = 0; i < n - 1; i += 1) d.push((y[i + 1] - y[i]) / Math.max(1e-9, x[i + 1] - x[i]));
  const m: number[] = [d[0]];
  for (let i = 1; i < n - 1; i += 1) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i += 1) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  let k = 0;
  while (k < n - 2 && u > x[k + 1]) k += 1;
  const h = x[k + 1] - x[k];
  const t = (u - x[k]) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  const yy = (2 * t3 - 3 * t2 + 1) * y[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * y[k + 1] + (t3 - t2) * h * m[k + 1];
  return 2 ** yy;
}

/** Hình dạng đường cong của clip (hệ số theo u của đường cong MẸ) — null = tốc độ đều. */
function hinhCua(c: CoToc): ((u: number) => number) | null {
  if (c.diemToc && c.diemToc.length >= 2) { const ds = c.diemToc; return (u) => noiSuyDiem(ds, u); }
  if (c.duongCong && c.duongCong !== 'deu') return HINH[c.duongCong] ?? null;
  return null;
}

/** Clip có đổi tốc độ không (đều ≠ 1 hoặc có đường cong). */
export const coDoiToc = (c: CoToc): boolean => !c.dongBang && ((c.toc ?? 1) !== 1 || !!hinhCua(c));
/** Clip có đường cong không. */
export const coDuongCong = (c: CoToc): boolean => !!hinhCua(c);

/** Điểm đại diện của một preset (để trình chỉnh mở preset ra thành điểm kéo được). */
export function diemCuaPreset(p: DuongCong): DiemToc[] {
  if (DIEM_PRESET[p]) return DIEM_PRESET[p]!.map((x) => [x[0], x[1]] as DiemToc);
  const h = HINH[p] ?? HINH.deu;
  return [0, 0.15, 0.32, 0.5, 0.68, 0.85, 1].map((u) => [u, Math.round(kep(h(u)) * 1000) / 1000] as DiemToc);
}

/** Đoạn tốc độ theo vị trí PHÁT p (giây nguồn kể từ đầu phát, 0..b−a). */
function buocPhat(c: CoToc): Array<{ pa: number; pb: number; v: number }> {
  const goc = kep(c.toc ?? 1);
  const L = Math.max(0, c.b - c.a);
  const hinh = hinhCua(c);
  if (!hinh) return [{ pa: 0, pb: L, v: goc }];
  const N = c.diemToc ? BUOC_CONG_MIN : c.duongCong && PRESET_CU.has(c.duongCong) ? BUOC_CONG : BUOC_CONG_MIN;
  const [u0, u1] = c.cuaSo ?? [0, 1];
  const P = L / Math.max(1e-9, u1 - u0);
  const ra: Array<{ pa: number; pb: number; v: number }> = [];
  for (let k = Math.max(0, Math.floor(u0 * N + 1e-9)); k < N && k / N < u1 - 1e-9; k += 1) {
    const ua = Math.max(u0, k / N);
    const ub = Math.min(u1, (k + 1) / N);
    if (ub - ua < 1e-9) continue;
    const v = kep(Math.round(goc * hinh((k + 0.5) / N) * 1000) / 1000);
    ra.push({ pa: (ua - u0) * P, pb: (ub - u0) * P, v });
  }
  if (!ra.length) return [{ pa: 0, pb: L, v: goc }];
  ra[ra.length - 1].pb = L;
  return ra;
}

/** Đoạn bị tắt tiếng khi `tiengToc = 'tat-nhanh'`: quá nhanh / quá chậm (ngoài 0,5–2×) hoặc vừa đổi tốc độ gắt (> 1,5×). */
function danhDauCam(ds: Array<{ v: number; cam?: boolean }>, che: TiengToc | undefined): void {
  if (che === 'tat') { for (const x of ds) x.cam = true; return; }
  if (che !== 'tat-nhanh') return;
  const vs = ds.map((x) => x.v);
  ds.forEach((x, i) => {
    const gat = (j: number) => j >= 0 && j < vs.length && Math.abs(Math.log2(vs[j] / x.v)) > Math.log2(1.5);
    if (x.v < 0.5 || x.v > 2 || gat(i - 1) || gat(i + 1)) x.cam = true;
  });
}

/** Bảng đoạn tốc độ không đổi của clip (giây nguồn, thứ tự PHÁT). Không đổi tốc độ ⇒ một đoạn. */
export function buocToc(c: CoToc): BuocToc[] {
  if (c.dongBang) return [{ a: c.a, b: c.a, v: 1 }];
  const ng = !!c.nguoc;
  const ra: BuocToc[] = buocPhat(c).map((x) => (ng ? { a: c.b - x.pa, b: c.b - x.pb, v: x.v } : { a: c.a + x.pa, b: c.a + x.pb, v: x.v }));
  danhDauCam(ra, c.tiengToc);
  return ra;
}

/** Thời lượng clip trên timeline (giây dựng). */
export function daiDung(c: CoToc): number {
  if (c.dongBang) return c.dongBang;
  if (!coDoiToc(c)) return c.b - c.a;
  return buocPhat(c).reduce((s, x) => s + (x.pb - x.pa) / x.v, 0);
}

/** Giây nguồn ⇒ vị trí phát p (0..b−a). */
const viTriPhat = (c: CoToc, s: number) => Math.max(0, Math.min(c.b - c.a, c.nguoc ? c.b - s : s - c.a));
const nguonCuaP = (c: CoToc, p: number) => (c.nguoc ? c.b - p : c.a + p);

/** Giây dựng tính từ đầu clip ⇒ giây nguồn. */
export function nguonTai(c: CoToc, tn: number): number {
  if (c.dongBang) return c.a;
  let T = 0;
  for (const x of buocPhat(c)) {
    const d = (x.pb - x.pa) / x.v;
    if (tn < T + d) return nguonCuaP(c, x.pa + Math.max(0, tn - T) * x.v);
    T += d;
  }
  return nguonCuaP(c, c.b - c.a);
}

/** Giây nguồn ⇒ giây dựng tính từ đầu clip. */
export function dungTai(c: CoToc, s: number): number {
  if (c.dongBang) return 0;
  const p = viTriPhat(c, s);
  let T = 0;
  for (const x of buocPhat(c)) {
    if (p < x.pb) return T + Math.max(0, p - x.pa) / x.v;
    T += (x.pb - x.pa) / x.v;
  }
  return T;
}

/** Tốc độ phát tại giây nguồn `s` (cho playbackRate khi xem trước). */
export function tocTai(c: CoToc, s: number): number {
  if (c.dongBang) return 1;
  const p = viTriPhat(c, s);
  const ds = buocPhat(c);
  for (const x of ds) if (p < x.pb) return x.v;
  return ds[ds.length - 1].v;
}

/** Tiếng có bị tắt ở giây nguồn `s` không (tiengToc 'tat-nhanh' / 'tat') — xem trước dùng đúng bảng của bản xuất. */
export function camTai(c: CoToc, s: number): boolean {
  if (!c.tiengToc || c.tiengToc === 'giu') return false;
  const p = viTriPhat(c, s);
  const ds = buocToc(c);
  const ph = buocPhat(c);
  for (let i = 0; i < ph.length; i += 1) if (p < ph[i].pb) return !!ds[i].cam;
  return !!ds[ds.length - 1]?.cam;
}

/** u (toạ độ đường cong MẸ) của giây nguồn s trong clip. */
function uCua(c: CoToc, s: number): number {
  const [u0, u1] = c.cuaSo ?? [0, 1];
  const L = Math.max(1e-9, c.b - c.a);
  return u0 + (viTriPhat(c, s) / L) * (u1 - u0);
}

/**
 * Khúc con của clip từ giây nguồn `s1` (lúc BẮT ĐẦU phát khúc) tới `s2` (lúc hết) — giữ nguyên đường cong (qua `cuaSo`)
 * và chiều chạy ⇒ thời lượng các khúc cộng lại đúng bằng clip gốc. Trả các trường a/b/cuaSo cần ghi đè.
 */
export function catKhuc<T extends CoToc>(c: T, s1: number, s2: number): T {
  const k = { ...c, a: Math.min(s1, s2), b: Math.max(s1, s2) } as T;
  if (c.dongBang) return k;
  if (hinhCua(c)) {
    const u1 = uCua(c, s1);
    const u2 = uCua(c, s2);
    if (u1 <= 1e-9 && u2 >= 1 - 1e-9) delete k.cuaSo;
    else k.cuaSo = [u1, u2];
  } else delete k.cuaSo;
  return k;
}

/** Giây nguồn lúc clip bắt đầu / kết thúc phát. */
export const dauPhat = (c: CoToc): number => (c.nguoc && !c.dongBang ? c.b : c.a);
export const cuoiPhat = (c: CoToc): number => (c.dongBang ? c.a : c.nguoc ? c.a : c.b);

/** Hệ số tốc độ (chưa nhân toc) của đường cong tại u (0..1 theo clip đang thấy) — để vẽ trình chỉnh. */
export function heSoTai(c: CoToc, u: number): number {
  const h = hinhCua(c);
  if (!h) return 1;
  const [u0, u1] = c.cuaSo ?? [0, 1];
  return kep(h(u0 + u * (u1 - u0)));
}

/** Toc gốc cần đặt để clip (đường cong `c`) dài đúng `dai` giây dựng — "giữ thời lượng" khi áp preset. */
export function tocGiuDai(c: CoToc, dai: number): number {
  const d1 = daiDung({ ...c, toc: 1 });
  return kep(Math.round((d1 / Math.max(0.05, dai)) * 1000) / 1000);
}
