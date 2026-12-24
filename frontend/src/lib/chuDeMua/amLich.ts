/**
 * Âm lịch Việt Nam (múi giờ +7), theo thuật toán thiên văn của Hồ Ngọc Đức, rút gọn: chỉ đổi âm sang dương. Dùng cho Tết và Trung thu.
 * Không dùng Intl 'chinese' vì đó là giờ Bắc Kinh: có năm lệch một ngày, có năm lệch cả tháng.
 */
const { floor, sin, PI } = Math, K = PI / 180, GIO = 7;
const jd = (d: number, m: number, y: number): number => { const a = floor((14 - m) / 12), n = y + 4800 - a, t = m + 12 * a - 3; return d + floor((153 * t + 2) / 5) + 365 * n + floor(n / 4) - floor(n / 100) + floor(n / 400) - 32045; };
const tuJd = (j: number): [number, number, number] => { const a = j + 32044, b = floor((4 * a + 3) / 146097), c = a - floor((b * 146097) / 4), d = floor((4 * c + 3) / 1461), e = c - floor((1461 * d) / 4), m = floor((5 * e + 2) / 153); return [b * 100 + d - 4800 + floor(m / 10), m + 3 - 12 * floor(m / 10), e - floor((153 * m + 2) / 5) + 1]; };
/** Ngày sóc thứ k kể từ 1/1/1900. */
function soc(k: number): number {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T, M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3, Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3, F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  const j = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * sin((166.56 + 132.87 * T - 0.009173 * T2) * K);
  const c = (0.1734 - 0.000393 * T) * sin(M * K) + 0.0021 * sin(2 * K * M) - 0.4068 * sin(Mp * K) + 0.0161 * sin(K * 2 * Mp) - 0.0004 * sin(K * 3 * Mp) + 0.0104 * sin(K * 2 * F) - 0.0051 * sin(K * (M + Mp)) - 0.0074 * sin(K * (M - Mp)) + 0.0004 * sin(K * (2 * F + M)) - 0.0004 * sin(K * (2 * F - M)) - 0.0006 * sin(K * (2 * F + Mp)) + 0.001 * sin(K * (2 * F - Mp)) + 0.0005 * sin(K * (2 * Mp + M));
  const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return floor(j + c - dt + 0.5 + GIO / 24);
}
/** Cung hoàng đạo của mặt trời lúc 0 giờ (0..11). */
function cung(j: number): number {
  const T = (j - 2451545.5 - GIO / 24) / 36525, T2 = T * T, M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let L = (L0 + (1.9146 - 0.004817 * T - 0.000014 * T2) * sin(K * M) + (0.019993 - 0.000101 * T) * sin(K * 2 * M) + 0.00029 * sin(K * 3 * M)) * K; L -= PI * 2 * floor(L / (PI * 2)); return floor((L / PI) * 6);
}
function thang11(y: number): number { const k = floor((jd(31, 12, y) - 2415021) / 29.530588853), n = soc(k); return cung(n) >= 9 ? soc(k - 1) : n; }
/** Ngày dương của một ngày âm (tháng thường, không phải tháng nhuận). */
export function amSangDuong(ngay: number, thang: number, nam: number): Date {
  const a11 = thang < 11 ? thang11(nam - 1) : thang11(nam), b11 = thang < 11 ? thang11(nam) : thang11(nam + 1), k = floor(0.5 + (a11 - 2415021.076998695) / 29.530588853); let lech = thang - 11; if (lech < 0) lech += 12;
  if (b11 - a11 > 365) { let i = 1, cu = cung(soc(k + 1)); for (; i < 14; i++) { const m = cung(soc(k + i + 1)); if (m === cu) break; cu = m; } if (lech >= i) lech++; } // tháng nhuận là tháng không có trung khí
  const [y, m, d] = tuJd(soc(k + lech) + ngay - 1); return new Date(y, m - 1, d);
}
