/**
 * Lệnh J7 — đường cong tốc độ (speed ramp), đóng băng khung (freeze frame), chạy ngược (reverse). `lenh.ts` chỉ chuyển
 * tiếp sang đây. Thuần, có test (`lenhToc.test.ts`).
 *
 * Mọi mốc theo thời gian DỰNG (lớp chữ/sticker, mốc, ảnh bìa, âm thanh phụ, keyframe âm lượng của clip) được DỜI ĐÚNG:
 *  - đổi tốc độ ⇒ thứ nằm trong clip đi theo nội dung (giây dựng mới = ánh xạ qua giây nguồn), thứ phía sau dồn theo;
 *  - đóng băng ⇒ thứ phía sau lùi `dai` giây, lớp đang hiện ở mốc đóng băng kéo dài qua đoạn đứng hình;
 *  - chạy ngược ⇒ thời lượng không đổi nên không dời gì.
 */
import type { Clip, DuAn, Lop } from './duAn';
import { batDauClip, tachChuoiTai, taoIdClip, tongDaiChuoi, viTriTrongChuoi } from './chuoi';
import { chuanHoaDiemToc, coDuongCong, daiDung, DONG_BANG_MAX, dungTai, nguonTai, TEN_DUONG_CONG, tocGiuDai, TOC_MAX, TOC_MIN, type DuongCong, type TiengToc } from './toc';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tron = (x: number) => Math.round(x * 1000) / 1000;

export interface LenhTocDo { loai: 'tocDo'; id: string; preset?: DuongCong | null; diem?: Array<[number, number]> | null; toc?: number; giuDai?: boolean; tieng?: TiengToc; noiSuy?: boolean }
export interface LenhDongBang { loai: 'dongBang'; t?: number; id?: string; dai?: number; zoom?: boolean; chu?: string; tatNhac?: boolean }
export interface LenhChayNguoc { loai: 'chayNguoc'; id?: string; tu?: number; den?: number; tieng?: 'giu' | 'tat'; bo?: boolean }

type KQ = { duAn: DuAn; loi?: string; idMoi?: string };
type ApDung = (d: DuAn, l: never) => KQ;

/**
 * Dời mọi thứ theo thời gian dựng qua hàm f (T cũ ⇒ T mới). Âm thanh phụ + video phủ giữ độ dài (nhạc / B-roll không bị
 * kéo giãn, chỉ dời điểm bắt đầu). KHÔNG BAO GIỜ bỏ lớp nào (P0 21/12: đổi tốc độ 1× → 1,8× → 1× từng mất 5/17 lớp).
 * Dự án tắt liên kết (`lienKet === false`) ⇒ lớp phủ / video phủ / âm thanh phụ / mốc đứng yên ở giây dựng cũ.
 */
function doiThoiGian(d: DuAn, f: (T: number) => number): Pick<DuAn, 'lop' | 'amPhu' | 'danhDau' | 'anhBia' | 'videoPhu'> {
  if (d.lienKet === false) return { lop: d.lop, amPhu: d.amPhu, danhDau: d.danhDau, anhBia: d.anhBia, videoPhu: d.videoPhu };
  const videoPhu = d.videoPhu.map((v) => { const a = f(v.batDau); return a === v.batDau ? v : { ...v, batDau: tron(Math.max(0, a)) }; });
  const lop = d.lop.map((l) => {
    const a = f(l.batDau);
    const b = Math.max(a + 0.1, f(l.ketThuc));
    return a === l.batDau && b === l.ketThuc ? l : { ...l, batDau: tron(a), ketThuc: tron(b) } as Lop;
  });
  const amPhu = d.amPhu.map((m) => {
    const a = f(m.batDau);
    return a === m.batDau ? m : { ...m, batDau: tron(a), ketThuc: tron(a + (m.ketThuc - m.batDau)) };
  });
  const danhDau = d.danhDau.map((x) => { const t = f(x.t); return t === x.t ? x : { ...x, t: tron(t) }; });
  return { lop, amPhu, danhDau, anhBia: { ...d.anhBia, t: tron(f(d.anhBia.t)) }, videoPhu };
}

/** Thay clip `cu` (vị trí i) bằng `moi` cùng khúc nguồn, khác tốc độ — dời mốc trong clip theo nội dung, phía sau dồn theo. */
export function thayTocClip(d: DuAn, i: number, moi: Clip): DuAn {
  const cu = d.chuoi[i];
  const T0 = batDauClip(d.chuoi)[i];
  const D0 = daiDung(cu);
  const D1 = daiDung(moi);
  const f = (T: number) => (T <= T0 + 1e-9 ? T : T >= T0 + D0 - 1e-9 ? T + (D1 - D0) : T0 + dungTai(moi, nguonTai(cu, T - T0)));
  const m: Clip = { ...moi };
  if (cu.kfAm) m.kfAm = cu.kfAm.map(([t, db]) => [tron(t >= D0 ? t + D1 - D0 : dungTai(moi, nguonTai(cu, t))), db]);
  const chuoi = d.chuoi.map((c, k) => (k === i ? m : c));
  return { ...d, chuoi, ...doiThoiGian(d, f) };
}

