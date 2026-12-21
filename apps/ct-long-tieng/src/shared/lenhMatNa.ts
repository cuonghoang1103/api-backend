/**
 * J3 — phần lớp lệnh của mặt nạ clip / video phủ (tách khỏi `lenh.ts` cho gọn; `lenh.ts` chỉ uỷ quyền sang đây).
 * Mọi mốc `t` của lệnh là giây DỰNG; ở đây quy về giây NGUỒN của clip / video phủ rồi mới ghi khoá.
 */
import { batDauClip, viTriTrongChuoi } from './chuoi';
import { daiDung, dungTai } from './toc';
import { tiLeKhung, vungCat, type Clip, type DuAn } from './duAn';
import { tamTai } from './reframe';
import { vungSauZoom, zoomCuaClip } from './tuZoom';
import { chiaDoanMatNa, chuanHoaVungMatNa, hinhTai, hopTuDiemKhung, hopVideoTrongKhung, khoaHieuUng, trangThaiHinh, type Diem, type DoanMatNa, type HieuUngVung, type KhoaMatNa, type MatNaHinh, type VungMatNa, khungXoa, vungHieuLucTai } from './matNaClip';
import { bamChuoi } from './taiTaoNen';

export type LenhMatNa =
  | { loai: 'themMatNa'; doiTuong: string; vung?: string; hinh?: Record<string, unknown>; diemKhung?: Diem[]; hieuUng?: Record<string, unknown>; ten?: string; /** Khoảng hiệu lực của VÙNG MỚI, giây NGUỒN. */ vao?: number; ra?: number }
  | { loai: 'suaMatNa'; doiTuong: string; vung: string; hinh?: string; thayDoi?: Record<string, unknown>; hieuUng?: Record<string, unknown>; ten?: string; an?: boolean; /** Giây NGUỒN; null = bỏ chặn phía đó. */ vao?: number | null; ra?: number | null }
  | { loai: 'datKhoaMatNa'; doiTuong: string; vung: string; hinh: string; t: number; thayDoi?: Record<string, unknown>; xoa?: boolean | 'tat-ca' }
  | { loai: 'xoaMatNa'; doiTuong: string; vung?: string; hinh?: string };

type Kq = { duAn: DuAn; idMoi?: string; loi?: string };

/** Đối tượng mang mặt nạ: clip rãnh chính hoặc video phủ. */
export function doiTuongMatNa(d: DuAn, id: unknown): { phu: boolean; vung: VungMatNa[]; a: number; b: number } | null {
  const c = d.chuoi.find((x) => x.id === id);
  if (c) return { phu: false, vung: c.vungMatNa ?? [], a: c.a, b: c.b };
  const v = d.videoPhu.find((x) => x.id === id);
  if (v) return { phu: true, vung: v.vungMatNa ?? [], a: v.a, b: v.b };
  return null;
}

/** Giây dựng T ⇒ giây nguồn của đối tượng (null nếu T không nằm trên đối tượng đó). */
export function giayNguonCua(d: DuAn, id: string, T: number): number | null {
  const i = d.chuoi.findIndex((x) => x.id === id);
  if (i >= 0) {
    const dau = batDauClip(d.chuoi)[i];
    const dai = daiDung(d.chuoi[i]);
    if (T < dau - 0.02 || T > dau + dai + 0.02) return null;
    const vt = viTriTrongChuoi(d.chuoi, Math.min(dau + dai - 1e-4, Math.max(dau, T)));
    return vt && vt.i === i ? vt.tn : d.chuoi[i].a;
  }
  const v = d.videoPhu.find((x) => x.id === id);
  if (!v) return null;
  if (T < v.batDau - 0.02 || T > v.batDau + (v.b - v.a) + 0.02) return null;
  return v.a + Math.max(0, T - v.batDau);
}

/** Giây nguồn `tn` của đối tượng ⇒ giây dựng (để hiện điểm vào / ra trên thước thời gian). */
export function giayDungCua(d: DuAn, id: string, tn: number): number | null {
  const i = d.chuoi.findIndex((x) => x.id === id);
  if (i >= 0) return batDauClip(d.chuoi)[i] + dungTai(d.chuoi[i], tn);
  const v = d.videoPhu.find((x) => x.id === id);
  return v ? v.batDau + Math.max(0, tn - v.a) : null;
}

