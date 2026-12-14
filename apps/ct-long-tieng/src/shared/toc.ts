/**
 * Tốc độ clip + đường cong (speed ramp) — hàm thuần, có test. Một clip có tốc độ gốc `toc` (0,1–8) nhân với hình
 * dạng đường cong theo vị trí trong khúc nguồn. Đường cong được rời rạc hoá thành BUOC đoạn tốc độ không đổi: xem
 * trước (playbackRate) và bản xuất (setpts/atempo từng đoạn) dùng CHUNG bảng này nên khớp nhau từng khung.
 */
export type DuongCong = 'deu' | 'tang' | 'giam' | 'montage' | 'hero' | 'bullet' | 'nhay-vao' | 'nhay-ra';

export const TEN_DUONG_CONG: Record<DuongCong, string> = {
  deu: 'Đều', tang: 'Chậm → nhanh', giam: 'Nhanh → chậm', montage: 'Montage (nhanh–chậm–nhanh)',
  hero: 'Hero (chậm ở giữa)', bullet: 'Bullet time', 'nhay-vao': 'Lướt vào', 'nhay-ra': 'Lướt ra',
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
};

export const BUOC_CONG = 12;
export const TOC_MIN = 0.1;
export const TOC_MAX = 8;

export interface CoToc { a: number; b: number; toc?: number; duongCong?: DuongCong }
export interface BuocToc { a: number; b: number; v: number }

/** Bảng đoạn tốc độ không đổi của clip (giây nguồn). Không đổi tốc độ ⇒ một đoạn v = 1. */
export function buocToc(c: CoToc): BuocToc[] {
  const goc = Math.max(TOC_MIN, Math.min(TOC_MAX, c.toc ?? 1));
  const hinh = HINH[c.duongCong ?? 'deu'] ?? HINH.deu;
  if (!c.duongCong || c.duongCong === 'deu') return [{ a: c.a, b: c.b, v: goc }];
  const ra: BuocToc[] = [];
  const L = c.b - c.a;
  for (let i = 0; i < BUOC_CONG; i += 1) {
    const u = (i + 0.5) / BUOC_CONG;
    const v = Math.max(TOC_MIN, Math.min(TOC_MAX, Math.round(goc * hinh(u) * 1000) / 1000));
    ra.push({ a: c.a + (L * i) / BUOC_CONG, b: c.a + (L * (i + 1)) / BUOC_CONG, v });
  }
  return ra;
}

/** Thời lượng clip trên timeline (giây dựng). */
export function daiDung(c: CoToc): number {
  if ((c.toc ?? 1) === 1 && (!c.duongCong || c.duongCong === 'deu')) return c.b - c.a;
  return buocToc(c).reduce((s, x) => s + (x.b - x.a) / x.v, 0);
}

/** Giây dựng tính từ đầu clip ⇒ giây nguồn. */
export function nguonTai(c: CoToc, tn: number): number {
  let T = 0;
  for (const x of buocToc(c)) {
    const d = (x.b - x.a) / x.v;
    if (tn < T + d) return x.a + Math.max(0, tn - T) * x.v;
    T += d;
  }
  return c.b;
}

/** Giây nguồn ⇒ giây dựng tính từ đầu clip. */
export function dungTai(c: CoToc, s: number): number {
  let T = 0;
  for (const x of buocToc(c)) {
    if (s < x.b) return T + Math.max(0, s - x.a) / x.v;
    T += (x.b - x.a) / x.v;
  }
  return T;
}

/** Tốc độ phát tại giây nguồn `s` (cho playbackRate khi xem trước). */
export function tocTai(c: CoToc, s: number): number {
  for (const x of buocToc(c)) if (s < x.b) return x.v;
  const ds = buocToc(c);
  return ds[ds.length - 1].v;
}
