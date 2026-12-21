/**
 * MULTICAM (J1) — dựng nhiều góc máy kiểu Final Cut / Premiere trên mô hình dự án SẴN CÓ, không thêm rãnh mới:
 *
 *   • Góc 1 = nguồn đang nằm trên rãnh chính (thường là video chính ''). Rãnh chính giữ nguyên — cắt lặng, đổi thứ tự,
 *     cắt bớt… như mọi khi.
 *   • Góc 2..4 = mục thư viện khác, đã khớp giờ theo SÓNG ÂM (I4, `shared/dongBo.ts`): t_góc = lech + toc · t_góc1.
 *   • Điểm chuyển góc `cat` = {t: giây NGUỒN của góc 1, goc: 1..4} ⇒ bám theo NỘI DUNG: cắt bớt rãnh chính sau đó, điểm
 *     chuyển vẫn đúng câu nói đó (như clip multicam lồng trong Premiere).
 *   • Khi xem trước và khi xuất, `videoPhuMulticam` trải các đoạn góc ≠ 1 thành VIDEO PHỦ phủ kín khung đúng giờ (tiếng
 *     tắt) ⇒ đi chung đường xuất với B-roll (`lenhXuat.ts`), xem trước dùng đúng các đoạn đó ⇒ xem trước = bản xuất.
 *   • Tiếng: luôn là nguồn tiếng chính — qua `tiengThay` của góc 1 (mic rời hoặc tiếng của một góc), hoặc tiếng camera góc
 *     1 nếu không chọn — nên đổi góc không bao giờ làm nhảy tiếng.
 * Hàm THUẦN (không DOM / Node), có test `multicam.test.ts`.
 */
import type { Clip, DuAn, VideoPhu } from './duAn';
import { batDauClip, viTriTrongChuoi } from './chuoi';

export const SO_GOC_TOI_DA = 4;
/** Hai điểm chuyển gần hơn chừng này (giây) ⇒ giữ điểm sau (bấm phím đúp / kéo chồng). */
const KHOANG_TOI_THIEU = 1 / 60;
/** Trôi nhịp đáng kể ⇒ chia đoạn ≤ 30 s, mỗi đoạn neo lại giờ ở giữa (sai ≤ 15 s × trôi). */
const BUOC_TROI = 30;

export interface GocMay {
  /** '' = video chính của mục đang dựng; khác = mã mục thư viện. */
  nguon: string;
  /** t_góc = lech + toc · t_góc1 (góc 1: 0 / 1). */
  lech: number;
  toc: number;
  /** Độ tin cậy đồng bộ 0..1 (để hiện; góc 1 không có). */
  tinCay?: number;
  /** Độ dài tệp của góc (giây) — đoạn góc chưa ghi / đã tắt máy thì hiện góc 1. */
  dai?: number;
}

export interface DiemCat { t: number; goc: number }

export interface Multicam {
  goc: GocMay[];
  /** Từ giây nguồn t (góc 1) trở đi dùng góc `goc` (1-based); trước điểm đầu = góc 1. Đã sắp, không thừa. */
  cat: DiemCat[];
  /** Mục làm tiếng chính (để hiện + gỡ cùng multicam); null = tiếng camera góc 1. Tiếng thật nằm ở `tiengThay`. */
  tieng: string | null;
  /**
   * MCVUA — cách vừa khung của góc 2..4 khi tỉ lệ khác khung xuất. THIẾU = 'cat-phu' (cắt phủ giữa, như mọi bản trước) —
   * dự án cũ và multicam mới tạo đều KHÔNG ghi trường này; chỉ có khi người dùng chọn. 'giong-goc-1' = theo `xuat.cachVua`.
   */
  vuaGoc?: 'cat-phu' | 'giong-goc-1';
}

const laSo = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const laNguon = (v: unknown): v is string => typeof v === 'string' && v.length <= 255 && !/[\\/\u0000]/.test(v) && v !== '.' && v !== '..';

