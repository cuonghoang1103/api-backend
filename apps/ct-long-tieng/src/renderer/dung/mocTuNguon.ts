/**
 * LOI043 — mốc từng từ của MỘT nguồn cho các công cụ theo lời (doc_loi, xoa_theo_loi, bo_cau_quay_lai, phu_de_dong,
 * caption / chữ động): mốc Whisper thật (`.tu.json`) nếu có; không có mà nguồn có phụ đề theo câu (`.srt` — mục lồng
 * tiếng chỉ có bản dịch) ⇒ mốc ƯỚC LƯỢNG chia theo âm tiết (`shared/mocTuUoc.ts`), cờ `uocLuong: true`.
 * Công cụ SOÁT lệch phụ đề (soat_ban_xuat, tu_kiem) và lam_viral vẫn gọi thẳng `window.ctlt.docMocTu` (chỉ mốc thật).
 */
import type { Tu } from '../../shared/phuDeDong';
import { docSrt } from '../../shared/srt';
import { uocMocTuTuCau } from '../../shared/mocTuUoc';

export interface MocTuNguon { tu: Tu[]; uocLuong: boolean }

/** `id` = mã mục (không phải '' — người gọi tự đổi '' ⇒ mã mục đang mở). null = nguồn không có lời nào. */
export async function docMocTuNguon(id: string): Promise<MocTuNguon | null> {
  const that = await window.ctlt.docMocTu(id).catch(() => null);
  if (that?.length) return { tu: that, uocLuong: false };
  // Cùng thứ tự với docMocTu ở main: phụ đề Việt trước, không có thì phụ đề gốc.
  const srt = (await window.ctlt.docPhuDe(id, 'vi').catch(() => null)) ?? (await window.ctlt.docPhuDe(id, 'goc').catch(() => null));
  if (!srt) return null;
  const tu = uocMocTuTuCau(docSrt(srt));
  return tu.length ? { tu, uocLuong: true } : null;
}

/** Mốc từ của mọi nguồn (mã trong chuỗi: '' = video chính). `uoc` = nguồn chỉ có mốc ước lượng, `thieu` = không có lời. */
export async function docMocTuCacNguon(mucId: string, nguon: Iterable<string>): Promise<{ tu: Map<string, Tu[]>; thieu: string[]; uoc: string[] }> {
  const tu = new Map<string, Tu[]>();
  const thieu: string[] = [];
  const uoc: string[] = [];
  for (const x of new Set(nguon)) {
    const v = await docMocTuNguon(x || mucId);
    if (!v) { thieu.push(x || '(video chính)'); continue; }
    tu.set(x, v.tu);
    if (v.uocLuong) uoc.push(x || '(video chính)');
  }
  return { tu, thieu, uoc };
}