export type CanhBaoKhoang = { kieu: 'toan-clip' } | { kieu: 'qua-cat-canh'; tai: number[] };

/**
 * Cảnh báo phạm vi thời gian của một vùng (CHỈ cảnh báo — không bao giờ tự sửa dự án): không có điểm vào / ra ⇒ áp
 * CẢ clip (kể cả trước mốc đặt / khoá đầu — ngữ nghĩa cũ, giữ nguyên cho dự án đã lưu); `catCanh` (giây nguồn, main dò
 * bằng scene score) nằm lọt trong khoảng hiệu lực ⇒ vùng kéo qua chỗ đổi cảnh.
 */
export function canhBaoKhoang(dt: { a: number; b: number }, v: Pick<VungMatNa, 'vao' | 'ra'>, catCanh: number[] = []): CanhBaoKhoang[] {
  const ra: CanhBaoKhoang[] = [];
  if (v.vao === undefined && v.ra === undefined) ra.push({ kieu: 'toan-clip' });
  const a = v.vao ?? dt.a;
  const b = v.ra ?? dt.b;
  const tai = catCanh.filter((t) => t > a + 0.1 && t < b - 0.1);
  if (tai.length) ra.push({ kieu: 'qua-cat-canh', tai });
  return ra;
}

function ghi(d: DuAn, id: string, vung: VungMatNa[]): DuAn {
  const dat = <T extends { id: string; vungMatNa?: VungMatNa[] }>(x: T, phu: boolean): T => {
    if (x.id !== id) return x;
    const y = { ...x };
    const v = chuanHoaVungMatNa(vung, phu);
    if (v) y.vungMatNa = v; else delete y.vungMatNa;
    return y;
  };
  return d.chuoi.some((x) => x.id === id) ? { ...d, chuoi: d.chuoi.map((x) => dat(x, false)) } : { ...d, videoPhu: d.videoPhu.map((x) => dat(x, true)) };
}

const idMoi = (co: string[], tien: string) => { let n = co.length + 1; while (co.includes(`${tien}${n}`)) n += 1; return `${tien}${n}`; };
const TRUONG_HINH = ['x', 'y', 'rong', 'cao', 'xoay', 'diem'] as const;

