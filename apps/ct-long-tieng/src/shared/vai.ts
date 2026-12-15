/**
 * VAI (roles, kiểu Final Cut Pro) + nhãn KHỐI (compound) của từng mục trên timeline — J2. Hàm THUẦN, có test (`khoi.test.ts`).
 *
 *   • Mỗi mục (clip rãnh chính, video phủ, lớp, âm thanh phụ) có thể mang `vai` (mã vai) và `khoi` (mã khối chứa nó).
 *     Thiếu `vai` ⇒ vai mặc định theo LOẠI mục (`DuAn.vai.macDinh`, rồi bảng sẵn `VAI_MAC_DINH`).
 *   • Vai sẵn: Thoại, Nhạc, Hiệu ứng, Chữ, Video, B-roll; người dùng thêm vai riêng (`DuAn.vai.rieng`).
 *   • Tắt một vai (`DuAn.vai.tat`) ⇒ mục của vai đó ẨN / CÂM ở xem trước VÀ bản xuất: `apVai` trả dự án "hiệu lực"
 *     (lớp + video phủ `an`, âm thanh phụ âm lượng 0, clip rãnh chính `tat`) — renderer đưa đúng dự án này vào khung xem,
 *     hộp Xuất, và main áp lại một lần nữa khi mở phiên xuất (hàm lặp lại vô hại) ⇒ xem trước = bản xuất.
 *   • Clip rãnh chính mang vai TIẾNG (mặc định Thoại): tắt vai ⇒ câm; hình rãnh chính luôn hiện (bỏ hình giữa chuỗi sẽ
 *     làm lệch giờ cả bản dựng).
 * Toán khối (gộp / tách / dời / cắt / xoá) ở `khoi.ts`.
 */
import type { AmPhu, Clip, DuAn, Lop, VideoPhu } from './duAn';

/** Loại mục để chọn vai mặc định. */
export type LoaiMucVai = 'clip' | 'videoPhu' | 'chu' | 'doHoa' | 'nhac' | 'sfx';
export const LOAI_MUC_VAI: LoaiMucVai[] = ['clip', 'videoPhu', 'chu', 'doHoa', 'nhac', 'sfx'];
export const TEN_LOAI_MUC: Record<LoaiMucVai, string> = {
  clip: 'Clip rãnh chính (tiếng)', videoPhu: 'Video phủ', chu: 'Lớp chữ', doHoa: 'Ảnh / hình / nhãn', nhac: 'Nhạc nền', sfx: 'Hiệu ứng âm',
};

/** Màu vai = biến CSS sẵn có của giao diện (không thêm mã màu mới). */
export const MAU_VAI = ['var(--viet)', 'var(--goc)', 'var(--clip-hinh)', 'var(--clip-chu)', 'var(--clip-video)', 'var(--clip-phu)', 'var(--clip-anh)', 'var(--vang)'] as const;

export interface VaiDinhNghia { id: string; ten: string; mau: number }
export const VAI_SAN: VaiDinhNghia[] = [
  { id: 'thoai', ten: 'Thoại', mau: 0 },
  { id: 'nhac', ten: 'Nhạc', mau: 1 },
  { id: 'hieu-ung', ten: 'Hiệu ứng', mau: 2 },
  { id: 'chu', ten: 'Chữ', mau: 3 },
  { id: 'video', ten: 'Video', mau: 4 },
  { id: 'broll', ten: 'B-roll', mau: 5 },
];
export const VAI_MAC_DINH: Record<LoaiMucVai, string> = { clip: 'thoai', videoPhu: 'broll', chu: 'chu', doHoa: 'video', nhac: 'nhac', sfx: 'hieu-ung' };