/** Sắp + bỏ điểm thừa (cùng góc với đoạn trước, quá sát nhau, góc ngoài 1..n). */
export function chuanHoaCat(ds: unknown, soGoc: number): DiemCat[] {
  const vao = (Array.isArray(ds) ? ds.slice(0, 5000) : []).flatMap((x) => {
    const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
    const g = Math.round(Number(o.goc));
    return laSo(o.t) && o.t >= 0 && g >= 1 && g <= soGoc ? [{ t: Math.round(o.t * 1e4) / 1e4, goc: g }] : [];
  });
  // Sắp ổn định: hai điểm cùng t ⇒ điểm đến SAU trong danh sách thắng.
  const sap = vao.map((x, i) => ({ ...x, i })).sort((a, b) => a.t - b.t || a.i - b.i);
  const ra: DiemCat[] = [];
  for (const x of sap) {
    while (ra.length && x.t - ra[ra.length - 1].t < KHOANG_TOI_THIEU) ra.pop();
    const truoc = ra.length ? ra[ra.length - 1].goc : 1;
    if (x.goc !== truoc) ra.push({ t: x.t, goc: x.goc });
  }
  return ra;
}

export function chuanHoaMulticam(v: unknown): Multicam | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  const goc: GocMay[] = [];
  for (const x of Array.isArray(o.goc) ? o.goc : []) {
    if (goc.length >= SO_GOC_TOI_DA || !x || typeof x !== 'object') continue;
    const g = x as Record<string, unknown>;
    if (!laNguon(g.nguon) || goc.some((y) => y.nguon === g.nguon)) continue;
    const dau = goc.length === 0;
    goc.push({
      nguon: g.nguon,
      lech: dau || !laSo(g.lech) ? 0 : Math.max(-3600, Math.min(3600, g.lech)),
      toc: dau || !laSo(g.toc) ? 1 : Math.max(0.98, Math.min(1.02, g.toc)),
      ...(!dau && laSo(g.tinCay) ? { tinCay: Math.max(0, Math.min(1, g.tinCay)) } : {}),
      ...(laSo(g.dai) && g.dai > 0 ? { dai: g.dai } : {}),
    });
  }
  if (goc.length < 2) return undefined;
  return {
    goc, cat: chuanHoaCat(o.cat, goc.length), tieng: laNguon(o.tieng) && o.tieng !== goc[0].nguon ? o.tieng : null,
    // Chỉ giữ khi có SẴN trong dự án (không tự thêm vào dự án cũ).
    ...(o.vuaGoc === 'cat-phu' || o.vuaGoc === 'giong-goc-1' ? { vuaGoc: o.vuaGoc } : {}),
  };
}

/** Góc (1-based) đang dùng ở giây nguồn s của góc 1. */
export function gocTai(m: Pick<Multicam, 'cat'>, s: number): number {
  let g = 1;
  for (const c of m.cat) { if (c.t <= s + 1e-9) g = c.goc; else break; }
  return g;
}

/** Clip của góc 1 mà multicam đổi góc được: đúng nguồn, tốc độ 1 (video phủ không đổi tốc độ). */
const clipDung = (c: Clip, ref: string) => c.nguon === ref && (c.toc ?? 1) === 1 && !c.duongCong;

/** Một đoạn trên timeline: [T0, T1) giây dựng của clip thứ i, giây nguồn góc 1 [s0, s1), dùng góc `goc`. */
export interface DoanGoc { T0: number; T1: number; s0: number; s1: number; goc: number; i: number }

/** Trải multicam lên timeline: mọi đoạn (kể cả góc 1) trên các clip của góc 1. Không có multicam ⇒ []. */
export function doanMulticam(d: Pick<DuAn, 'chuoi' | 'multicam'>): DoanGoc[] {
  const m = d.multicam;
  if (!m || m.goc.length < 2) return [];
  const ref = m.goc[0].nguon;
  const bd = batDauClip(d.chuoi);
  const ra: DoanGoc[] = [];
  d.chuoi.forEach((c, i) => {
    if (!clipDung(c, ref)) return;
    let s = c.a;
    while (s < c.b - 1e-6) {
      const g = gocTai(m, s);
      const ke = m.cat.find((x) => x.t > s + 1e-9);
      const e = Math.min(c.b, ke ? ke.t : Infinity);
      ra.push({ T0: bd[i] + (s - c.a), T1: bd[i] + (e - c.a), s0: s, s1: e, goc: g, i });
      s = e;
    }
  });
  return ra;
}