export function apLenhMatNa(d: DuAn, lenh: LenhMatNa): Kq {
  const dt = doiTuongMatNa(d, lenh.doiTuong);
  if (!dt) return { duAn: d, loi: `Không có clip / video phủ "${String(lenh.doiTuong)}" (doiTuong = id clip rãnh chính hoặc id video phủ).` };
  const vung = dt.vung;
  const timVung = (id: unknown) => vung.findIndex((v) => v.id === id);
  switch (lenh.loai) {
    case 'themMatNa': {
      const tho = { ...(typeof lenh.hinh === 'object' && lenh.hinh ? lenh.hinh : {}) } as Record<string, unknown>;
      if (Array.isArray(lenh.diemKhung) && lenh.diemKhung.length >= 3) Object.assign(tho, hopTuDiemKhung(lenh.diemKhung), { kieu: 'duong' });
      delete tho.id;
      const i = lenh.vung === undefined ? -1 : timVung(lenh.vung);
      if (lenh.vung !== undefined && i < 0) return { duAn: d, loi: `Không có vùng "${String(lenh.vung)}".` };
      let moi: VungMatNa[];
      let idVung: string;
      if (i < 0) {
        if (vung.length >= 12) return { duAn: d, loi: 'Tối đa 12 vùng mặt nạ trên một clip.' };
        idVung = idMoi(vung.map((v) => v.id), 'v');
        moi = [...vung, {
          id: idVung, ten: typeof lenh.ten === 'string' ? lenh.ten : '', an: false, hieuUng: (lenh.hieuUng ?? { kieu: 'mo' }) as VungMatNa['hieuUng'], matNa: [{ ...tho, id: 'm1' } as unknown as MatNaHinh],
          ...(typeof lenh.vao === 'number' ? { vao: Math.max(dt.a, lenh.vao) } : {}), ...(typeof lenh.ra === 'number' ? { ra: Math.min(dt.b, lenh.ra) } : {}),
        }];
      } else {
        if (vung[i].matNa.length >= 12) return { duAn: d, loi: 'Tối đa 12 hình trong một vùng.' };
        idVung = vung[i].id;
        moi = vung.map((v, j) => (j === i ? { ...v, matNa: [...v.matNa, { ...tho, id: idMoi(v.matNa.map((m) => m.id), 'm') } as unknown as MatNaHinh] } : v));
      }
      const ra = ghi(d, lenh.doiTuong, moi);
      const sau = doiTuongMatNa(ra, lenh.doiTuong)!.vung.find((v) => v.id === idVung);
      const truoc = i < 0 ? 0 : vung[i].matNa.length;
      if (!sau || sau.matNa.length <= truoc) return { duAn: d, loi: 'Hình mặt nạ không hợp lệ (đường tự do cần ≥ 3 điểm; roto cần chạy công cụ roto trước).' };
      return { duAn: ra, idMoi: `${idVung}/${sau.matNa[sau.matNa.length - 1].id}` };
    }
    case 'suaMatNa': {
      const i = timVung(lenh.vung);
      if (i < 0) return { duAn: d, loi: `Không có vùng "${String(lenh.vung)}".` };
      let v = { ...vung[i] };
      if (typeof lenh.ten === 'string') v.ten = lenh.ten;
      if (typeof lenh.an === 'boolean') v.an = lenh.an;
      for (const f of ['vao', 'ra'] as const) {
        const x = lenh[f];
        if (x === null) delete v[f];
        else if (typeof x === 'number') {
          if (!Number.isFinite(x)) return { duAn: d, loi: `${f} phải là số giây nguồn.` };
          v[f] = Math.max(dt.a, Math.min(dt.b, x));
        }
      }
      if (v.vao !== undefined && v.ra !== undefined && v.ra < v.vao + 0.01) return { duAn: d, loi: 'Điểm ra phải sau điểm vào ít nhất 0,01 s.' };
      if (typeof lenh.hieuUng === 'object' && lenh.hieuUng) v.hieuUng = { ...(lenh.hieuUng.kieu === undefined || lenh.hieuUng.kieu === v.hieuUng.kieu ? v.hieuUng : {}), ...lenh.hieuUng } as VungMatNa['hieuUng'];
      if (lenh.thayDoi && typeof lenh.thayDoi === 'object') {
        const id = lenh.hinh ?? v.matNa[0].id;
        if (!v.matNa.some((m) => m.id === id)) return { duAn: d, loi: `Vùng "${v.id}" không có hình "${String(id)}".` };
        const td = { ...lenh.thayDoi };
        delete td.id;
        v = { ...v, matNa: v.matNa.map((m) => (m.id === id ? ({ ...m, ...td } as MatNaHinh) : m)) };
      }
      return { duAn: ghi(d, lenh.doiTuong, vung.map((x, j) => (j === i ? v : x))) };
    }
    case 'datKhoaMatNa': {
      const i = timVung(lenh.vung);
      const m = i >= 0 ? vung[i].matNa.find((x) => x.id === lenh.hinh) : undefined;
      if (!m) return { duAn: d, loi: `Không có hình "${String(lenh.hinh)}" trong vùng "${String(lenh.vung)}".` };
      if (m.kieu === 'roto') return { duAn: d, loi: 'Mặt nạ roto đã là chuỗi theo từng khung — không đặt khoá.' };
      let khoa: KhoaMatNa[] = [...(m.khoa ?? [])];
      if (lenh.xoa === 'tat-ca') khoa = [];
      else {
        if (typeof lenh.t !== 'number' || !Number.isFinite(lenh.t)) return { duAn: d, loi: 'Cần t (giây dựng).' };
        const tn = giayNguonCua(d, lenh.doiTuong, lenh.t);
        if (tn === null) return { duAn: d, loi: `Giây ${lenh.t} không nằm trên "${lenh.doiTuong}".` };
        const gan = khoa.findIndex((k) => Math.abs(k.t - tn) < 0.02);
        if (lenh.xoa) {
          if (gan < 0) return { duAn: d, loi: 'Không có khoá ở giây đó.' };
          khoa.splice(gan, 1);
        } else {
          // Khoá đầu tiên: ghi luôn trạng thái hiện có ở đầu khúc để hình không nhảy trước khoá.
          const h = hinhTai(m, tn);
          const td = (lenh.thayDoi ?? {}) as Record<string, unknown>;
          const k: Record<string, unknown> = { t: tn, x: h.x, y: h.y, rong: h.rong, cao: h.cao, xoay: h.xoay, ...(h.diem && m.kieu === 'duong' && (m.khoa?.some((q) => q.diem) || td.diem) ? { diem: h.diem } : {}) };
          for (const f of TRUONG_HINH) if (td[f] !== undefined) k[f] = td[f];
          if (gan >= 0) khoa[gan] = k as unknown as KhoaMatNa; else khoa.push(k as unknown as KhoaMatNa);
        }
      }
      const moi = vung.map((v, j) => (j === i ? { ...v, matNa: v.matNa.map((x) => (x.id === m.id ? ({ ...x, khoa } as MatNaHinh) : x)) } : v));
      return { duAn: ghi(d, lenh.doiTuong, moi) };
    }
    case 'xoaMatNa': {
      if (lenh.vung === undefined) return { duAn: ghi(d, lenh.doiTuong, []) };
      const i = timVung(lenh.vung);
      if (i < 0) return { duAn: d, loi: `Không có vùng "${String(lenh.vung)}".` };
      if (lenh.hinh === undefined) return { duAn: ghi(d, lenh.doiTuong, vung.filter((_, j) => j !== i)) };
      if (!vung[i].matNa.some((m) => m.id === lenh.hinh)) return { duAn: d, loi: `Vùng "${vung[i].id}" không có hình "${String(lenh.hinh)}".` };
      return { duAn: ghi(d, lenh.doiTuong, vung.map((v, j) => (j === i ? { ...v, matNa: v.matNa.filter((m) => m.id !== lenh.hinh) } : v)).filter((v) => v.matNa.length)) };
    }
    default:
      return { duAn: d, loi: 'Lệnh mặt nạ không hợp lệ.' };
  }
}