export interface CauHinhVai {
  /** Vai người dùng tự thêm. */
  rieng: VaiDinhNghia[];
  /** Vai đang TẮT (ẩn / câm ở xem trước và bản xuất). */
  tat: string[];
  /** Vai đang THU GỌN trên timeline (mục của vai gom vào một làn màu). */
  thuGon: string[];
  /** Vai mặc định theo loại mục (ghi đè bảng sẵn). */
  macDinh: Partial<Record<LoaiMucVai, string>>;
}

/** Định nghĩa khối (compound clip): tên + khối cha (lồng nhau). Thành viên là các mục mang `khoi` = id. */
export interface Khoi { id: string; ten: string; cha?: string }

const laMa = (v: unknown, re: RegExp): v is string => typeof v === 'string' && re.test(v);
export const RE_VAI = /^[a-z0-9][a-z0-9-]{0,30}$/;
export const RE_KHOI = /^k[0-9]{1,5}$/;

/** Trường nhóm của MỘT mục (main chuẩn hoá mọi thứ renderer gửi). */
export function chuanHoaNhomMuc(o: Record<string, unknown>): { khoi?: string; vai?: string } {
  return { ...(laMa(o.khoi, RE_KHOI) ? { khoi: o.khoi } : {}), ...(laMa(o.vai, RE_VAI) ? { vai: o.vai } : {}) };
}

export function chuanHoaCauHinhVai(v: unknown): CauHinhVai | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  const san = new Set(VAI_SAN.map((x) => x.id));
  const rieng: VaiDinhNghia[] = [];
  for (const x of Array.isArray(o.rieng) ? o.rieng.slice(0, 40) : []) {
    const r = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
    if (!laMa(r.id, RE_VAI) || san.has(r.id) || rieng.some((y) => y.id === r.id)) continue;
    const ten = typeof r.ten === 'string' ? r.ten.replace(/\u0000/g, '').trim().slice(0, 40) : '';
    const mau = typeof r.mau === 'number' && Number.isInteger(r.mau) ? ((r.mau % MAU_VAI.length) + MAU_VAI.length) % MAU_VAI.length : 6;
    rieng.push({ id: r.id, ten: ten || r.id, mau });
  }
  const co = new Set([...san, ...rieng.map((x) => x.id)]);
  const ds = (x: unknown) => [...new Set((Array.isArray(x) ? x : []).filter((y): y is string => typeof y === 'string' && co.has(y)))];
  const macDinh: Partial<Record<LoaiMucVai, string>> = {};
  const md = (o.macDinh && typeof o.macDinh === 'object' ? o.macDinh : {}) as Record<string, unknown>;
  for (const k of LOAI_MUC_VAI) if (typeof md[k] === 'string' && co.has(md[k] as string) && md[k] !== VAI_MAC_DINH[k]) macDinh[k] = md[k] as string;
  const ra: CauHinhVai = { rieng, tat: ds(o.tat), thuGon: ds(o.thuGon), macDinh };
  return rieng.length || ra.tat.length || ra.thuGon.length || Object.keys(macDinh).length ? ra : undefined;
}

export function chuanHoaDsKhoi(v: unknown): Khoi[] {
  const ra: Khoi[] = [];
  for (const x of Array.isArray(v) ? v.slice(0, 200) : []) {
    const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
    if (!laMa(o.id, RE_KHOI) || ra.some((k) => k.id === o.id)) continue;
    const ten = typeof o.ten === 'string' ? o.ten.replace(/\u0000/g, '').trim().slice(0, 60) : '';
    ra.push({ id: o.id, ten: ten || `Khối ${o.id.slice(1)}`, ...(laMa(o.cha, RE_KHOI) && o.cha !== o.id ? { cha: o.cha } : {}) });
  }
  return ra;
}

type CoNhom = { khoi?: string; vai?: string };
type DuAnNhom = Pick<DuAn, 'chuoi' | 'lop' | 'videoPhu' | 'amPhu'> & { khoi?: Khoi[] };

