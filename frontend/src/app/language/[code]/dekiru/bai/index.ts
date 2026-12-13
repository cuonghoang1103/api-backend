/**
 * Bộ nạp nội dung các bài đã soạn — mỗi bài một tệp `baiN.ts` (xem ../SOAN-BAI.md).
 *
 * Mỗi `case` một `import('./baiN')` với chuỗi TĨNH để webpack tách mỗi bài
 * thành một chunk riêng: trang chỉ mang mục lục (manifest.ts, sinh tự động),
 * mở bài nào thì tải chunk của bài đó. Mỗi bài = các bài soạn + mục
 * 📖 Theo sách (đi theo từng trang sách) ở cuối.
 *
 * Thêm bài mới: tạo baiN.ts, thêm một `case` ở đây, rồi `npm run course:manifest`
 * (script kiểm cả việc thiếu `case` — và cùng luật ghép Theo sách như ở đây).
 * Bài chưa có ở đây thì data.ts dựng khung "sắp có" theo mục lục sách.
 */
import type { Lesson } from '@/components/sach-hoc/types';
import { chenLuyenNho, chenHinh } from './luyenNho';
import { chenLuyenCau } from './luyenCau';

/**
 * Nội dung bài n + bài "Chữ Hán của lớp" (hanLop.ts) chèn sau `bN-kanji` —
 * scripts/course-manifest.mts gọi đúng hàm `chenHanLop` này.
 */
export function loadBai(n: number): Promise<Lesson[]> | null {
  const p = loadGoc(n);
  // + mục 🃏 Luyện nhớ / 🎌 Luyện bảng chữ của bài (luyenNho.ts) — manifest gọi cùng hàm.
  // + 🖼️ thẻ hình & 📽️ slide (hinhB14.ts — Bài 1–4, hinhB57.ts — Bài 5–7, hinhB810.ts — Bài 8–10, hinhB1113.ts — Bài 11–13, hinhB1415.ts — Bài 14–15) — manifest gọi cùng các hàm.
  const hinh = n >= 1 && n <= 4 ? import('./hinhB14').then((m) => ({ 1: m.HINH_B1, 2: m.HINH_B2, 3: m.HINH_B3, 4: m.HINH_B4 })[n])
    : n >= 5 && n <= 7 ? import('./hinhB57').then((m) => ({ 5: m.HINH_B5, 6: m.HINH_B6, 7: m.HINH_B7 })[n])
    : n >= 8 && n <= 10 ? import('./hinhB810').then((m) => ({ 8: m.HINH_B8, 9: m.HINH_B9, 10: m.HINH_B10 })[n])
    : n >= 11 && n <= 13 ? import('./hinhB1113').then((m) => ({ 11: m.HINH_B11, 12: m.HINH_B12, 13: m.HINH_B13 })[n])
    : n >= 14 && n <= 15 ? import('./hinhB1415').then((m) => ({ 14: m.HINH_B14, 15: m.HINH_B15 })[n])
    : Promise.resolve(undefined);
  // + 🎙️ đọc to kiểu đề (docTo14 — Bài 1–4) và đề thi thử JPD113 (thiThu113 — cuối Bài 3).
  const them = Promise.all([
    n >= 1 && n <= 4 ? import('./docTo14').then((m) => [({ 1: m.DOC_TO_B1, 2: m.DOC_TO_B2, 3: m.DOC_TO_B3, 4: m.DOC_TO_B4 })[n]!]) : [],
    n === 3 ? import('./thiThu113').then((m) => m.THI_THU_113) : [],
    // 📽️ Slide bài giảng Nhật 1 theo từng slot JPD113 + slide tổng hợp mỗi bài (slide113.ts).
    n >= 1 && n <= 3 ? import('./slide113').then((m) => ({ 1: m.SLIDE_113_B1, 2: m.SLIDE_113_B2, 3: m.SLIDE_113_B3 })[n]!) : [],
    // 📝 Kiểm tra Bài 1–3 (07/12/2026, kiemTraBai13.ts): ngân hàng câu · bài viết 40 câu · đọc hiểu · nói · thi nói với AI
    // (+ ôn tổng Bài 1–3 cuối Bài 3).
    n >= 1 && n <= 3 ? import('./kiemTraBai13').then((m) => m.KIEM_TRA[n]) : [],
    // Kiểm tra từng bài đúng form thi (Bài 4–9) + thi cuối kỳ JPD123 đúng form "Speaking Demo" (cuối Bài 7).
    n >= 4 && n <= 9 ? import('./kiemTraBai49').then((m) => (m as unknown as Record<string, Lesson[]>)[`KIEM_TRA_B${n}`]) : [],
    n === 7 ? import('./thiCuoiKy123').then((m) => m.THI_CUOI_KY_123) : [],
    // 📝 Đề thi 50 câu Bài 4–10 (10/12/2026, deThiBai.ts — 3 đề/bài; Bài 1–3 nằm trong mục Kiểm tra).
    n >= 4 && n <= 10 ? import('./deThiBai').then((m) => [m.deThiBai(n)]) : [],
    // 📌 Ôn thi JPD113 theo tài liệu thật của cô (10/12/2026, onThi113Co.ts — Bài 0–3): lộ trình Slot 1–30, phiếu chữ Hán,
    // đọc to đúng khuôn, câu hỏi mẫu thi nói, ôn giữa kỳ (Bài 1) và cuối kỳ (Bài 3).
    n <= 3 ? import('./onThi113Co').then((m) => m.ON_THI_CO[n] ?? []) : [],
    // 🗓 Theo slot của cô (13/12/2026, theoSlotCo.ts — SINH TỰ ĐỘNG từ trang MyNihongo): Bài 0 = Slot 1–8 bảng chữ,
    // Bài 1–3 = từng slot + chữ Hán + đề ôn tập bộ môn (676 câu trắc nghiệm, đáp án theo bộ môn).
    n <= 3 ? import('./theoSlotCo').then((m) => m.THEO_SLOT_CO[n] ?? []) : [],
  ]).then((x) => x.flat());
  // + 🔁 Luyện câu 2 chiều + ✍️ Tập viết (luyenCau.ts — Bài 1–10, 28/11/2026), chèn sau mục Luyện nhớ.
  const lc = n >= 1 && n <= 3 ? import('./luyenCauB13').then((m) => m.LUYEN_CAU[n])
    : n >= 4 && n <= 7 ? import('./luyenCauB47').then((m) => m.LUYEN_CAU[n])
    : n >= 8 && n <= 10 ? import('./luyenCauB810').then((m) => m.LUYEN_CAU[n])
    : Promise.resolve(undefined);
  return p && Promise.all([p, import('./hanLop'), hinh, them, lc]).then(([ls, h, hi, th, l]) => chenLuyenCau(n, chenLuyenNho(n, chenHinh(n, [...h.chenHanLop(n, ls), ...th], hi)), l));
}