export const MO_TA_LENH_MAT_NA = {
  themMatNa: 'Thêm một HÌNH mặt nạ lên clip rãnh chính hoặc video phủ (doiTuong = id). Không có vung ⇒ tạo VÙNG mới với hieuUng: {kieu "mo", manh 1..200} làm mờ (mặt, biển số) | {kieu "o-vuong", co 4..200} mosaic | {kieu "mau", mau "#rrggbb"} tô kín | {kieu "chinh", sang, tuongPhan, baoHoa (1 = giữ)} chỉnh màu chỉ trong vùng | {kieu "truoc"} phần video trong vùng nằm TRƯỚC các lớp có sauNguoi (chữ chạy sau vật); video phủ luôn là "cắt" (chỉ giữ phần trong vùng). Có vung ⇒ thêm hình vào vùng đó. hinh: {kieu chu-nhat | elip | duong, x, y (tâm, 0..1 khung ra), rong, cao (theo bề rộng / bề cao khung), xoay (độ), bo 0..1 (bo góc chữ nhật), phep cong | tru | giao (ghép với các hình trước trong vùng), mem (mềm viền px@1080), no (mở rộng + / thu hẹp − px@1080), dao (đảo: lấy phần ngoài), doMo 0..1, cong true (đường tự do nối mượt)}; diemKhung [[x,y]…] ≥ 3 điểm khung ra ⇒ đường tự do. idMoi = "<id vùng>/<id hình>". vao / ra (giây NGUỒN) = khoảng hiệu lực của vùng mới — ngoài khoảng vùng không vẽ. Roto AI: dùng công cụ roto.',
  suaMatNa: 'Sửa vùng mặt nạ: doiTuong, vung (id); hieuUng (đổi / chỉnh hiệu ứng), ten, an (ẩn tạm); vao / ra = khoảng hiệu lực theo giây NGUỒN của clip (null = bỏ chặn; thiếu cả hai = áp CẢ clip); hinh (id hình, thiếu = hình đầu) + thayDoi {x, y, rong, cao, xoay, bo, phep, mem, no, dao, doMo, diem, cong, khoa [{t giây NGUỒN, x, y, rong, cao, xoay}…] (ghi cả vệt khoá; [] = bỏ khoá)}.',
  datKhoaMatNa: 'Đặt KEYFRAME hình dạng / vị trí cho một hình mặt nạ tại giây dựng t: doiTuong, vung, hinh, t, thayDoi {x, y, rong, cao, xoay, diem} (trường thiếu giữ giá trị đang hiện ở t). Hai khoá trở lên ⇒ mặt nạ chạy / đổi dạng tuyến tính giữa các khoá. xoa true = bỏ khoá ở t; xoa "tat-ca" = bỏ hết khoá.',
  xoaMatNa: 'Xoá mặt nạ: doiTuong + vung + hinh = xoá một hình; doiTuong + vung = xoá cả vùng; chỉ doiTuong = xoá mọi vùng của clip / video phủ đó.',
} as const;