/**
 * Dọn nhãn khối: cha không tồn tại / vòng lặp ⇒ bỏ cha; mục trỏ khối không tồn tại ⇒ bỏ nhãn; khối không còn thành viên
 * (kể cả qua khối con) ⇒ bỏ. Không có khối nào ⇒ bỏ hẳn trường `khoi` của dự án.
 */
export function donKhoi<T extends DuAnNhom>(d: T): T {
  if (!d.khoi?.length && ![...d.chuoi, ...d.lop, ...d.videoPhu, ...d.amPhu].some((x) => (x as CoNhom).khoi)) {
    if ('khoi' in d) { const { khoi: _b, ...r } = d; return r as T; }
    return d;
  }
  let ds = (d.khoi ?? []).map((k) => ({ ...k }));
  const id = new Set(ds.map((k) => k.id));
  for (const k of ds) {
    if (k.cha && !id.has(k.cha)) delete k.cha;
    // Vòng lặp cha ⇒ cắt ở chính khối này.
    const da = new Set([k.id]);
    let c = k.cha;
    while (c) { if (da.has(c)) { delete k.cha; break; } da.add(c); c = ds.find((x) => x.id === c)?.cha; }
  }
  const bo = <M extends CoNhom>(x: M): M => { if (x.khoi && !id.has(x.khoi)) { const { khoi: _k, ...r } = x; return r as M; } return x; };
  let chuoi = d.chuoi.map(bo);
  let lop = d.lop.map(bo);
  let videoPhu = d.videoPhu.map(bo);
  let amPhu = d.amPhu.map(bo);
  // Khối rỗng: lặp tới khi ổn định (bỏ con rỗng có thể làm cha rỗng).
  for (;;) {
    const coThanh = new Set<string>();
    for (const x of [...chuoi, ...lop, ...videoPhu, ...amPhu] as CoNhom[]) {
      let c = x.khoi;
      while (c && !coThanh.has(c)) { coThanh.add(c); c = ds.find((k) => k.id === c)?.cha; }
    }
    const moi = ds.filter((k) => coThanh.has(k.id));
    if (moi.length === ds.length) break;
    ds = moi;
  }
  const con = new Set(ds.map((k) => k.id));
  if (con.size !== id.size) {
    const bo2 = <M extends CoNhom>(x: M): M => { if (x.khoi && !con.has(x.khoi)) { const { khoi: _k, ...r } = x; return r as M; } return x; };
    chuoi = chuoi.map(bo2); lop = lop.map(bo2); videoPhu = videoPhu.map(bo2); amPhu = amPhu.map(bo2);
  }
  const { khoi: _b, ...r } = d;
  return { ...r, chuoi, lop, videoPhu, amPhu, ...(ds.length ? { khoi: ds } : {}) } as unknown as T;
}

// ── Vai hiệu lực ──────────────────────────────────────────────────────────────

export function loaiMucLop(l: Lop): LoaiMucVai { return l.loai === 'chu' ? 'chu' : 'doHoa'; }

export function dsVai(d: Pick<DuAn, 'vai'>): VaiDinhNghia[] { return [...VAI_SAN, ...(d.vai?.rieng ?? [])]; }
export function timVai(d: Pick<DuAn, 'vai'>, id: string): VaiDinhNghia | undefined { return dsVai(d).find((v) => v.id === id); }
export const mauCuaVai = (v: VaiDinhNghia | undefined): string => MAU_VAI[(v?.mau ?? 6) % MAU_VAI.length];

