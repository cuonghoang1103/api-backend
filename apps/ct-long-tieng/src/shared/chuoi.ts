/**
 * Toán THỜI GIAN DỰNG của rãnh video chính (chuỗi clip nối liền) — hàm thuần, có test (`chuoi.test.ts`).
 * T = giây trên timeline (0 = đầu bản xuất); mỗi clip chiếm [batDau(i), batDau(i) + (b − a)].
 */
import type { CauTg, Clip, DuAn } from './duAn';
import { daiDung, dungTai, nguonTai } from './toc';
import { catKf } from './mixer';

/** Thời lượng clip trên timeline (tính cả tốc độ / đường cong). */
export const daiClip = (c: Pick<Clip, 'a' | 'b' | 'toc' | 'duongCong'>) => daiDung(c);

export function tongDaiChuoi(ch: Clip[]): number {
  let s = 0;
  for (const c of ch) s += daiDung(c);
  return s;
}

/** Mốc bắt đầu (T) của từng clip. */
export function batDauClip(ch: Clip[]): number[] {
  const ra: number[] = [];
  let s = 0;
  for (const c of ch) { ra.push(s); s += daiDung(c); }
  return ra;
}

/** T ⇒ (clip thứ i, giây nguồn). T ở đúng cuối chuỗi ⇒ cuối clip cuối. Chuỗi rỗng ⇒ null. */
export function viTriTrongChuoi(ch: Clip[], T: number): { i: number; tn: number } | null {
  if (!ch.length) return null;
  let s = 0;
  const t = Math.max(0, T);
  for (let i = 0; i < ch.length; i += 1) {
    const dai = daiDung(ch[i]);
    if (t < s + dai - 1e-6) return { i, tn: nguonTai(ch[i], t - s) };
    s += dai;
  }
  const i = ch.length - 1;
  return { i, tn: ch[i].b };
}

/** Mã clip mới không trùng: `c<n>`. */
export function taoIdClip(ch: Clip[], them = 0): string {
  const co = new Set(ch.map((c) => c.id));
  let n = ch.length + 1 + them;
  while (co.has(`c${n}`)) n += 1;
  return `c${n}`;
}

/** Tách clip tại T (không đổi thời lượng). T sát mép clip (< 0,05 s) ⇒ không tách. */
export function tachChuoiTai(ch: Clip[], T: number): { chuoi: Clip[]; tach: boolean } {
  const v = viTriTrongChuoi(ch, T);
  if (!v) return { chuoi: ch, tach: false };
  const c = ch[v.i];
  if (v.tn - c.a < 0.05 || c.b - v.tn < 0.05) return { chuoi: ch, tach: false };
  const trai: Clip = { ...c, b: v.tn };
  const phai: Clip = { ...c, id: taoIdClip(ch), a: v.tn };
  delete phai.chuyen; // chuyển cảnh VÀO thuộc nửa trái
  if (c.kfAm) {
    // Keyframe âm lượng (J5) tính từ đầu clip trên timeline ⇒ nửa phải dời mốc, hai nửa giữ đúng mức ở chỗ cắt.
    const [kT, kP] = catKf(c.kfAm, dungTai(c, v.tn));
    if (kT) trai.kfAm = kT; else delete trai.kfAm;
    if (kP) phai.kfAm = kP; else delete phai.kfAm;
  }
  if (c.duongCong) {
    // Đường cong phủ cả clip — tách ra thì mỗi nửa giữ tốc độ trung bình của chính nó ⇒ tổng độ dài không đổi.
    const x = dungTai(c, v.tn);
    delete trai.duongCong;
    delete phai.duongCong;
    trai.toc = Math.min(8, Math.max(0.1, (v.tn - c.a) / Math.max(1e-3, x)));
    phai.toc = Math.min(8, Math.max(0.1, (c.b - v.tn) / Math.max(1e-3, daiDung(c) - x)));
  }
  return { chuoi: [...ch.slice(0, v.i), trai, phai, ...ch.slice(v.i + 1)], tach: true };
}

/** Khúc nguồn [na, nb] của clip c; clip có đường cong ⇒ khúc lấy tốc độ trung bình của chính nó (giữ đúng độ dài dựng). */
function khucCua(c: Clip, na: number, nb: number): Clip {
  const k: Clip = { ...c, a: na, b: nb };
  if (c.duongCong) {
    delete k.duongCong;
    k.toc = Math.min(8, Math.max(0.1, (nb - na) / Math.max(1e-3, dungTai(c, nb) - dungTai(c, na))));
  }
  return k;
}