// ── Đặt video trong khung + chia luồng mặt nạ cho bản xuất ────────────────────────────────────────────────────

export type HopKhung = { x: number; y: number; w: number; h: number };

/**
 * Chỗ video nguồn (rN×cN) của clip `c` nằm trong khung ra ở giây nguồn `tn` (chuẩn hoá theo khung ra) — cùng công thức
 * với khung xem và bản xuất: giãn / cắt (kèm reframe theo người, tự zoom) / nền mờ. `R` = tỉ lệ khung ra.
 */
export function hopVideoCuaClip(d: Pick<DuAn, 'xuat'>, c: Pick<Clip, 'theo' | 'tuZoom'>, tn: number, R: number, rN: number, cN: number): HopKhung {
  const cheDo = Math.abs(rN / cN - R) < 0.01 ? 'gian' : d.xuat.cachVua;
  if (cheDo === 'nen-mo') return hopVideoTrongKhung('nen-mo', rN, cN, R);
  const zm = zoomCuaClip(c, tn);
  if (cheDo !== 'cat' && !zm) return { x: 0, y: 0, w: 1, h: 1 };
  let cat = cheDo === 'cat' ? vungCat(rN, cN, R, d.xuat.reX, d.xuat.reY) : { x: 0, y: 0, rong: rN, cao: cN };
  const tam = cheDo === 'cat' && !c.tuZoom ? tamTai(c.theo ?? [], tn) : null;
  if (tam) {
    // Bản xuất làm chẵn góc vùng cắt (yuv420p) — làm y như thế để mặt nạ roto không lệch nửa px.
    cat = { ...cat, x: Math.floor(Math.min(rN - cat.rong, Math.max(0, tam[0] * rN - cat.rong / 2)) / 2) * 2, y: Math.floor(Math.min(cN - cat.cao, Math.max(0, tam[1] * cN - cat.cao / 2)) / 2) * 2 };
  }
  if (zm) cat = vungSauZoom(cat, rN, cN, zm);
  return hopVideoTrongKhung('cat', rN, cN, R, cat);
}

/** Một luồng mặt nạ của bản xuất: tầng hiệu ứng của các clip, "vật nằm trước", hoặc mặt nạ cắt của một video phủ. */
export interface LuongMatNa { loai: 'tang' | 'truoc' | 'phu'; hu?: HieuUngVung; id?: string; doan: DoanMatNa[]; /** 'truoc': các khoảng (giây dựng) có vật roto đứng trước. */ khoang?: Array<{ a: number; b: number }> }