/** Vai hiệu lực của một mục: vai gán riêng (nếu còn tồn tại) ⇒ vai mặc định của loại (dự án) ⇒ bảng sẵn. */
export function vaiCua(d: Pick<DuAn, 'vai'>, loai: LoaiMucVai, x: { vai?: string }): string {
  if (x.vai && (VAI_SAN.some((v) => v.id === x.vai) || d.vai?.rieng.some((v) => v.id === x.vai))) return x.vai;
  return d.vai?.macDinh[loai] ?? VAI_MAC_DINH[loai];
}
export const vaiClip = (d: Pick<DuAn, 'vai'>, c: Clip) => vaiCua(d, 'clip', c);
export const vaiVideoPhu = (d: Pick<DuAn, 'vai'>, v: VideoPhu) => vaiCua(d, 'videoPhu', v);
export const vaiLop = (d: Pick<DuAn, 'vai'>, l: Lop) => vaiCua(d, loaiMucLop(l), l);
export const vaiAmPhu = (d: Pick<DuAn, 'vai'>, m: AmPhu) => vaiCua(d, m.kieu === 'sfx' ? 'sfx' : 'nhac', m);

/** Áp một bộ lọc vai: `giu(vai)` false ⇒ mục bị ẩn / câm. Giữ nguyên đối tượng mục không đổi. */
function locVai(d: DuAn, giu: (vai: string) => boolean): DuAn {
  return {
    ...d,
    chuoi: d.chuoi.map((c) => (!c.tat && !giu(vaiClip(d, c)) ? { ...c, tat: true } : c)),
    videoPhu: d.videoPhu.map((v) => (!v.an && !giu(vaiVideoPhu(d, v)) ? { ...v, an: true } : v)),
    lop: d.lop.map((l) => (!l.an && !giu(vaiLop(d, l)) ? { ...l, an: true } as Lop : l)),
    amPhu: d.amPhu.map((m) => (m.amLuong > 0 && !giu(vaiAmPhu(d, m)) ? { ...m, amLuong: 0 } : m)),
  };
}

const boNhoApVai = new WeakMap<DuAn, DuAn>();
/**
 * Dự án HIỆU LỰC cho xem trước + xuất: mục của vai đang tắt bị ẩn / câm. Không vai nào tắt ⇒ trả CHÍNH đối tượng (giữ
 * nguyên tham chiếu cho React). Gọi lại trên kết quả không đổi gì (main áp lần nữa lúc mở phiên xuất).
 */
export function apVai(d: DuAn): DuAn {
  const tat = d.vai?.tat;
  if (!tat?.length) return d;
  const cu = boNhoApVai.get(d);
  if (cu) return cu;
  const s = new Set(tat);
  const ra = locVai(d, (v) => !s.has(v));
  boNhoApVai.set(d, ra);
  return ra;
}

/** Dự án chỉ còn TIẾNG của một vai (để xuất stem): mọi tiếng khác câm. Không chuẩn hoá −14 LUFS, không lùi nhạc theo giọng. */
export function duAnStem(d: DuAn, vai: string): DuAn {
  const x = locVai(apVai(d), (v) => v === vai);
  return { ...x, amThanh: { ...x.amThanh, chuanHoa: false, giamNhacKhiNoi: false } };
}

/** Các vai đang CÓ TIẾNG trong dự án hiệu lực (theo thứ tự danh sách vai) — mỗi vai một tệp stem. */
export function vaiCoTieng(d: DuAn): string[] {
  const h = apVai(d);
  const co = new Set<string>();
  if (h.amThanh.ranh !== 'tat' && h.amThanh.amLuong > 0) for (const c of h.chuoi) if (!c.tat && c.amLuong > 0) co.add(vaiClip(h, c));
  for (const v of h.videoPhu) if (!v.an && v.amLuong > 0) co.add(vaiVideoPhu(h, v));
  for (const m of h.amPhu) if (m.amLuong > 0) co.add(vaiAmPhu(h, m));
  return dsVai(h).map((v) => v.id).filter((id) => co.has(id));
}

/** Tên tệp stem an toàn (không dấu): "Thoại" ⇒ "thoai". */
export function tenTepVai(ten: string): string {
  const s = ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
  return s || 'vai';
}

// ── Lệnh vai (lenh.ts gọi) ─────────────────────────────────────────────────────