export function apTocDo(d: DuAn, L: LenhTocDo): KQ {
  const i = d.chuoi.findIndex((c) => c.id === L.id);
  if (i < 0) return { duAn: d, loi: `Không có clip "${String(L.id)}".` };
  const cu = d.chuoi[i];
  if (cu.dongBang) return { duAn: d, loi: 'Clip đóng băng khung không có tốc độ — đổi độ dài bằng dongBang.' };
  const moi: Clip = { ...cu };
  if (L.preset !== undefined || L.diem !== undefined) {
    delete moi.duongCong; delete moi.diemToc; delete moi.cuaSo;
    if (L.diem) {
      const dt = chuanHoaDiemToc(L.diem);
      if (!dt) return { duAn: d, loi: 'diem cần ≥ 2 điểm [u 0..1, tốc độ 0,1..8].' };
      if (!dt.every((p) => Math.abs(p[1] - 1) < 1e-3)) moi.diemToc = dt;
    } else if (L.preset) {
      if (!(L.preset in TEN_DUONG_CONG)) return { duAn: d, loi: `Không có preset "${String(L.preset)}". Có: ${Object.keys(TEN_DUONG_CONG).join(', ')}.` };
      if (L.preset !== 'deu') moi.duongCong = L.preset;
    }
  }
  if (so(L.toc)) { const v = Math.max(TOC_MIN, Math.min(TOC_MAX, L.toc)); if (Math.abs(v - 1) < 1e-3) delete moi.toc; else moi.toc = v; }
  if (L.giuDai) { const v = tocGiuDai(moi, daiDung(cu)); if (Math.abs(v - 1) < 1e-3) delete moi.toc; else moi.toc = v; }
  if (L.tieng !== undefined) { if (L.tieng === 'tat-nhanh' || L.tieng === 'tat') moi.tiengToc = L.tieng; else delete moi.tiengToc; }
  if (L.noiSuy !== undefined) { if (L.noiSuy) moi.noiSuy = true; else delete moi.noiSuy; }
  if (!coDuongCong(moi) && (moi.toc ?? 1) === 1) delete moi.tiengToc;
  return { duAn: thayTocClip(d, i, moi) };
}

/** Lớp đang hiện ở T (bắt đầu trước, kết thúc sau) kéo dài thêm `dai`; thứ bắt đầu từ T trở đi lùi `dai`. */
function chenDoanDung(d: DuAn, T: number, dai: number): Pick<DuAn, 'lop' | 'amPhu' | 'danhDau' | 'anhBia' | 'videoPhu'> {
  const r = doiThoiGian(d, (x) => (x >= T - 1e-6 ? x + dai : x));
  if (d.lienKet === false) return r;
  r.lop = r.lop.map((l, k) => (d.lop[k].batDau < T - 1e-6 && d.lop[k].ketThuc > T + 1e-6 ? { ...l, ketThuc: tron(d.lop[k].ketThuc + dai) } : l));
  return r;
}