/** Giây của góc `goc` (1-based) ứng với giây nguồn s của góc 1. */
export const giayGoc = (m: Multicam, goc: number, s: number): number => { const g = m.goc[goc - 1]; return g ? g.lech + g.toc * s : s; };

/**
 * Các đoạn góc 2..4 ⇒ VIDEO PHỦ phủ kín khung (tiếng tắt), đúng đường xuất của B-roll. Đoạn góc chưa ghi (trước khi bấm
 * máy / sau khi tắt) bị xén ⇒ chỗ đó hiện góc 1. Nằm DƯỚI video phủ người dùng tự thêm (xuất trước trong danh sách).
 */
/** Góc multicam trải thành video phủ + id clip góc 1 nó thay hình (KBMC: Ken Burns của clip đó áp lên cả góc). Không lưu vào dự án. */
export type VideoPhuGoc = VideoPhu & { clipGoc1: string };

export function videoPhuMulticam(d: Pick<DuAn, 'chuoi' | 'multicam'>): VideoPhuGoc[] {
  const m = d.multicam;
  if (!m) return [];
  const ra: VideoPhuGoc[] = [];
  for (const x of doanMulticam(d)) {
    if (x.goc === 1) continue;
    const g = m.goc[x.goc - 1];
    if (!g) continue;
    const buoc = Math.abs(g.toc - 1) > 5e-5 ? BUOC_TROI : Infinity;
    for (let s = x.s0; s < x.s1 - 1e-6; s += buoc) {
      let aa = s;
      let bb = Math.min(x.s1, s + buoc);
      // Kẹp theo phần góc này có ghi.
      if (g.lech + g.toc * aa < 0) aa = -g.lech / g.toc;
      if (g.dai !== undefined && g.lech + g.toc * bb > g.dai) bb = (g.dai - g.lech) / g.toc;
      if (bb - aa < 1 / 120) continue;
      // Neo ở GIỮA đoạn (trôi nhịp ⇒ sai hai đầu ≤ nửa đoạn × trôi).
      const dauB = g.lech + g.toc * ((aa + bb) / 2) - (bb - aa) / 2;
      const a = Math.max(0, dauB);
      ra.push({
        id: `mc${ra.length + 1}`, ten: `Góc ${x.goc}`, nguon: g.nguon, a, b: a + (bb - aa), batDau: x.T0 + (aa - x.s0),
        vua: 'phu', x: 0.5, y: 0.5, rong: 1, bo: 0, amLuong: 0, khoaMau: null, an: false, clipGoc1: d.chuoi[x.i].id,
      });
    }
  }
  return ra;
}

/** Giây dựng T ⇒ giây nguồn góc 1 (null nếu T không nằm trên clip góc 1 đổi góc được). */
export function nguonGoc1Tai(d: Pick<DuAn, 'chuoi' | 'multicam'>, T: number): number | null {
  const m = d.multicam;
  if (!m) return null;
  const vt = viTriTrongChuoi(d.chuoi, T);
  if (!vt) return null;
  return clipDung(d.chuoi[vt.i], m.goc[0].nguon) ? vt.tn : null;
}

/** Chuyển sang góc `goc` từ giây nguồn s (tới điểm chuyển kế, như bấm phím lúc đang phát). */
export function chenCat(m: Multicam, s: number, goc: number): DiemCat[] {
  return chuanHoaCat([...m.cat, { t: s, goc }], m.goc.length);
}

/** Đổi góc của CẢ ĐOẠN chứa giây nguồn s (đứng trên đoạn rồi bấm phím / bấm ô lưới khi dừng). */
export function doiGocDoan(m: Multicam, s: number, goc: number): DiemCat[] {
  let k = -1;
  m.cat.forEach((c, i) => { if (c.t <= s + 1e-9) k = i; });
  const ds = m.cat.map((c, i) => (i === k ? { ...c, goc } : c));
  return chuanHoaCat(k < 0 ? [{ t: 0, goc }, ...ds] : ds, m.goc.length);
}

/** Đặt góc cho khoảng nguồn [s0, s1) — sau s1 trả về góc cũ ở đó. */
export function datGocKhoang(m: Multicam, s0: number, s1: number, goc: number): DiemCat[] {
  const sau = gocTai(m, s1);
  return chuanHoaCat([...m.cat.filter((c) => c.t < s0 || c.t > s1), { t: s0, goc }, { t: s1, goc: sau }], m.goc.length);
}

