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
import { capChong, danLaiTheoKhung, rGocCuaDuAn, tiLeCuaKhung } from '../../../shared/danKhung';
import type { DuAn, KhungXuat } from '../../../shared/duAn';
import type { XuLyCongCu } from './index';
import { CAU_UOC_LUONG } from '../../../shared/mocTuUoc';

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
  return { ketQua: `Đã dựng caption ${o.kieu === 'hormozi' ? 'Hormozi' : 'MrBeast'}: ${r.soCum} cụm từ ${r.soTu} từ; từ khoá nhấn: ${r.tuKhoa.slice(0, 30).join(', ') || '(không có)'}${r.thieu.length ? `; nguồn chưa có lời: ${r.thieu.join(', ')}` : ''}. Phụ đề đốt thường đã tắt.${r.uoc.length ? ` ${CAU_UOC_LUONG.replace('cắt theo từ', 'chữ nảy theo từ')}` : ''}` };
};

const KHUNG: KhungXuat[] = ['16:9', '9:16', '1:1', 'goc'];
const gio = (x: number) => `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, '0')}`;
/** Báo cáo bố cục một bản: nhóm đã dời, lớp không còn chỗ, cặp chữ còn chồng (hộp ước). */
function baoBoCuc(d: DuAn, kq: ReturnType<typeof danLaiTheoKhung>) {
  const R = tiLeCuaKhung(d.xuat.khung, rGocCuaDuAn(d)) ?? 16 / 9;
  const chong = capChong(kq.duAn, R);
  return {
    khung: d.xuat.khung, nhomDungLai: kq.soNhom,
    daDoi: kq.doi.map((x) => `${x.ten} ${x.dy > 0 ? 'xuống' : 'lên'} ${Math.round(Math.abs(x.dy) * 100)}% khung`),
    ...(kq.conChong.length ? { khongConCho: kq.conChong } : {}),
    conChong: chong.slice(0, 12).map((c) => `${gio(c.t)}–${gio(c.den)}: “${c.a.ten}” × “${c.b.ten}”`),
  };
}

/** K4b — dàn lại mẫu motion / caption theo khung + né chồng; chiXem ⇒ chỉ báo trước cho từng khung, không đổi gì. */
const danLaiKhung: XuLyCongCu = async (o, n) => {
  const ds = (Array.isArray(o.khung) ? o.khung : typeof o.khung === 'string' ? [o.khung] : []).filter((k): k is KhungXuat => KHUNG.includes(k as KhungXuat));
  if (o.chiXem === true) {
    const cac = ds.length ? ds : [n.duAn.xuat.khung];
    return { ketQua: { banXem: cac.map((k) => { const d = { ...n.duAn, xuat: { ...n.duAn.xuat, khung: k } }; return baoBoCuc(d, danLaiTheoKhung(d, { dungLai: true })); }), ghiChu: 'Chỉ xem — dự án KHÔNG đổi. Bản xuất nhiều tỉ lệ tự dàn lại như trên.' } };
  }
  if (ds.length > 1) return { loi: 'Đổi khung chỉ nhận MỘT khung (chiXem true để xem nhiều khung).' };
  const truoc = n.duAn;
  const r = n.thucHien(ds[0] && ds[0] !== truoc.xuat.khung ? { loai: 'datKhung', khung: ds[0] } : { loai: 'datKhung', danLai: true }, khoaLuot('dan-lai'));
  if (r.loi) return { loi: r.loi };
  // Số nhóm đã dựng lại = nhóm có tỉ lệ neo đổi so với trước lệnh (datKhung đã dàn xong, lượt đo sau không dựng nữa).
  const rCu = new Map(truoc.lop.filter((l) => l.danLai).map((l) => [l.id, l.danLai!.r]));
  const doiR = new Set(r.duAn.lop.filter((l) => l.danLai && rCu.has(l.id) && Math.abs(rCu.get(l.id)! - l.danLai.r) > 1e-3).map((l) => l.danLai!.nhom));
  return { ketQua: { ...baoBoCuc(r.duAn, { ...danLaiTheoKhung(r.duAn, { neChong: true }), soNhom: doiR.size }), ghiChu: 'Một ⌘Z hoàn tác. Còn chồng ⇒ rút gọn chữ / đổi thời gian một lớp, hoặc soat_ban_xuat để sửa.' } };
};

export const CONG_CU_MOTION: Record<string, XuLyCongCu> = {
  dan_lai_khung: danLaiKhung,
  mau_motion: mauMotion,
  chu_dong_tu_loi: chuDongTuLoi,
  kieu_caption: kieuCaption,
};
