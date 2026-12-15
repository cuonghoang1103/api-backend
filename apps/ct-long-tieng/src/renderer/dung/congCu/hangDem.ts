/**
 * Công cụ Trợ lý — HÀNG ĐỢI DỰNG ĐÊM (G4: hang_dem) và EX HẰNG NGÀY (G7: ex_hang_ngay). Việc nặng chạy ở main
 * (Whisper, launchd, cửa sổ ẩn của trình dựng); ở đây chỉ bật/tắt/khởi động và đọc trạng thái — trả ngay.
 */
import { SAN_PHAM_EX } from '../../../shared/hangDem';
import type { XuLyCongCu } from './index';

export const CONG_CU_HANG_DEM: Record<string, XuLyCongCu> = {
  hang_dem: async (o) => {
    const hd = typeof o.hanhDong === 'string' ? o.hanhDong : 'trang-thai';
    const cauHinh: Record<string, unknown> = {};
    for (const k of ['gio', 'phut', 'mau', 'preset', 'brand', 'luong']) if (o[k] !== undefined) cauHinh[k] = o[k];
    if (hd === 'bat' || hd === 'tat' || (hd === 'cau-hinh' && Object.keys(cauHinh).length)) {
      const r = await window.ctlt.hangDemDat({ ...(hd === 'cau-hinh' ? {} : { bat: hd === 'bat' }), ...(Object.keys(cauHinh).length ? { cauHinh } : {}) });
      if (!r.ok) return { loi: r.loi ?? 'Không đổi được.' };
    } else if (hd === 'chay-ngay') {
      const r = await window.ctlt.hangDemChayNgay();
      if (!r.ok) return { loi: r.loi ?? 'Không chạy được.' };
    } else if (hd !== 'trang-thai') return { loi: 'hanhDong = trang-thai | bat | tat | chay-ngay | cau-hinh.' };
    const t = await window.ctlt.hangDemTrangThai();
    const { ex: _ex, ...gon } = t;
    return { ketQua: { ...gon, goiY: `Thả video vào ${t.thuMuc.vao}; sáng ra xem ${t.thuMuc.ra}/<ngày>/ (bản nháp + bao-cao.md/.html).` } };
  },
  ex_hang_ngay: async (o, n) => {
    if (o.hanhDong !== 'trang-thai') {
      const r = await window.ctlt.exHangNgayChay(n.mucId, {
        ngonNgu: o.ngonNgu === 'vi' ? 'vi' : 'en',
        ...(typeof o.tieuDe === 'string' && o.tieuDe.trim() ? { tieuDe: o.tieuDe.trim() } : {}),
        ...(Array.isArray(o.boQua) ? { boQua: o.boQua.filter((x): x is string => typeof x === 'string') } : {}),
      });
      if (!r.ok) return { loi: r.loi ?? 'Không chạy được.' };
      return { ketQua: `Đã bắt đầu EX hằng ngày từ video đang dựng: ${SAN_PHAM_EX.map((s) => s.thuMuc).join(', ')}. Mất vài phút (Whisper + dung.sh + 3 bản xuất) — gọi ex_hang_ngay {hanhDong: "trang-thai"} để theo dõi. Không đăng gì lên mạng.` };
    }
    return { ketQua: (await window.ctlt.hangDemTrangThai()).ex };
  },
};