/** Dời điểm chuyển ở giây nguồn `tu` tới `den` (kẹp giữa hai điểm kề để không đảo thứ tự). */
export function doiCat(m: Multicam, tu: number, den: number): DiemCat[] {
  const i = m.cat.findIndex((c) => Math.abs(c.t - tu) < 1e-4);
  if (i < 0) return m.cat;
  const lo = (i > 0 ? m.cat[i - 1].t : 0) + KHOANG_TOI_THIEU * 2;
  const hi = (i < m.cat.length - 1 ? m.cat[i + 1].t : Infinity) - KHOANG_TOI_THIEU * 2;
  const t = Math.max(lo, Math.min(hi, den));
  return chuanHoaCat(m.cat.map((c, j) => (j === i ? { ...c, t } : c)), m.goc.length);
}

/**
 * Danh sách {t (giây DỰNG), goc} ⇒ điểm chuyển theo giây nguồn góc 1 (thay toàn bộ, hoặc chèn thêm). Mốc rơi vào clip
 * không phải góc 1 thì bỏ (trả trong `boQua`).
 */
export function catTuDung(d: Pick<DuAn, 'chuoi' | 'multicam'>, ds: Array<{ t: number; goc: number }>, thay: boolean): { cat: DiemCat[]; boQua: number[] } {
  const m = d.multicam;
  if (!m) return { cat: [], boQua: ds.map((x) => x.t) };
  const boQua: number[] = [];
  const moi: DiemCat[] = [];
  const sap = [...ds].filter((x) => laSo(x.t)).sort((a, b) => a.t - b.t);
  sap.forEach((x, k) => {
    const s = nguonGoc1Tai(d, x.t);
    if (s === null) { boQua.push(x.t); return; }
    moi.push({ t: s, goc: x.goc });
    // Đoạn kéo qua chỗ nối sang clip khác (cắt lặng…) ⇒ giữ góc ở đầu clip kế (nguồn nhảy, không liền mạch).
    const ke = sap[k + 1];
    const bd = batDauClip(d.chuoi);
    const vt = viTriTrongChuoi(d.chuoi, x.t);
    if (!vt) return;
    for (let i = vt.i + 1; i < d.chuoi.length && (!ke || bd[i] < ke.t - 1e-6); i += 1) {
      if (clipDung(d.chuoi[i], m.goc[0].nguon)) moi.push({ t: d.chuoi[i].a, goc: x.goc });
    }
  });
  if (thay) {
    // Thay toàn bộ: điểm đầu của mỗi clip góc 1 trước mốc đầu tiên = góc 1.
    const dau = sap.length ? sap[0].t : Infinity;
    const bd = batDauClip(d.chuoi);
    const lot = d.chuoi.flatMap((c, i) => (clipDung(c, m.goc[0].nguon) && bd[i] < dau - 1e-6 ? [{ t: c.a, goc: 1 }] : []));
    return { cat: chuanHoaCat([...lot, ...moi], m.goc.length), boQua };
  }
  return { cat: chuanHoaCat([...m.cat, ...moi], m.goc.length), boQua };
}

/**
 * TỰ CHỌN GÓC theo người đang nói: mỗi góc có tiếng của chính camera đó (gần người nào thì người đó to nhất). `song[k]` =
 * đỉnh biên độ 0..255 của tiếng góc k+1, `tocDo` mẫu/giây, theo giây CỦA GÓC ĐÓ. Trên khoảng nguồn [s0, s1] của góc 1:
 * mỗi cửa sổ `cua` s đo độ to (dB) từng góc, trừ trung vị riêng của góc (khử chênh độ nhạy mic), chọn góc to nhất;
 * đổi góc chỉ khi góc mới hơn ≥ `treDb` dB và đã giữ góc cũ ≥ `giu` s (không giật liên tục). Cả cửa sổ lặng ⇒ giữ góc.
 */
