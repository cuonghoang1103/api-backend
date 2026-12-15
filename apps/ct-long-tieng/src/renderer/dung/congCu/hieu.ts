/**
 * L1 — công cụ Trợ lý `hieu_video`: đọc CHỈ MỤC HIỂU VIDEO (lập ở main/hieuVideo.ts, phần thuần shared/hieuVideo.ts) theo
 * mức chi tiết + khoảng thời gian, trả câu tóm tắt ít token (không đổ JSON). Schema MCP: resources/mcp/cong-cu/hieu.json.
 */
import { MUC_DO_HIEU, tomTatHieu, type MucDoHieu } from '../../../shared/hieuVideo';
import { docGiay } from '../../../shared/thoiGianNoi';
import type { XuLyCongCu } from './index';

const hieuVideo: XuLyCongCu = async (o, n) => {
  const mucDo: MucDoHieu = MUC_DO_HIEU.includes(o.mucDo as MucDoHieu) ? (o.mucDo as MucDoHieu) : 'tom-tat';
  const nguon = typeof o.nguon === 'string' ? o.nguon : '';
  if (nguon && !n.duAn.chuoi.some((c) => c.nguon === nguon) && !n.duAn.amPhu.some((x) => (x as { nguon?: string }).nguon === nguon)) {
    return { loi: `Nguồn "${nguon}" không có trong dự án — bỏ trống = video chính, hoặc dùng mã mục từ danh_sach_video với nguon.` };
  }
  const muc = nguon || n.mucId;
  const cho = o.cho !== false;
  const r = await window.ctlt.hieuVideo(muc, { chay: true, cho, lamLai: o.lamLai === true, chepLoi: o.chepLoi !== false, anh: o.anh === true });
  if (!r.ok) return { loi: r.loi ?? 'Không lập được chỉ mục hiểu video.' };
  if (!r.chiMuc || !r.conHan) {
    const d = r.dang;
    return { ketQua: d ? `Đang lập chỉ mục hiểu video: ${d.phanTram}%${d.chiTiet ? ` — ${d.chiTiet}` : ''}. Gọi lại hieu_video sau ít phút (hoặc cho: true để đợi).` : 'Chưa có chỉ mục hiểu video — gọi hieu_video với cho: true để lập.' };
  }
  const tu = docGiay(o.tu) ?? 0;
  const den = docGiay(o.den) ?? Infinity;
  const van = tomTatHieu(r.chiMuc, mucDo, Math.max(0, tu), den > tu ? den : Infinity);
  return r.anh ? ({ ketQua: `${van}\n(Ảnh: contact sheet, mỗi ô ghi "#cảnh m:ss" giây nguồn.)`, anh: [r.anh] } as { ketQua: unknown }) : { ketQua: van };
};

export const CONG_CU_HIEU: Record<string, XuLyCongCu> = { hieu_video: hieuVideo };