/** Bài "Theo slide lớp" (slideB45/slideB67) chia về đúng bài theo id: Slot 1–4 = Bài 4; Slot 10–14 + tổng hợp B6 = Bài 6. */
const SLOT_B4 = /^slot-0[1-4]-/;
const SLOT_B6 = /^(slot-1[0-4]-|slide-tong-hop-b6$)/;

function loadGoc(n: number): Promise<Lesson[]> | null {
  switch (n) {
    // Bài 0 + bộ luyện thêm bảng chữ 672 câu (09/11/2026, luyenThemB0.ts).
    case 0: return Promise.all([import('./bai0'), import('./luyenThemB0')]).then(([m, lt]) => [...m.BAI_0, ...lt.LUYEN_THEM_B0]);
    case 1: return Promise.all([import('./bai1'), import('./sach'), import('./jp113B12')]).then(([m, s, j]) => [...m.BAI_1, ...j.JP113_B1, ...j.LT_B1, s.SACH[1]]);
    case 2: return Promise.all([import('./bai2'), import('./sach'), import('./jp113B12')]).then(([m, s, j]) => [...m.BAI_2, ...j.JP113_B2, ...j.LT_B2, s.SACH[2]]);
    case 3: return Promise.all([import('./bai3'), import('./sach'), import('./jp113B3')]).then(([m, s, j]) => [...m.BAI_3, ...j.JP113_B3, ...j.LT_B3, s.SACH[3]]);
    case 4: return Promise.all([import('./bai4'), import('./sach2'), import('./slideB45'), import('./luyenThemB45')]).then(([m, s, c, lt]) => [...m.BAI_4, ...c.SLIDE_B45.filter((l) => SLOT_B4.test(l.id)), ...lt.LUYEN_THEM_B4, s.SACH_2[4]]);
    case 5: return Promise.all([import('./bai5'), import('./sach2'), import('./slideB45'), import('./luyenThemB45')]).then(([m, s, c, lt]) => [...m.BAI_5, ...c.SLIDE_B45.filter((l) => !SLOT_B4.test(l.id)), ...lt.LUYEN_THEM_B5, s.SACH_2[5]]);
    case 6: return Promise.all([import('./bai6'), import('./sach2'), import('./slideB67'), import('./luyenThemB67')]).then(([m, s, c, lt]) => [...m.BAI_6, ...c.SLIDE_B67.filter((l) => SLOT_B6.test(l.id)), ...lt.LUYEN_THEM_B6, s.SACH_2[6]]);
    case 7: return Promise.all([import('./bai7'), import('./slideB67'), import('./luyenThemB67')]).then(([m, c, lt]) => [...m.BAI_7, ...c.SLIDE_B67.filter((l) => !SLOT_B6.test(l.id)), ...lt.LUYEN_THEM_B7, m.SACH_7]);
    case 8: return Promise.all([import('./bai8'), import('./luyenThemB89')]).then(([m, lt]) => [...m.BAI_8, ...lt.LUYEN_THEM_B8, m.SACH_8]);
    case 9: return Promise.all([import('./bai9'), import('./luyenThemB89')]).then(([m, lt]) => [...m.BAI_9, ...lt.LUYEN_THEM_B9, m.SACH_9]);
    case 10: return Promise.all([import('./bai10'), import('./luyenThemB10')]).then(([m, lt]) => [...m.BAI_10, ...lt.LUYEN_THEM_B10, m.SACH_10]);
    case 11: return Promise.all([import('./bai11'), import('./luyenThemB1112')]).then(([m, lt]) => [...m.BAI_11, ...lt.LUYEN_THEM_B11, m.SACH_11]);
    case 12: return Promise.all([import('./bai12'), import('./luyenThemB1112')]).then(([m, lt]) => [...m.BAI_12, ...lt.LUYEN_THEM_B12, m.SACH_12]);
    case 13: return Promise.all([import('./bai13'), import('./luyenThemB1314')]).then(([m, lt]) => [...m.BAI_13, ...lt.LUYEN_THEM_B13, m.SACH_13]);
    case 14: return Promise.all([import('./bai14'), import('./luyenThemB1314')]).then(([m, lt]) => [...m.BAI_14, ...lt.LUYEN_THEM_B14, m.SACH_14]);
    case 15: return Promise.all([import('./bai15'), import('./luyenThemB15')]).then(([m, lt]) => [...m.BAI_15, ...lt.LUYEN_THEM_B15, m.SACH_15]);
    // Bài 16+ (tiếp sau sách → N2, 09/11/2026): một tệp gồm cốt lõi + buổi trên lớp + luyện thêm.
    case 16: return import('./bai16').then((m) => m.BAI_16);
    case 17: return import('./bai17').then((m) => m.BAI_17);
    case 18: return import('./bai18').then((m) => m.BAI_18);
    case 19: return import('./bai19').then((m) => m.BAI_19);
    case 20: return import('./bai20').then((m) => m.BAI_20);
    case 21: return import('./bai21').then((m) => m.BAI_21);
    case 22: return import('./bai22').then((m) => m.BAI_22);
    case 23: return import('./bai23').then((m) => m.BAI_23);
    case 24: return import('./bai24').then((m) => m.BAI_24);
    case 25: return import('./bai25').then((m) => m.BAI_25);
    case 26: return import('./bai26').then((m) => m.BAI_26);
    case 27: return import('./bai27').then((m) => m.BAI_27);
    case 28: return import('./bai28').then((m) => m.BAI_28);
    case 29: return import('./bai29').then((m) => m.BAI_29);
    case 30: return import('./bai30').then((m) => m.BAI_30);
    case 31: return import('./bai31').then((m) => m.BAI_31);
    case 32: return import('./bai32').then((m) => m.BAI_32);
    case 33: return import('./bai33').then((m) => m.BAI_33);
    case 34: return import('./bai34').then((m) => m.BAI_34);
    case 35: return import('./bai35').then((m) => m.BAI_35);
    case 36: return import('./bai36').then((m) => m.BAI_36);
    case 37: return import('./bai37').then((m) => m.BAI_37);
    case 38: return import('./bai38').then((m) => m.BAI_38);
    case 39: return import('./bai39').then((m) => m.BAI_39);
    case 40: return import('./bai40').then((m) => m.BAI_40);
    case 41: return import('./bai41').then((m) => m.BAI_41);
    case 42: return import('./bai42').then((m) => m.BAI_42);
    case 43: return import('./bai43').then((m) => m.BAI_43);
    case 44: return import('./bai44').then((m) => m.BAI_44);
    case 45: return import('./bai45').then((m) => m.BAI_45);
    case 46: return import('./bai46').then((m) => m.BAI_46);
    case 47: return import('./bai47').then((m) => m.BAI_47);
    case 48: return import('./bai48').then((m) => m.BAI_48);
    case 49: return import('./bai49').then((m) => m.BAI_49);
    case 50: return import('./bai50').then((m) => m.BAI_50);
    case 51: return import('./bai51').then((m) => m.BAI_51);
    case 52: return import('./bai52').then((m) => m.BAI_52);
    case 53: return import('./bai53').then((m) => m.BAI_53);
    case 54: return import('./bai54').then((m) => m.BAI_54);
    case 55: return import('./bai55').then((m) => m.BAI_55);
    case 56: return import('./bai56').then((m) => m.BAI_56);
    case 57: return import('./bai57').then((m) => m.BAI_57);
    default: return null;
  }
}
