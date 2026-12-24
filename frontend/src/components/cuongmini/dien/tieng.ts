/**
 * TIẾNG CẢM THÁN ĐI KÈM ĐỘNG TÁC. Tệp này chỉ tính miệng: đường bao và nguyên âm của từng tiếng đã đo sẵn trong tiengNana.json, nên miệng khớp tiếng mà không phải
 * phân tích âm lúc chạy; web, app, phim dùng chung. Việc phát ra loa do nơi gọi làm (`onTieng`), vì bật tắt nằm ở cài đặt chung.
 */
export interface MotTieng { /** cả tệp (giây) */ dai: number; /** tiếng bật ra ở giây nào trong tệp */ dau: number; /** độ to, 40 ms một số 0..9 */ bien: string; /** nguyên âm từng âm tiết: a o e i m */ am: string }
export type KhoTieng = Record<string, readonly MotTieng[]>;
const BUOC = 0.04;
/** Miệng ở giây `t` của tệp tiếng: mở to bao nhiêu, tròn môi, bè ngang, và mức trộn vào miệng đang có (vào ra êm). */
export function miengLuc(m: MotTieng, t: number): { mo: number; tron: number; be: number; vao: number } {
  const het = m.bien.length * BUOC; if (t < m.dau - 0.06 || t > het + 0.12) return { mo: 0, tron: 0, be: 0, vao: 0 };
  const i = Math.max(0, t / BUOC); const a = Number(m.bien[Math.floor(i)] ?? 0); const b = Number(m.bien[Math.floor(i) + 1] ?? 0); let mo = (a + (b - a) * (i % 1)) / 9; const p = Math.max(0, Math.min(0.999, (t - m.dau) / (het - m.dau))); const k = m.am[Math.floor(p * m.am.length)]; if (k === 'm') mo *= 0.25; else if (k === 'i') mo *= 0.6;
  return { mo: mo ** 0.8, tron: k === 'o' ? 1 : 0, be: k === 'e' ? 0.7 : k === 'i' ? 1 : 0, vao: Math.min(1, (t - m.dau + 0.06) / 0.06, (het + 0.12 - t) / 0.12) };
}