export function apDongBang(d: DuAn, L: LenhDongBang, apDung: ApDung): KQ {
  const dai = so(L.dai) ? Math.max(0.1, Math.min(DONG_BANG_MAX, L.dai)) : 1;
  if (typeof L.id === 'string') {
    // Sửa khung đóng băng có sẵn: độ dài (phần sau dồn theo) / zoom chậm.
    const i = d.chuoi.findIndex((c) => c.id === L.id);
    const c = d.chuoi[i];
    if (!c?.dongBang) return { duAn: d, loi: `"${L.id}" không phải clip đóng băng khung.` };
    const T0 = batDauClip(d.chuoi)[i];
    const D0 = c.dongBang;
    const D1 = so(L.dai) ? dai : D0;
    const m: Clip = { ...c, dongBang: tron(D1) };
    if (L.zoom !== undefined) { if (L.zoom) m.chuyenDong = 'zoom-vao'; else delete m.chuyenDong; }
    const x = { ...d, chuoi: d.chuoi.map((y, k) => (k === i ? m : y)), ...doiThoiGian(d, (T) => (T >= T0 + D0 - 1e-6 ? T + D1 - D0 : T)) };
    return { duAn: x, idMoi: c.id };
  }
  if (!so(L.t)) return { duAn: d, loi: 'Thiếu mốc t (giây dựng) — hoặc id của clip đóng băng để sửa.' };
  const tong = tongDaiChuoi(d.chuoi);
  const T = Math.max(0, Math.min(tong, L.t));
  const vt = viTriTrongChuoi(d.chuoi, Math.min(T, Math.max(0, tong - 1e-3)));
  if (!vt) return { duAn: d, loi: 'Bản dựng trống.' };
  const goc = d.chuoi[vt.i];
  if (goc.dongBang) return { duAn: d, loi: 'Mốc này đã là khung đóng băng — đổi độ dài bằng cách gọi lại ở mốc khác hoặc sửa clip.' };
  // Khung đứng: giây nguồn đang hiện ở T (clip ngược ⇒ giây nguồn thật đang thấy). b = a + 0,1 chỉ để qua chuẩn hoá (a + 0,05 trượt sàn `b - a < 0,05` vì số thực: 5,05 − 5 = 0,0499… ⇒ clip bị bỏ).
  const s = Math.max(0, Math.min(vt.tn, Math.max(goc.a, goc.b - 0.1)));
  const { chuoi } = tachChuoiTai(d.chuoi, T);
  const id = taoIdClip(chuoi);
  const kh: Clip = {
    id, nguon: goc.nguon, a: tron(s), b: tron(s + 0.1), amLuong: goc.amLuong, tat: true, dongBang: tron(dai),
    ...(L.zoom ? { chuyenDong: 'zoom-vao' as const } : {}),
    ...(goc.look ? { look: goc.look } : {}), ...(goc.theo ? { theo: goc.theo } : {}), ...(goc.tuZoom ? { tuZoom: goc.tuZoom } : {}),
    ...(goc.khoi ? { khoi: goc.khoi } : {}), ...(goc.vai ? { vai: goc.vai } : {}),
  };
  const dau = batDauClip(chuoi);
  let i = dau.findIndex((x) => x >= T - 0.05);
  if (i < 0) i = chuoi.length;
  let x: DuAn = { ...d, chuoi: [...chuoi.slice(0, i), kh, ...chuoi.slice(i)], ...chenDoanDung(d, T, dai) };
  if (L.tatNhac) {
    const r = apDung(x, { loai: 'datKeyframeAm', kenh: 'nhac', ha: { tu: T, den: T + dai, db: -60, mem: 0.12 } } as never);
    if (!r.loi) x = r.duAn;
  }
  if (typeof L.chu === 'string' && L.chu.trim()) {
    const r = apDung(x, { loai: 'themChu', noiDung: L.chu.trim().slice(0, 120), batDau: T, ketThuc: T + dai, kieu: { x: 0.5, y: 0.8, co: 84, dam: true } } as never);
    if (!r.loi) x = r.duAn;
  }
  return { duAn: x, idMoi: id };
}

export function apChayNguoc(d: DuAn, L: LenhChayNguoc): KQ {
  let ch = d.chuoi;
  let ids: string[];
  if (typeof L.id === 'string') {
    const c = ch.find((y) => y.id === L.id);
    if (!c) return { duAn: d, loi: `Không có clip "${L.id}".` };
    ids = [c.id];
  } else {
    if (!so(L.tu) || !so(L.den) || L.den - L.tu < 0.1) return { duAn: d, loi: 'Cần id clip, hoặc tu/den (giây dựng, den − tu ≥ 0,1).' };
    const tong = tongDaiChuoi(ch);
    const tu = Math.max(0, L.tu);
    const den = Math.min(tong, L.den);
    ch = tachChuoiTai(tachChuoiTai(ch, tu).chuoi, den).chuoi;
    const dau = batDauClip(ch);
    ids = ch.filter((c, k) => dau[k] >= tu - 0.06 && dau[k] + daiDung(c) <= den + 0.06).map((c) => c.id);
    if (!ids.length) return { duAn: d, loi: 'Khoảng quá ngắn — không có clip nào nằm trọn trong đó.' };
  }
  const trong = new Set(ids);
  const dat = (c: Clip): Clip => {
    if (c.dongBang) return c;
    const z: Clip = { ...c };
    if (L.bo) delete z.nguoc; else z.nguoc = c.nguoc ?? { a: c.a, b: c.b };
    if (L.tieng === 'tat') z.tat = true; else if (L.tieng === 'giu') z.tat = false;
    return z;
  };
  // Nhiều clip: đảo cả THỨ TỰ trong khoảng (khoảng chạy ngược = clip cuối phát trước). Chuyển cảnh vào khoảng giữ ở đầu.
  const k0 = ch.findIndex((c) => trong.has(c.id));
  const nhom = ch.slice(k0, k0 + ids.length);
  const chuyenDau = nhom[0].chuyen;
  const dao = nhom.length > 1 && !L.bo ? nhom.slice().reverse() : nhom;
  const moi = dao.map((c, k) => { const z = dat(c); if (dao !== nhom) { delete z.chuyen; if (k === 0 && chuyenDau) z.chuyen = chuyenDau; } return z; });
  return { duAn: { ...d, chuoi: [...ch.slice(0, k0), ...moi, ...ch.slice(k0 + ids.length)] }, idMoi: moi[0].id };
}