type KQV = { duAn: DuAn; loi?: string; idMoi?: string };
const cauHinh = (d: DuAn): CauHinhVai => d.vai ?? { rieng: [], tat: [], thuGon: [], macDinh: {} };
const ganCauHinh = (d: DuAn, v: CauHinhVai): DuAn => {
  const c = chuanHoaCauHinhVai(v);
  if (c) return { ...d, vai: c };
  const { vai: _b, ...r } = d;
  return r as DuAn;
};
const goiYVai = (d: DuAn) => dsVai(d).map((v) => `${v.id} (${v.ten})`).join(', ');

/** Tìm vai theo mã HOẶC tên (không phân biệt hoa thường / dấu). */
export function giaiVai(d: DuAn, v: unknown): string | null {
  if (typeof v !== 'string' || !v.trim()) return null;
  const s = v.trim();
  const ds = dsVai(d);
  return (ds.find((x) => x.id === s) ?? ds.find((x) => tenTepVai(x.ten) === tenTepVai(s)) ?? ds.find((x) => x.id === tenTepVai(s)))?.id ?? null;
}

/**
 * Gán vai cho các mục theo mã (clip / lớp / video phủ / âm phụ; mã khối ⇒ mọi thành viên của khối). vai null ⇒ bỏ vai
 * riêng (về mặc định theo loại).
 */
export function ganVai(d: DuAn, ids: unknown, vai: unknown, thanhVienKhoi: (id: string) => string[] | null): KQV {
  const ds = (Array.isArray(ids) ? ids : typeof ids === 'string' ? [ids] : []).filter((x): x is string => typeof x === 'string');
  if (!ds.length) return { duAn: d, loi: 'Cần ids (mã mục hoặc mã khối).' };
  let ma: string | null = null;
  if (vai !== null && vai !== undefined && vai !== '') {
    ma = giaiVai(d, vai);
    if (!ma) return { duAn: d, loi: `Không có vai "${String(vai)}" — có: ${goiYVai(d)} (thêm vai riêng bằng datVai {them: {ten}}).` };
  }
  const tap = new Set<string>();
  for (const id of ds) {
    const tv = thanhVienKhoi(id);
    if (tv) tv.forEach((x) => tap.add(x)); else tap.add(id);
  }
  let trung = 0;
  const f = <M extends { id: string; vai?: string }>(x: M): M => {
    if (!tap.has(x.id)) return x;
    trung += 1;
    if (ma === null) { if (!x.vai) return x; const { vai: _v, ...r } = x; return r as M; }
    return { ...x, vai: ma };
  };
  const ra = { ...d, chuoi: d.chuoi.map(f), lop: d.lop.map(f), videoPhu: d.videoPhu.map(f), amPhu: d.amPhu.map(f) };
  if (!trung) return { duAn: d, loi: `Không có mục nào khớp: ${ds.join(', ')}.` };
  return { duAn: ra };
}

/** Bật/tắt vai (ẩn/câm ở xem trước + bản xuất) và/hoặc thu gọn vai trên timeline. */
export function batTatVai(d: DuAn, vai: unknown, bat?: unknown, thuGon?: unknown): KQV {
  const ma = giaiVai(d, vai);
  if (!ma) return { duAn: d, loi: `Không có vai "${String(vai)}" — có: ${goiYVai(d)}.` };
  if (typeof bat !== 'boolean' && typeof thuGon !== 'boolean') return { duAn: d, loi: 'Cần bat (true/false) và/hoặc thuGon (true/false).' };
  const c = cauHinh(d);
  const doi = (ds: string[], co: boolean) => (co ? [...new Set([...ds, ma])] : ds.filter((x) => x !== ma));
  return { duAn: ganCauHinh(d, { ...c, ...(typeof bat === 'boolean' ? { tat: doi(c.tat, !bat) } : {}), ...(typeof thuGon === 'boolean' ? { thuGon: doi(c.thuGon, thuGon) } : {}) }) };
}

