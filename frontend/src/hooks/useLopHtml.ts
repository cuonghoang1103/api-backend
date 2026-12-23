'use client';
import { useEffect } from 'react';

/**
 * Gắn một lớp lên <html> trong lúc thành phần còn trên trang (24/12/2026), thay cho `html:has(...)` trong CSS.
 * `:has()` ở gốc trang làm Chrome tính lại kiểu của CẢ trang mỗi lần có nút nào thêm bớt: sáu luật như vậy ở ui-v2.css từng kéo
 * khung hình lúc cuộn trang chủ từ 9,5 ms lên 18,9 ms.
 */
const dem = new Map<string, number>();
export function useLopHtml(lop: string, bat = true) {
  useEffect(() => {
    if (!bat) return; const n = dem.get(lop) ?? 0; dem.set(lop, n + 1); if (!n) document.documentElement.classList.add(lop);
    return () => { const c = (dem.get(lop) ?? 1) - 1; dem.set(lop, c); if (c <= 0) document.documentElement.classList.remove(lop); };
  }, [lop, bat]);
}
