/**
 * Bộ nạp các ngày ĐÃ SOẠN của khoá Bắc cầu nghe–nói: mỗi ngày một tệp `ngayN.ts` export `NGAY_N: Lesson[]` (id `bcdN-…`).
 * Mỗi `case` một `import('./ngayN')` với chuỗi TĨNH để mỗi ngày là một phần tải riêng.
 * Ngày chưa có `case` ⇒ trả null ⇒ data.ts hiện khung "sắp có" theo mục lục.
 */
import type { Lesson } from '../data';

export function loadNgay(n: number): Promise<Lesson[]> | null {
  switch (n) {
    // Thêm `case` theo thứ tự ngày, ngay trên dòng `default` (đừng ghi mẫu có số thật trong chú thích).
    case 1: return import('./ngay1').then((m) => m.NGAY_1);
    case 2: return import('./ngay2').then((m) => m.NGAY_2);
    case 3: return import('./ngay3').then((m) => m.NGAY_3);
    case 4: return import('./ngay4').then((m) => m.NGAY_4);
    case 5: return import('./ngay5').then((m) => m.NGAY_5);
    default: return null;
  }
}