/** Bỏ khoảng [a, b] (T) khỏi chuỗi, phần sau dồn lên (ripple). */
function boKhoangChuoi(ch: Clip[], a: number, b: number): Clip[] {
  const ra: Clip[] = [];
  let s = 0;
  let them = 0;
  for (const c of ch) {
    const e = s + daiDung(c);
    if (e <= a + 1e-6 || s >= b - 1e-6) ra.push(c);
    else {
      if (a - s >= 0.05) ra.push(khucCua(c, c.a, nguonTai(c, a - s)));
      if (e - b >= 0.05) {
        const giuId = !(a - s >= 0.05);
        const k = khucCua(c, nguonTai(c, b - s), c.b);
        if (!giuId) delete k.chuyen;
        ra.push({ ...k, id: giuId ? c.id : taoIdClip([...ch, ...ra], (them += 1)) });
      }
    }
    s = e;
  }
  return ra;
}

/** Dời mọi thứ theo thời gian dựng (lớp phủ, mốc, ảnh bìa) khi khoảng [a, b] bị xoá và phần sau dồn lên. */
function doiKhiXoa(d: DuAn, a: number, b: number): Pick<DuAn, 'lop' | 'amPhu' | 'danhDau' | 'anhBia'> {
  const dl = b - a;
  // Khối theo thời gian dựng (lớp phủ, âm thanh phụ): sau khoảng ⇒ dời lên; chồng khoảng ⇒ co lại; nằm trọn ⇒ bỏ.
  // Âm thanh phụ co lại KHÔNG đổi `a` — nhạc nền chạy tiếp liền mạch qua chỗ cắt.
  const doi = <T extends { batDau: number; ketThuc: number }>(ds: T[]): T[] => ds.flatMap((l) => {
    if (l.ketThuc <= a) return [l];
    if (l.batDau >= b) return [{ ...l, batDau: l.batDau - dl, ketThuc: l.ketThuc - dl }];
    const s = l.batDau < a ? l.batDau : a;
    const e = l.ketThuc > b ? l.ketThuc - dl : a;
    return e - s >= 0.1 ? [{ ...l, batDau: s, ketThuc: e }] : [];
  });
  const lop = doi(d.lop);
  const amPhu = doi(d.amPhu);
  const danhDau = d.danhDau.flatMap((x) => (x.t < a ? [x] : x.t >= b ? [{ ...x, t: x.t - dl }] : []));
  const t = d.anhBia.t;
  return { lop, amPhu, danhDau, anhBia: { ...d.anhBia, t: t < a ? t : t >= b ? t - dl : a } };
}

/** Xoá khoảng [a, b] trên timeline, dồn phần sau (ripple) — clip, lớp phủ, mốc cùng dời. */
export function xoaKhoang(d: DuAn, a: number, b: number): DuAn {
  const x = Math.max(0, Math.min(a, b));
  const y = Math.min(tongDaiChuoi(d.chuoi), Math.max(a, b));
  if (y - x < 0.05) return d;
  return { ...d, chuoi: boKhoangChuoi(d.chuoi, x, y), ...doiKhiXoa(d, x, y) };
}

/** Chèn khoảng trống dài `dai` tại T cho các thứ theo thời gian dựng (lớp/mốc/bìa bắt đầu từ T trở đi dời sau). */
function doiKhiChen(d: DuAn, T: number, dai: number): Pick<DuAn, 'lop' | 'amPhu' | 'danhDau' | 'anhBia'> {
  return {
    lop: d.lop.map((l) => (l.batDau >= T - 1e-6 ? { ...l, batDau: l.batDau + dai, ketThuc: l.ketThuc + dai } : l)),
    amPhu: d.amPhu.map((l) => (l.batDau >= T - 1e-6 ? { ...l, batDau: l.batDau + dai, ketThuc: l.ketThuc + dai } : l)),
    danhDau: d.danhDau.map((x) => (x.t >= T - 1e-6 ? { ...x, t: x.t + dai } : x)),
    anhBia: d.anhBia.t >= T - 1e-6 ? { ...d.anhBia, t: d.anhBia.t + dai } : d.anhBia,
  };
}

/**
 * Đặt một clip mới vào timeline tại T:
 *  - `chen`  — tách tại T, chèn vào, phần sau (và lớp phủ phía sau) dồn ra sau;
 *  - `ghiDe` — thay đúng [T, T + dài] của rãnh video (không dời gì; vượt cuối thì kéo dài bản dựng).
 * T được làm tròn về mép clip gần nhất nếu cách < 0,05 s. Trả cả mã clip mới.
 */