export function tuDongChonGoc(
  m: Multicam, song: Array<{ tocDo: number; du: Uint8Array } | null>, khoang: Array<[number, number]>,
  tuy: { cua?: number; giu?: number; treDb?: number } = {},
): DiemCat[] {
  const cua = tuy.cua ?? 0.5;
  const giu = tuy.giu ?? 2;
  const tre = tuy.treDb ?? 3;
  const doTai = (k: number, s: number): number | null => {
    const sg = song[k];
    if (!sg) return null;
    const a = giayGoc(m, k + 1, s);
    const i0 = Math.max(0, Math.floor(a * sg.tocDo));
    const i1 = Math.min(sg.du.length, Math.ceil((a + cua) * sg.tocDo));
    if (i1 <= i0) return null;
    let e = 0;
    for (let i = i0; i < i1; i += 1) e += (sg.du[i] / 255) ** 2;
    return 10 * Math.log10(e / (i1 - i0) + 1e-6);
  };
  const ds: Array<{ s: number; db: Array<number | null> }> = [];
  for (const [s0, s1] of khoang) for (let s = s0; s < s1 - 1e-6; s += cua) ds.push({ s, db: m.goc.map((_, k) => doTai(k, s)) });
  if (!ds.length) return m.cat;
  const trungVi = m.goc.map((_, k) => {
    const v = ds.map((x) => x.db[k]).filter((x): x is number => x !== null).sort((a, b) => a - b);
    return v.length ? v[v.length >> 1] : 0;
  });
  const moi: DiemCat[] = [];
  let hien = 1;
  let tu = -Infinity;
  for (const x of ds) {
    const chuan = x.db.map((v, k) => (v === null ? -Infinity : v - trungVi[k]));
    const max = Math.max(...x.db.map((v) => (v === null ? -Infinity : v)));
    if (max < -45) continue; // lặng ở mọi góc
    let best = 0;
    chuan.forEach((v, k) => { if (v > chuan[best]) best = k; });
    const g = best + 1;
    if (g !== hien && chuan[best] - chuan[hien - 1] >= tre && x.s - tu >= giu) { moi.push({ t: x.s, goc: g }); hien = g; tu = x.s; }
    else if (!moi.length && tu === -Infinity) tu = x.s;
  }
  return chuanHoaCat(moi, m.goc.length);
}

/** Tóm tắt cho AI (doc_du_an / kết quả công cụ): góc, tiếng, các đoạn theo giây DỰNG. */
export function tomTatMulticam(d: Pick<DuAn, 'chuoi' | 'multicam'>, tenNguon: (n: string) => string = (n) => n || '(video chính)'): unknown {
  const m = d.multicam;
  if (!m) return null;
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  return {
    goc: m.goc.map((g, i) => ({ goc: i + 1, nguon: g.nguon || '(video chính)', ten: tenNguon(g.nguon), ...(i ? { lech: r3(g.lech), toc: g.toc, ...(g.tinCay !== undefined ? { tinCay: g.tinCay } : {}) } : {}) })),
    tiengChinh: m.tieng === null ? 'tiếng camera góc 1' : tenNguon(m.tieng),
    doan: doanMulticam(d).slice(0, 400).map((x) => ({ tu: r3(x.T0), den: r3(x.T1), goc: x.goc })),
  };
}

/**
 * CHUYENGOC — chỗ nối vào clip `i` có chuyển cảnh nằm (một phần) dưới góc multicam 2..4 không. Bản xuất trộn chuyển cảnh
 * trong luồng clip góc 1, góc phủ đè SAU nên che mất nó; chỉ "Qua đen" / "Chớp trắng" được phủ lại bằng lớp màu
 * (`lenhXuat.ts › locLopChuyenMau`). Kiểu khác ⇒ UI cảnh báo. Cửa xấp xỉ [nối − d/2, nối + d/2].
 */
export function chuyenBiGocChe(d: Pick<DuAn, 'chuoi' | 'multicam'>, i: number): boolean {
  const c = d.chuoi[i];
  if (!c?.chuyen || i < 1 || !d.multicam) return false;
  const T = batDauClip(d.chuoi)[i];
  const nua = c.chuyen.dai / 2;
  return videoPhuMulticam(d).some((v) => v.batDau < T + nua && v.batDau + (v.b - v.a) > T - nua);
}

/** Kiểu chuyển cảnh mà bản xuất phủ lại được lên góc multicam (lớp màu fadeblack / fadewhite). */
export const chuyenPhuDuocGoc = (xfade: string | undefined): boolean => xfade === 'fadeblack' || xfade === 'fadewhite';
