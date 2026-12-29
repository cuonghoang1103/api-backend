/**
 * Bộ nạp các bài đã soạn của khoá JP — mỗi bài một tệp `baiN.ts` export `BAI_N`.
 * Mỗi `case` một `import('./baiN')` chuỗi TĨNH ⇒ mỗi bài một chunk, tải khi mở.
 * Thêm bài: tạo baiN.ts, thêm `case`, rồi `npm run course:manifest`.
 */
import type { Lesson } from '@/components/sach-hoc/types';

export function loadBai(n: number): Promise<Lesson[]> | null {
  switch (n) {
    case 0: return import('./bai0').then((m) => m.BAI_0);
    case 1: return import('./bai1').then((m) => m.BAI_1);
    case 2: return import('./bai2').then((m) => m.BAI_2);
    case 3: return import('./bai3').then((m) => m.BAI_3);
    case 4: return import('./bai4').then((m) => m.BAI_4);
    case 5: return import('./bai5').then((m) => m.BAI_5);
    case 6: return import('./bai6').then((m) => m.BAI_6);
    case 7: return import('./bai7').then((m) => m.BAI_7);
    case 8: return import('./bai8').then((m) => m.BAI_8);
    case 9: return import('./bai9').then((m) => m.BAI_9);
    case 10: return import('./bai10').then((m) => m.BAI_10);
    case 11: return import('./bai11').then((m) => m.BAI_11);
    case 12: return import('./bai12').then((m) => m.BAI_12);
    case 13: return import('./bai13').then((m) => m.BAI_13);
    case 14: return import('./bai14').then((m) => m.BAI_14);
    case 15: return import('./bai15').then((m) => m.BAI_15);
    case 16: return import('./bai16').then((m) => m.BAI_16);
    case 17: return import('./bai17').then((m) => m.BAI_17);
    case 18: return import('./bai18').then((m) => m.BAI_18);
    case 19: return import('./bai19').then((m) => m.BAI_19);
    case 20: return import('./bai20').then((m) => m.BAI_20);
    case 21: return import('./bai21').then((m) => m.BAI_21);
    case 22: return import('./bai22').then((m) => m.BAI_22);
    case 23: return import('./bai23').then((m) => m.BAI_23);
    case 24: return import('./bai24').then((m) => m.BAI_24);
    default: return null;
  }
}