/** Thứ cần vẽ của một luồng ở giây dựng T: các vùng + giây nguồn + clip (để đặt roto). */
export function vungCuaLuong(d: DuAn, l: Pick<LuongMatNa, 'loai' | 'hu' | 'id'>, T: number): { vung: VungMatNa[]; tn: number; clip: Clip | null } | null {
  if (l.loai === 'phu') {
    const v = d.videoPhu.find((x) => x.id === l.id);
    if (!v || v.an || T < v.batDau - 1e-6 || T >= v.batDau + (v.b - v.a)) return null;
    const tnp = v.a + (T - v.batDau);
    const vung = (v.vungMatNa ?? []).filter((x) => vungHieuLucTai(x, tnp));
    return vung.length ? { vung, tn: tnp, clip: null } : null;
  }
  const vt = viTriTrongChuoi(d.chuoi, T);
  if (!vt) return null;
  const c = d.chuoi[vt.i];
  const k = l.hu ? khoaHieuUng(l.hu) : '';
  const vung = (c.vungMatNa ?? []).filter((x) => vungHieuLucTai(x, vt.tn) && (l.loai === 'truoc' ? x.hieuUng.kieu === 'truoc' : x.hieuUng.kieu !== 'truoc' && khoaHieuUng(x.hieuUng) === k));
  return vung.length ? { vung, tn: vt.tn, clip: c } : null;
}

/** Hộp video (để đặt roto) của các hình roto trong `vung` — null nếu không có roto. */
export function hopRotoCua(d: Pick<DuAn, 'xuat'>, clip: Clip | null, vung: VungMatNa[], tn: number, R: number): HopKhung | null {
  const r = vung.flatMap((v) => v.matNa).find((m) => m.roto)?.roto;
  return r && clip ? hopVideoCuaClip(d, clip, tn, R, r.rN, r.cN) : null;
}

/** Thứ tự áp hiệu ứng của cả dự án (theo lần xuất hiện đầu tiên) — khung xem và bản xuất dùng CHUNG thứ tự này. */
export function thuTuHieuUng(d: Pick<DuAn, 'chuoi'>): HieuUngVung[] {
  const hu = new Map<string, HieuUngVung>();
  for (const c of d.chuoi) for (const v of c.vungMatNa ?? []) if (!v.an && v.hieuUng.kieu !== 'truoc') hu.set(khoaHieuUng(v.hieuUng), hu.get(khoaHieuUng(v.hieuUng)) ?? v.hieuUng);
  // Xoá & tái tạo nền chạy TRƯỚC mọi hiệu ứng che (nó dựng lại hình gốc; làm mờ / tô sau đó áp lên hình đã xoá).
  return [...hu.values()].sort((a, b) => Number(b.kieu === 'xoa') - Number(a.kieu === 'xoa'));
}

/** Mọi luồng mặt nạ của bản xuất dài `tong` giây. `R` = tỉ lệ khung ra (cần cho roto khi vùng cắt chạy). Không có mặt nạ ⇒ []. */
export function luongMatNaXuat(d: DuAn, tong: number, R: number, fps = 30): LuongMatNa[] {
  const ra: LuongMatNa[] = [];
  const khoaTai = (l: Pick<LuongMatNa, 'loai' | 'hu' | 'id'>) => (T: number): string => {
    const x = vungCuaLuong(d, l, T);
    if (!x) return '';
    const hu = l.hu?.kieu === 'xoa' ? l.hu : null;
    if (hu) {
      // Miếng vá đổi theo từng khung nguồn ⇒ khoá theo chỉ số miếng + chỗ video trong khung ra.
      const i = hu.ket ? khungXoa(hu.ket, x.tn) : -1;
      if (i < 0 || !x.clip) return '';
      const hv = hopVideoCuaClip(d, x.clip, x.tn, R, hu.ket!.rN, hu.ket!.cN);
      return JSON.stringify(['x', hu.ket!.id, i, [hv.x, hv.y, hv.w, hv.h].map((n) => Math.round(n * 1e5) / 1e5)]);
    }
    const hop = hopRotoCua(d, x.clip, x.vung, x.tn, R);
    return JSON.stringify([x.vung.map((v) => v.matNa.map((m) => trangThaiHinh(m, x.tn))), hop ? [hop.x, hop.y, hop.w, hop.h].map((n) => Math.round(n * 1e5) / 1e5) : 0]);
  };
  const coTruoc = d.chuoi.some((c) => (c.vungMatNa ?? []).some((v) => !v.an && v.hieuUng.kieu === 'truoc'));
  for (const h of thuTuHieuUng(d)) { const l = { loai: 'tang' as const, hu: h }; ra.push({ ...l, doan: chiaDoanMatNa(tong, fps, khoaTai(l)) }); }
  if (coTruoc) {
    const l = { loai: 'truoc' as const };
    const dau = batDauClip(d.chuoi);
    const khoang = d.chuoi.flatMap((c, i) => ((c.vungMatNa ?? []).some((v) => !v.an && v.hieuUng.kieu === 'truoc') ? [{ a: dau[i], b: Math.min(tong, dau[i] + daiDung(c)) }] : [])).filter((k) => k.b - k.a > 0.01);
    ra.push({ ...l, doan: chiaDoanMatNa(tong, fps, khoaTai(l)), khoang });
  }
  for (const v of d.videoPhu) {
    if (v.an || v.batDau >= tong - 0.05 || !(v.vungMatNa ?? []).some((x) => !x.an)) continue;
    const l = { loai: 'phu' as const, id: v.id };
    ra.push({ ...l, doan: chiaDoanMatNa(tong, fps, khoaTai(l)) });
  }
  return ra.filter((l) => l.doan.some((x) => x.khoa !== ''));
}