/** Quản lý vai: thêm vai riêng {ten, mau?}, đổi tên {id, ten}, xoá vai riêng, đặt vai mặc định theo loại mục. */
export function datVai(d: DuAn, p: { them?: { ten?: unknown; mau?: unknown }; doiTen?: { id?: unknown; ten?: unknown }; xoa?: unknown; macDinh?: Record<string, unknown> }): KQV {
  let c = cauHinh(d);
  let x = d;
  let idMoi: string | undefined;
  let lam = false;
  if (p.them && typeof p.them === 'object') {
    const ten = typeof p.them.ten === 'string' ? p.them.ten.trim().slice(0, 40) : '';
    if (!ten) return { duAn: d, loi: 'Vai mới cần tên.' };
    const cu = giaiVai(d, ten);
    if (cu) return { duAn: d, loi: `Đã có vai "${ten}" (${cu}).` };
    if (c.rieng.length >= 40) return { duAn: d, loi: 'Tối đa 40 vai riêng.' };
    let id = tenTepVai(ten);
    const co = new Set(dsVai(d).map((v) => v.id));
    for (let n = 2; co.has(id); n += 1) id = `${tenTepVai(ten).slice(0, 27)}-${n}`;
    const mau = typeof p.them.mau === 'number' ? p.them.mau : 6 + c.rieng.length;
    c = { ...c, rieng: [...c.rieng, { id, ten, mau }] };
    idMoi = id;
    lam = true;
  }
  if (p.doiTen && typeof p.doiTen === 'object') {
    const id = giaiVai(d, p.doiTen.id);
    const ten = typeof p.doiTen.ten === 'string' ? p.doiTen.ten.trim().slice(0, 40) : '';
    if (!id || !c.rieng.some((v) => v.id === id)) return { duAn: d, loi: 'Chỉ đổi tên được vai riêng (vai sẵn giữ tên).' };
    if (!ten) return { duAn: d, loi: 'Tên vai trống.' };
    c = { ...c, rieng: c.rieng.map((v) => (v.id === id ? { ...v, ten } : v)) };
    lam = true;
  }
  if (p.xoa !== undefined) {
    const id = giaiVai(d, p.xoa);
    if (!id || !c.rieng.some((v) => v.id === id)) return { duAn: d, loi: 'Chỉ xoá được vai riêng.' };
    c = { ...c, rieng: c.rieng.filter((v) => v.id !== id) };
    const bo = <M extends { vai?: string }>(m: M): M => { if (m.vai !== id) return m; const { vai: _v, ...r } = m; return r as M; };
    x = { ...x, chuoi: x.chuoi.map(bo), lop: x.lop.map(bo), videoPhu: x.videoPhu.map(bo), amPhu: x.amPhu.map(bo) };
    lam = true;
  }
  if (p.macDinh && typeof p.macDinh === 'object') {
    const md = { ...c.macDinh };
    for (const [k, v] of Object.entries(p.macDinh)) {
      if (!(LOAI_MUC_VAI as string[]).includes(k)) return { duAn: d, loi: `Loại mục "${k}" không có — dùng: ${LOAI_MUC_VAI.join(', ')}.` };
      if (v === null || v === '') { delete md[k as LoaiMucVai]; continue; }
      const id = typeof v === 'string' ? (c.rieng.find((r) => r.id === v || tenTepVai(r.ten) === tenTepVai(v))?.id ?? giaiVai(d, v)) : null;
      if (!id) return { duAn: d, loi: `Không có vai "${String(v)}" — có: ${goiYVai(d)}.` };
      md[k as LoaiMucVai] = id;
    }
    c = { ...c, macDinh: md };
    lam = true;
  }
  if (!lam) return { duAn: d, loi: 'Cần them / doiTen / xoa / macDinh.' };
  return { duAn: ganCauHinh(x, c), ...(idMoi ? { idMoi } : {}) };
}
