/**
 * Công cụ Trợ lý nhóm LỚP HÌNH (J4): them_hinh, khoanh, ve_dan, bieu_thuc. Mỗi lượt gọi = MỘT bước ⌘Z (gộp theo
 * khoá lượt của Trợ lý, hoặc khoá riêng). Đi qua lệnh themHinh / veDanHinh / datBieuThuc (shared/lenh.ts) — cùng
 * đường với bảng thuộc tính và công cụ vẽ trên khung xem. Schema MCP: resources/mcp/cong-cu/hinh.json.
 */
import type { KieuHinh, LopHinh } from '../../../shared/duAn';
import { TIEN_TO_LUOT, type Lenh } from '../../../shared/lenh';
import { THUOC_TINH_BT, type ThuocTinhBt } from '../../../shared/bieuThuc';
import { diemTuyetDoi } from '../../../shared/hinh';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const laDiem = (v: unknown): v is [number, number] => Array.isArray(v) && v.length >= 2 && so(v[0]) && so(v[1]);
const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const tron = (x: number) => Math.round(x * 1000) / 1000;

const LOAI: Record<string, { kieu: KieuHinh; muiDau?: boolean }> = {
  'chu-nhat': { kieu: 'chu-nhat' }, khung: { kieu: 'khung' }, elip: { kieu: 'tron' }, tron: { kieu: 'tron' }, 'da-giac': { kieu: 'da-giac' },
  sao: { kieu: 'sao' }, duong: { kieu: 'duong' }, 'mui-ten': { kieu: 'duong', muiDau: true }, 'tu-do': { kieu: 'tu-do' },
};

/** Tóm tắt lớp hình cho mô hình đọc lại. */
function tomTat(l: LopHinh): Record<string, unknown> {
  return {
    id: l.id, kieu: l.kieu, batDau: tron(l.batDau), ketThuc: tron(l.ketThuc), x: tron(l.x), y: tron(l.y), rong: tron(l.rong), cao: tron(l.cao),
    ...(l.diem ? { diemKhung: diemTuyetDoi(l).map((p) => [tron(p[0]), tron(p[1])]) } : {}),
    ...(l.khoa?.some((k) => k.veDen !== undefined || k.veTu !== undefined) ? { veDan: l.khoa.filter((k) => k.veDen !== undefined || k.veTu !== undefined).map((k) => ({ giay: tron(l.batDau + k.t), veTu: k.veTu, veDen: k.veDen })) } : {}),
    ...(l.bieuThuc ? { bieuThuc: l.bieuThuc } : {}),
  };
}

/** Chạy một chuỗi lệnh trong MỘT bước ⌘Z; lỗi giữa chừng ⇒ báo lỗi (các bước trước vẫn nằm trong cùng lượt để hoàn tác một lần). */
function chay(n: NguCanhTroLy, ds: (id: string | undefined) => Lenh[], ten: string): { id?: string; loi?: string; duAn?: NguCanhTroLy['duAn'] } {
  const gop = layLuotGop() ?? `${TIEN_TO_LUOT}hinh-${ten}-${Date.now()}`;
  let id: string | undefined;
  let duAn = n.duAn;
  const dsL = ds(undefined);
  for (let i = 0; i < dsL.length; i += 1) {
    const lenh = i === 0 ? dsL[0] : ({ ...dsL[i], id: (dsL[i] as { id?: string }).id ?? id } as Lenh);
    const r = n.thucHien(lenh, gop);
    if (r.loi) return { loi: r.loi, id };
    if (i === 0 && r.idMoi) id = r.idMoi;
    duAn = r.duAn ?? duAn;
  }
  return { id, duAn };
}