/**
 * Dấu vân tay của thứ quyết định miếng vá xoá-vật: hình dạng + khoá của vùng, khoảng vào / ra, cách lấp, nguồn + khúc
 * clip, khung ra / cách vừa / reframe / tự zoom (mặt nạ vẽ theo KHUNG RA nên đổi khung là đổi vùng trên nguồn).
 */
export function vanTayXoa(d: Pick<DuAn, 'xuat'>, c: Pick<Clip, 'nguon' | 'theo' | 'tuZoom'>, v: Pick<VungMatNa, 'matNa' | 'vao' | 'ra' | 'hieuUng'>): string {
  const cach = v.hieuUng.kieu === 'xoa' ? v.hieuUng.cach : '';
  return bamChuoi(JSON.stringify([c.nguon, v.matNa, v.vao ?? null, v.ra ?? null, cach, d.xuat.khung, d.xuat.cachVua, d.xuat.reX, d.xuat.reY, c.theo ?? null, c.tuZoom ?? null]));
}

/** Tình trạng miếng vá của một vùng xoá-vật: chưa tính / khớp / đã đổi sau khi tính. */
export function tinhTrangXoa(d: Pick<DuAn, 'xuat'>, c: Pick<Clip, 'nguon' | 'theo' | 'tuZoom'>, v: VungMatNa): 'chua' | 'khop' | 'cu' | 'khong-phai' {
  if (v.hieuUng.kieu !== 'xoa') return 'khong-phai';
  if (!v.hieuUng.ket) return 'chua';
  return v.hieuUng.ket.van === vanTayXoa(d, c, v) ? 'khop' : 'cu';
}

/** Tỉ lệ khung ra của dự án khi video chính cỡ cw×ch. */
export const tiLeRa = (d: Pick<DuAn, 'xuat'>, cw: number, ch: number) => tiLeKhung(d.xuat.khung, cw, ch);

/** Lớp "sau người" có cần Apple Vision không: có lúc lớp đó hiện mà clip bên dưới KHÔNG có vùng roto "trước". */
export function sauNguoiCanVision(d: DuAn, tong: number): boolean {
  const dau = batDauClip(d.chuoi);
  const khong = d.chuoi.map((c, i) => ({ a: dau[i], b: dau[i] + daiDung(c), co: (c.vungMatNa ?? []).some((v) => !v.an && v.hieuUng.kieu === 'truoc') })).filter((x) => !x.co);
  return d.lop.some((l) => l.sauNguoi && !l.an && l.batDau < tong && khong.some((k) => l.batDau < k.b - 0.01 && l.ketThuc > k.a + 0.01));
}
