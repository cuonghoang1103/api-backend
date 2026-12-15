/**
 * Công cụ Trợ lý nhóm KHO (kho lõi + Meme & hài): tìm chỗ vấp để chèn SFX đúng chỗ, ghi nguồn của dự án, tải mục kho.
 * Schema MCP: resources/mcp/cong-cu/kho.json.
 */
import { canhBaoPhanPhoiLai, choVapTheoChuoi, ghiNguonChoDuAn, mucKhongPhanPhoiLai } from '../../../shared/khoLoi';
import type { XuLyCongCu } from './index';

export const CONG_CU_KHO: Record<string, XuLyCongCu> = {
  /** Chỗ người nói vấp (từ đệm ờ/ừm… + ngập ngừng) theo giây DỰNG — KHÔNG cắt gì. */
  async tim_cho_vap(o, n) {
    const ds = [...new Set(n.duAn.chuoi.map((c) => c.nguon))];
    const ban = n.duAn.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
    const r = await window.ctlt.tuDem(n.mucId, ban, ds);
    if (!r.ok || !r.khoang) return { loi: r.loi ?? 'Không dò được chỗ vấp.' };
    const cho = choVapTheoChuoi(n.duAn.chuoi, r.khoang).filter((c) => o.chiTuDem !== true || c.ly === 'tu');
    if (!cho.length) {
      return { ketQua: r.thieu?.length ? 'Chưa có mốc từng từ — gọi tao_phu_de cho các nguồn này trước rồi gọi lại.' : 'Không thấy chỗ vấp / từ đệm nào trên bản dựng.' };
    }
    return {
      ketQua: {
        soCho: cho.length,
        cho: cho.slice(0, 100).map((c) => ({ t: c.t, dai: c.dai, ly: c.ly === 'tu' ? 'từ đệm (ờ/ừm…)' : 'ngập ngừng', ...(c.daCat ? { daCat: 'đã cắt — mốc ở mối nối' } : {}) })),
        goiY: 'Chèn SFX: them_tu_kho {tim: "tiếng cười", loai: "meme", batDau: t} cho từng chỗ (một lượt = một bước ⌘Z). Muốn bỏ hẳn chỗ vấp thì dùng cat_tu_dem.',
      },
    };
  },
  /** Ghi nguồn cho gói đăng bài: mục kho đang dùng + đoạn văn bản bắt buộc (CC-BY…). */
  async ghi_nguon_du_an(_o, n) {
    const g = ghiNguonChoDuAn(n.duAn, n.kho);
    const canhBao = canhBaoPhanPhoiLai(mucKhongPhanPhoiLai(n.duAn, n.kho));
    return { ketQua: g.muc.length ? { ...g, ...(canhBao ? { canhBao } : {}) } : 'Dự án chưa dùng mục kho nào.' };
  },
  /** Tải tệp của mục kho không đóng gói (đường tải miễn phí của kho). */
  async tai_kho(o, n) {
    const m = n.kho.find((x) => x.id === o.id);
    if (!m) return { loi: 'Không có mục kho này — lấy id từ doc_kho.' };
    const r = await window.ctlt.khoTai(m.id);
    return r.ok ? { ketQua: r.daCo ? `"${m.tenVi}" đã có trên máy.` : `Đã tải "${m.tenVi}".` } : { loi: r.loi ?? 'Không tải được.' };
  },
};
