/**
 * L5 — công cụ Trợ lý `tim_doan`: hỏi bằng lời trên CHỈ MỤC HIỂU VIDEO (L1) ⇒ danh sách đoạn (giây NGUỒN, điểm, lý do,
 * trích lời / chữ OCR). Phần tìm thuần ở `shared/timDoan.ts`; công cụ này KHÔNG sửa dự án — AI cắt bằng lệnh sẵn có.
 * Schema MCP: resources/mcp/cong-cu/tim-doan.json.
 */
import { timDoan, tomTatTim, VIEC_TIM, type ViecTim } from '../../../shared/timDoan';
import { docGiay } from '../../../shared/thoiGianNoi';
import type { XuLyCongCu } from './index';

const timDoanCongCu: XuLyCongCu = async (o, n) => {
  const truyVan = typeof o.truyVan === 'string' ? o.truyVan.slice(0, 500) : '';
  const action = typeof o.action === 'string' && VIEC_TIM.includes(o.action as ViecTim) ? (o.action as ViecTim) : undefined;
  const giay = docGiay(o.giay) ?? undefined;
  if (!truyVan.trim() && !action && !giay) return { loi: 'Cần truyVan (câu hỏi bằng lời) hoặc action (tim | chu | noi_hong | cuoi | hay_nhat | mo_dau | ket).' };
  if (action && (action === 'tim' || action === 'chu') && !truyVan.trim()) return { loi: `action "${action}" cần truyVan (tìm cái gì).` };
  const nguon = typeof o.nguon === 'string' ? o.nguon : '';
  if (nguon && !n.duAn.chuoi.some((c) => c.nguon === nguon)) {
    return { loi: `Nguồn "${nguon}" không có trên rãnh chính — bỏ trống = video chính, hoặc dùng mã mục từ danh_sach_video.` };
  }
  const r = await window.ctlt.hieuVideo(nguon || n.mucId, { chay: true, cho: o.cho !== false });
  if (!r.ok) return { loi: r.loi ?? 'Không đọc được chỉ mục hiểu video.' };
  if (!r.chiMuc || !r.conHan) {
    const d = r.dang;
    return { ketQua: d ? `Đang lập chỉ mục hiểu video: ${d.phanTram}%${d.chiTiet ? ` — ${d.chiTiet}` : ''}. Gọi lại tim_doan sau ít phút.` : 'Chưa có chỉ mục hiểu video — gọi hieu_video với cho: true để lập.' };
  }
  const toiDa = typeof o.toiDa === 'number' && Number.isFinite(o.toiDa) ? o.toiDa : undefined;
  return { ketQua: tomTatTim(timDoan(r.chiMuc, { truyVan, viec: action, giay, toiDa })) };
};

export const CONG_CU_TIM_DOAN: Record<string, XuLyCongCu> = { tim_doan: timDoanCongCu };