/** Dựng chuỗi lệnh themHinh (+ veDanHinh + datBieuThuc) từ tham số công cụ them_hinh. */
export function lenhThemHinh(o: Record<string, unknown>, tMacDinh: number): Lenh[] | string {
  const loai = typeof o.loai === 'string' ? LOAI[o.loai] : undefined;
  if (!loai) return `loai phải là một trong: ${Object.keys(LOAI).join(', ')}.`;
  const batDau = so(o.batDau) ? Math.max(0, o.batDau) : tMacDinh;
  const ketThuc = so(o.ketThuc) && o.ketThuc > batDau ? o.ketThuc : batDau + (so(o.dai) && o.dai > 0 ? o.dai : 4);
  const tt: Record<string, unknown> = {};
  for (const k of ['x', 'y', 'rong', 'cao', 'xoay', 'doMo', 'soCanh', 'trong', 'bo', 'netDut', 'day'] as const) if (so(o[k])) tt[k] = o[k];
  for (const k of ['cong', 'kin', 'muiDuoi', 'muiDau'] as const) if (typeof o[k] === 'boolean') tt[k] = o[k];
  if (loai.muiDau && tt.muiDau === undefined) tt.muiDau = true;
  const laNet = loai.kieu === 'duong' || loai.kieu === 'tu-do' || loai.kieu === 'khung';
  // Màu: hình nét (đường, mũi tên, khung, khoanh) dùng `mau` cho nét; hình khối thì `mau` là màu tô.
  const mau = laMau(o.mau) ? o.mau : '#ffd400';
  const vien = (typeof o.vien === 'object' && o.vien ? o.vien : {}) as Record<string, unknown>;
  if (laNet) { tt.mauVien = laMau(vien.mau) ? vien.mau : mau; tt.mau = mau; tt.doMoNen = so(o.doMoTo) ? o.doMoTo : 0; }
  else { tt.mau = mau; tt.doMoNen = so(o.doMoTo) ? o.doMoTo : 1; tt.mauVien = laMau(vien.mau) ? vien.mau : mau; if (!so(vien.day) && !so(o.day)) tt.day = 0; }
  if (so(vien.day)) tt.day = vien.day;
  else if (laNet && !so(o.day)) tt.day = 8;
  if (so(vien.netDut)) tt.netDut = vien.netDut;
  if (loai.kieu === 'tron' && laNet === false && o.loai === 'elip' && o.chiVien === true) tt.doMoNen = 0;
  const lenh: Lenh = { loai: 'themHinh', kieu: loai.kieu, batDau, ketThuc, thuocTinh: tt };
  if ((loai.kieu === 'duong') && laDiem(o.tu) && laDiem(o.den)) Object.assign(lenh, { tu: o.tu, den: o.den });
  else if (loai.kieu === 'duong') return 'Đường / mũi tên cần tu [x, y] và den [x, y] (toạ độ khung 0..1, mũi nhọn ở den).';
  if (loai.kieu === 'tu-do') {
    const ds = Array.isArray(o.diem) ? o.diem.filter(laDiem) : [];
    if (ds.length < 2) return 'Đường tự do cần diem [[x, y], …] (ít nhất 2 điểm, toạ độ khung 0..1).';
    Object.assign(lenh, { diemKhung: ds });
  }
  const ra: Lenh[] = [lenh];
  const vd = (typeof o.veDan === 'object' && o.veDan ? o.veDan : null) as Record<string, unknown> | null;
  if (vd) ra.push({ loai: 'veDanHinh', id: '', batDau: so(vd.tu) ? vd.tu : batDau, dai: so(vd.dai) ? vd.dai : 0.6, ...(vd.xoaDan === true ? { xoaDan: {} } : {}) } as Lenh);
  const bt = (typeof o.bieuThuc === 'object' && o.bieuThuc ? o.bieuThuc : {}) as Record<string, unknown>;
  for (const [k, v] of Object.entries(bt)) if ((THUOC_TINH_BT as readonly string[]).includes(k) && typeof v === 'string') ra.push({ loai: 'datBieuThuc', id: '', thuocTinh: k as ThuocTinhBt, bieuThuc: v } as Lenh);
  return ra.map((l, i) => (i && (l as { id?: string }).id === '' ? ({ ...l, id: undefined } as unknown as Lenh) : l));
}

