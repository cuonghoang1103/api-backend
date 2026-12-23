/** Hàm thuần cho phòng thi: tách câu trả lời đã lưu, đồng hồ. */

/** Bài lưu trên máy chủ trộn lựa chọn (mảng số) và mã nguồn (chuỗi) theo mã câu. */
export function docTraLoi(tho: Record<string, unknown>): { chon: Record<string, number[]>; code: Record<string, string> } {
  const chon: Record<string, number[]> = {}; const code: Record<string, string> = {};
  for (const [k, v] of Object.entries(tho ?? {})) {
    if (Array.isArray(v)) chon[k] = v.map(Number).filter(Number.isInteger);
    else if (typeof v === 'string') code[k] = v;
  }
  return { chon, code };
}
/** 3.661.000 ms ⇒ "1:01:01"; dưới một giờ ⇒ "41:05"; âm ⇒ "00:00". Làm tròn lên để giây cuối vẫn hiện 00:01. */
export function bangGio(ms: number): string {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const p = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(t / 3600);
  return `${h ? `${h}:` : ''}${p(Math.floor((t % 3600) / 60))}:${p(t % 60)}`;
}
