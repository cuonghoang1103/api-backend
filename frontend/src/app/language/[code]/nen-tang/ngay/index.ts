/**
 * Bộ nạp các ngày ĐÃ SOẠN của khoá Nền tảng A0 — mỗi ngày một tệp `ngayN.ts` export `NGAY_N: Lesson[]`
 * (id bài / bài tập `a0dN-…`). Kế hoạch + quy trình soạn: `docs/en-nen-tang-a0.md`.
 *
 * Mỗi `case` một import với chuỗi TĨNH → mỗi ngày một chunk, tải khi mở.
 * Thêm ngày: tạo ngayN.ts → thêm một dòng `case` trên dòng `default` → `npm run course:manifest`.
 * Ngày chưa có `case` ⇒ trả null ⇒ data.ts hiện khung "sắp có" theo mục lục.
 */
import type { Lesson } from '../data';

export function loadNgay(n: number): Promise<Lesson[]> | null {
  switch (n) {
    // Thêm `case` theo thứ tự ngày, ngay trên dòng `default` (bộ kiểm manifest dò chuỗi import của từng ngày trong tệp này —
    // chú thích cũng bị tính, nên đừng ghi mẫu có số thật ở đây).
    case 1: return import('./ngay1').then((m) => m.NGAY_1);
    case 2: return import('./ngay2').then((m) => m.NGAY_2);
    case 3: return import('./ngay3').then((m) => m.NGAY_3);
    case 4: return import('./ngay4').then((m) => m.NGAY_4);
    case 5: return import('./ngay5').then((m) => m.NGAY_5);
    case 6: return import('./ngay6').then((m) => m.NGAY_6);
    case 7: return import('./ngay7').then((m) => m.NGAY_7);
    default: return null;
  }
}