export const CONG_CU_HINH: Record<string, XuLyCongCu> = {
  them_hinh: async (o, n) => {
    const ds = lenhThemHinh(o, n.t);
    if (typeof ds === 'string') return { loi: ds };
    const r = chay(n, () => ds, 'them');
    if (r.loi || !r.id) return { loi: r.loi ?? 'Không thêm được hình.' };
    const l = r.duAn?.lop.find((x) => x.id === r.id);
    return { ketQua: { daThem: l && l.loai === 'hinh' ? tomTat(l) : { id: r.id }, ghiChu: 'Kiểm bằng xem_khung ở giữa thời gian hiện (và giữa lúc vẽ dần nếu có). Sửa tiếp: thuc_hien_lenh suaLop / veDanHinh / datBieuThuc.' } };
  },
  khoanh: async (o, n) => {
    if (!so(o.x) || !so(o.y)) return { loi: 'khoanh cần x, y (tâm chỗ cần khoanh, toạ độ khung 0..1).' };
    const t = so(o.t) ? Math.max(0, o.t) : n.t;
    const ds = lenhThemHinh({
      loai: o.kieu === 'chu-nhat' ? 'khung' : 'elip', chiVien: true, x: o.x, y: o.y, rong: so(o.rong) ? o.rong : 0.16, cao: so(o.cao) ? o.cao : 0.12,
      batDau: t, dai: so(o.dai) ? o.dai : 3, mau: o.mau, day: so(o.day) ? o.day : 8, bo: 18, xoay: so(o.xoay) ? o.xoay : -4,
      veDan: { tu: t, dai: so(o.veDan) ? o.veDan : 0.6 },
    }, n.t);
    if (typeof ds === 'string') return { loi: ds };
    // Elip khoanh: chỉ nét, không tô.
    const dau = ds[0] as Extract<Lenh, { loai: 'themHinh' }>;
    dau.thuocTinh = { ...dau.thuocTinh, doMoNen: 0, mauVien: laMau(o.mau) ? o.mau : '#ff3b30', mau: laMau(o.mau) ? o.mau : '#ff3b30' };
    const r = chay(n, () => ds, 'khoanh');
    if (r.loi || !r.id) return { loi: r.loi ?? 'Không khoanh được.' };
    const l = r.duAn?.lop.find((x) => x.id === r.id);
    return { ketQua: { daKhoanh: l && l.loai === 'hinh' ? tomTat(l) : { id: r.id } } };
  },
  ve_dan: async (o, n) => {
    if (typeof o.id !== 'string') return { loi: 'Thiếu id lớp hình.' };
    const r = chay(n, () => [{ loai: 'veDanHinh', id: o.id as string, ...(so(o.batDau) ? { batDau: o.batDau } : {}), ...(so(o.dai) ? { dai: o.dai } : {}), ...(typeof o.em === 'string' ? { em: o.em } : {}), ...(typeof o.xoaDan === 'object' && o.xoaDan ? { xoaDan: o.xoaDan } : {}), ...(o.bo === true ? { bo: true } : {}) } as Lenh], 've-dan');
    if (r.loi) return { loi: r.loi };
    const l = r.duAn?.lop.find((x) => x.id === o.id);
    return { ketQua: l && l.loai === 'hinh' ? tomTat(l) : { daAp: true } };
  },
  bieu_thuc: async (o, n) => {
    if (typeof o.id !== 'string') return { loi: 'Thiếu id lớp.' };
    const cap: Array<[string, unknown]> = typeof o.ds === 'object' && o.ds ? Object.entries(o.ds as Record<string, unknown>) : [[String(o.thuocTinh), o.bieuThuc ?? null]];
    if (!cap.length) return { loi: 'Thiếu thuocTinh + bieuThuc (hoặc ds {thuocTinh: bieuThuc}).' };
    const r = chay(n, () => cap.map(([k, v]) => ({ loai: 'datBieuThuc', id: o.id as string, thuocTinh: k as ThuocTinhBt, bieuThuc: typeof v === 'string' && v ? v : null } as Lenh)), 'bieu-thuc');
    if (r.loi) return { loi: r.loi };
    const l = r.duAn?.lop.find((x) => x.id === o.id);
    return { ketQua: { id: o.id, bieuThuc: l?.bieuThuc ?? {} } };
  },
};
