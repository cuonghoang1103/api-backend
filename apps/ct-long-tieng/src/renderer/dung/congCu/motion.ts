/**
 * Công cụ Trợ lý nhóm MOTION CREATOR (K4): mau_motion (24 mẫu thư viện theo brand), chu_dong_tu_loi (kinetic
 * typography cho một đoạn lời), kieu_caption (caption Hormozi / MrBeast = kiểu mới của phụ đề động). Mỗi lượt gọi =
 * MỘT bước ⌘Z (gộp theo khoá lượt của Trợ lý, hoặc khoá riêng). Schema MCP: resources/mcp/cong-cu/motion.json.
 */
import { NHOM_MAU_MOTION, THU_VIEN_MOTION } from '../../../shared/thuVienMotion';
import { KIEU_KINETIC, laKieuCaption, type KieuKinetic } from '../../../shared/chuDongLoi';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { layLuotGop } from '../troLyCongCu';
import { chenMauMotion, dungCaption, dungKinetic, timMau } from '../motionDung';
import type { XuLyCongCu } from './index';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const dsChu = (v: unknown): string[] | undefined => {
  if (typeof v === 'string' && v.trim()) return v.split('\n').map((x) => x.trim()).filter(Boolean);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean).slice(0, 8) : undefined;
};
const laDiem = (v: unknown): v is [number, number] => Array.isArray(v) && v.length >= 2 && so(v[0]) && so(v[1]);
const khoaLuot = (ten: string) => layLuotGop() ?? `${TIEN_TO_LUOT}motion-${ten}-${Date.now()}`;

/** Danh sách mẫu (gọn) cho mô hình chọn. */
const danhSach = (nhom?: unknown) => NHOM_MAU_MOTION.filter((g) => !nhom || g.ma === nhom).map((g) => ({
  nhom: g.ma, tenNhom: g.ten,
  mau: THU_VIEN_MOTION.filter((m) => m.nhom === g.ma).map((m) => ({ ma: m.ma, ten: m.ten, moTa: m.moTa, chuMau: m.chu, ...(m.canDiem ? { canDiem: true } : {}) })),
}));

const mauMotion: XuLyCongCu = async (o, n) => {
  const ten = typeof o.ten === 'string' ? o.ten : typeof o.ma === 'string' ? o.ma : '';
  if (!ten) return { ketQua: { huongDan: 'Gọi lại với ten = mã mẫu (vd "lt-kinh-mo").', nhom: danhSach(o.nhom) } };
  const m = timMau(ten, o.nhom);
  if (!m) return { loi: `Không có mẫu "${ten}". Có: ${THU_VIEN_MOTION.map((x) => x.ma).join(', ')}.` };
  const batDau = so(o.t) ? Math.max(0, o.t) : so(o.batDau) ? Math.max(0, o.batDau) : n.t;
  const ketThuc = so(o.ketThuc) && o.ketThuc > batDau ? o.ketThuc : so(o.dai) && o.dai > 0.5 ? batDau + o.dai : undefined;
  const r = await chenMauMotion(n.mucId, n.duAn, n.thucHien, m.ma, {
    batDau, ...(ketThuc ? { ketThuc } : {}), chu: dsChu(o.chu), ...(laDiem(o.diem) ? { diem: [o.diem[0], o.diem[1]] } : {}),
    ...(so(o.tu) ? { tu: o.tu } : {}), ...(so(o.den) ? { den: o.den } : {}),
  }, khoaLuot(m.ma));
  if (r.loi) return { loi: r.loi };
  return { ketQua: { mau: m.ma, ten: m.ten, nhom: m.nhom, batDau, lop: r.ids, goiY: m.canDiem && !laDiem(o.diem) ? 'Callout chưa có diem — mặc định chỉ vào [0.62, 0.42]; xem_khung rồi gọi lại với diem [x, y] đúng chỗ.' : 'Một ⌘Z gỡ cả mẫu; sửa từng lớp bằng suaLop.' } };
};

const chuDongTuLoi: XuLyCongCu = async (o, n) => {
  const tu = so(o.tu) ? Math.max(0, o.tu) : n.t;
  const den = so(o.den) && o.den > tu ? o.den : tu + 4;
  const kieu = (typeof o.kieu === 'string' && o.kieu in KIEU_KINETIC ? o.kieu : 'nhay') as KieuKinetic;
  const r = await dungKinetic(n.mucId, n.duAn, n.thucHien, tu, den, kieu, { tuKhoa: dsChu(o.tuKhoa) }, khoaLuot('kinetic'));
  if (r.loi) return { loi: r.loi };
  return { ketQua: `Đã biến ${tu.toFixed(1)}–${den.toFixed(1)} s thành chữ động (${KIEU_KINETIC[kieu].ten}): ${r.ids.length} lớp — ${r.chu}. Nếu phụ đề động đang chồng cùng đoạn, cân nhắc ẩn bớt.` };
};

const kieuCaption: XuLyCongCu = async (o, n) => {
  if (!laKieuCaption(o.kieu)) return { loi: 'kieu phải là "hormozi" hoặc "mrbeast".' };
  const emoji = typeof o.emoji === 'boolean' ? o.emoji : o.emoji && typeof o.emoji === 'object' ? o.emoji as Record<string, string> : undefined;
  const r = await dungCaption(n.mucId, n.duAn, n.thucHien, o.kieu, {
    tuKhoa: dsChu(o.tuKhoa), emoji, ...(so(o.y) ? { y: o.y } : {}), ...(so(o.co) ? { co: o.co } : {}), ...(so(o.tu) ? { tu: o.tu } : {}), ...(so(o.den) ? { den: o.den } : {}),
  }, khoaLuot(`caption-${o.kieu}`));
  if (r.loi) return { loi: r.loi };
  return { ketQua: `Đã dựng caption ${o.kieu === 'hormozi' ? 'Hormozi' : 'MrBeast'}: ${r.soCum} cụm từ ${r.soTu} từ; từ khoá nhấn: ${r.tuKhoa.slice(0, 30).join(', ') || '(không có)'}${r.thieu.length ? `; nguồn chưa có mốc từ: ${r.thieu.join(', ')}` : ''}. Phụ đề đốt thường đã tắt.` };
};

export const CONG_CU_MOTION: Record<string, XuLyCongCu> = {
  mau_motion: mauMotion,
  chu_dong_tu_loi: chuDongTuLoi,
  kieu_caption: kieuCaption,
};