export function datClip(d: DuAn, moi: Omit<Clip, 'id'>, T: number, cheDo: 'chen' | 'ghiDe'): { duAn: DuAn; id: string } {
  const tong = tongDaiChuoi(d.chuoi);
  const t = Math.max(0, Math.min(tong, T));
  const dai = daiDung(moi);
  if (cheDo === 'chen') {
    const { chuoi } = tachChuoiTai(d.chuoi, t);
    // Mã clip lấy SAU khi tách — nửa phải vừa tách đã chiếm mã kế tiếp.
    const id = taoIdClip(chuoi);
    const clip: Clip = { ...moi, id };
    const dau = batDauClip(chuoi);
    let i = dau.findIndex((s) => s >= t - 0.05);
    if (i < 0) i = chuoi.length;
    return { duAn: { ...d, chuoi: [...chuoi.slice(0, i), clip, ...chuoi.slice(i)], ...doiKhiChen(d, t, dai) }, id };
  }
  // Ghi đè: bỏ [t, t + dai] khỏi chuỗi rồi chèn clip vào đúng chỗ đó (thời lượng chuỗi giữ nguyên nếu không vượt cuối).
  const conLai = boKhoangChuoi(d.chuoi, t, Math.min(tong, t + dai));
  const id = taoIdClip(conLai);
  const clip: Clip = { ...moi, id };
  const dau = batDauClip(conLai);
  let i = dau.findIndex((s) => s >= t - 0.05);
  if (i < 0) i = conLai.length;
  return { duAn: { ...d, chuoi: [...conLai.slice(0, i), clip, ...conLai.slice(i)] }, id };
}

/** Đổi khúc dùng của một clip (kéo mép), phần sau dồn theo (ripple). */
export function suaKhucClip(d: DuAn, id: string, a: number, b: number): DuAn {
  const i = d.chuoi.findIndex((c) => c.id === id);
  if (i < 0) return d;
  const c = d.chuoi[i];
  const moiA = Math.max(0, Math.min(a, b - 0.1));
  const moiB = Math.max(moiA + 0.1, b);
  const T0 = batDauClip(d.chuoi)[i];
  const cuoiCu = T0 + daiDung(c);
  const dl = daiDung({ ...c, a: moiA, b: moiB }) - daiDung(c);
  const chuoi = d.chuoi.slice();
  chuoi[i] = { ...c, a: moiA, b: moiB };
  if (Math.abs(dl) < 1e-6) return { ...d, chuoi };
  if (dl > 0) return { ...d, chuoi, ...doiKhiChen(d, cuoiCu, dl) };
  return { ...d, chuoi, ...doiKhiXoa(d, cuoiCu + dl, cuoiCu) };
}

/** Một clip đổi độ dài (tốc độ) — cuối cũ ở T, đổi `dl` giây: lớp/mốc phía sau dồn theo. */
export function dieuChinhDai(d: DuAn, T: number, dl: number): DuAn {
  if (Math.abs(dl) < 1e-6) return d;
  if (dl > 0) return { ...d, ...doiKhiChen(d, T, dl) };
  return { ...d, ...doiKhiXoa(d, T + dl, T) };
}

/** Phụ đề của từng nguồn (giây nguồn) ⇒ phụ đề theo thời gian dựng; câu bị cắt được xén, câu bị chia đôi được gộp. */
export function cauTheoChuoi(ch: Clip[], cauCua: (nguon: string) => CauTg[] | undefined): CauTg[] {
  const ra: CauTg[] = [];
  let truoc = 0;
  for (const c of ch) {
    for (const x of cauCua(c.nguon) ?? []) {
      const a = Math.max(x.batDau, c.a);
      const b = Math.min(x.ketThuc, c.b);
      if (b - a >= 0.05) ra.push({ batDau: truoc + dungTai(c, a), ketThuc: truoc + dungTai(c, b), chu: x.chu });
    }
    truoc += daiDung(c);
  }
  const gop: CauTg[] = [];
  for (const c of ra.sort((x, y) => x.batDau - y.batDau)) {
    const p = gop[gop.length - 1];
    if (p && p.chu === c.chu && Math.abs(p.ketThuc - c.batDau) < 0.01) p.ketThuc = c.ketThuc;
    else gop.push({ ...c });
  }
  return gop;
}

/** Các nguồn khác nhau mà chuỗi dùng (theo thứ tự xuất hiện). */
export const nguonCuaChuoi = (ch: Clip[]) => [...new Set(ch.map((c) => c.nguon))];
