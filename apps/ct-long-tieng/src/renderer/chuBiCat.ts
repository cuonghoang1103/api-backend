/**
 * UIDOC2112 — nhãn bị cắt "…" (tên clip, tên dự án, tên việc, nhãn ray hẹp) không có cách nào đọc đủ (báo cáo GPT 21/12:
 * "nhãn bị cắt không có tooltip"). Bộ gợi ý chung (GoiY.tsx) gọi hàm này khi phần tử rê vào KHÔNG có `data-goi-y`:
 * phần tử (hoặc ≤ 3 cha gần nhất) đang bị cắt chữ và chưa có `title` ⇒ trả chữ đầy đủ để hiện bong bóng.
 */
export interface NutDo {
  scrollWidth: number; clientWidth: number; scrollHeight: number; clientHeight: number;
  textContent: string | null;
  getAttribute(ten: string): string | null;
  parentElement: NutDo | null;
}

/** Kiểu cắt chữ của phần tử: 'ngang' = text-overflow: ellipsis · 'dong' = -webkit-line-clamp · null = không cắt chữ
 * (vd khung cuộn — scrollHeight lớn vì nội dung cuộn, KHÔNG phải nhãn bị cắt). */
export type KieuCat = 'ngang' | 'dong' | null;

export function chuBiCat(el: NutDo | null, kieuCat: (n: NutDo) => KieuCat, soCap = 3): string | null {
  for (let n = el, i = 0; n && i <= soCap; n = n.parentElement, i += 1) {
    if (n.getAttribute('title') || n.getAttribute('data-goi-y')) return null;
    const k = kieuCat(n);
    const cat = k === 'ngang' ? n.scrollWidth > n.clientWidth + 1 : k === 'dong' ? n.scrollHeight > n.clientHeight + 2 : false;
    const chu = (n.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (cat && n.clientWidth > 0 && chu && chu.length <= 300) return chu;
  }
  return null;
}
