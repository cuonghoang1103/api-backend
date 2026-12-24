/**
 * MÁY DIỄN: đọc một động tác JSON, trả ra mọi con số của tư thế ở giây `t`. Hàm thuần, không giữ đồng hồ, không biết tới màn hình: tua tới đâu cũng ra đúng hình,
 * nên web, video, app gốc cho cùng một kết quả.
 *
 * Vì sao luôn mượt: mỗi mốc là một cú lò xo có công thức đóng, cộng dồn lên nhau. Mốc sau tới khi mốc trước chưa xong thì hai chuyển động hoà vào nhau, không khựng.
 * Chuyển sang động tác khác giữa chừng: phần chênh (cả vị trí lẫn vận tốc) tắt dần trong chừng 0,3 giây, không bao giờ nhảy về dáng đầu.
 *
 * BỘ XƯƠNG TAY DÙNG CHUNG (24/12/2026). Muốn áp cho nhân vật khác tỉ lệ (bảy người bạn của CuongMini) thì đổi đúng các số sau, KHÔNG đổi công thức:
 *  1. VAI: hai điểm vai trên thân, đặt ở mép trên của thân, lùi vào trong mép thân chừng 2,5 đơn vị (CuongMini: thân rộng 68, vai cách nhau 63). Vai phải nằm TRONG thân, phép thử kiểm điều đó.
 *  2. TAY_TREN, TAY_DUOI: cánh trên khoảng 0,28 bề ngang thân; cẳng tay bằng 0,9 cánh trên cộng nửa bàn tay. Tay buông thì bàn tay tới ngang hông, không chạm đất.
 *  3. VAI_NHAC: chừng một phần năm cánh trên. VAI_GAN, VAI_XA (hai vai dồn vào giữa lúc đi nghiêng): theo bề ngang thân, 0,3 và 0,15.
 *  4. Đầu to hơn thân (như CuongMini, đầu gấp đôi thân) thì tay giơ lên không vượt được đầu: bật cờ `vuon` cho động tác giơ tay không cầm đồ; `vuonToi` 1,35 là đủ cho vẫy chào,
 *     1,6 chỉ dành cho cú bật chữ V vào ra trong 0,2 giây. Nhân vật đầu nhỏ thì để 1, tay thật là đủ.
 *  5. Màn hình ngực, mép thân (dùng trong phép thử che ngực và vai lấn ngực) lấy theo hình thân của nhân vật đó.
 * Hiện các số này là hằng của tệp, tức là máy mới chỉ diễn MỘT nhân vật. Thêm nhân vật thứ hai thì gom chúng vào một đối tượng `BoXuong` rồi truyền vào `khopTay`, `choTay`, `cucTay`;
 * mốc trong JSON khai theo toạ độ thân của từng nhân vật nên mỗi nhân vật cần bộ động tác sinh lại bằng `viet.py` với số của mình (hàm `_trong` ở đó kẹp mốc về tầm với).
 * Sau khi đổi số: chạy dien.test.ts, nó kiểm độ dài hai đoạn, vai, tầm với, tốc độ tay, khuỷu, che ngực cho mọi khung của mọi động tác.
 */
import type { DoiKenh, DongTac, Moc, NetMat, TenMat, TenMieng, TenNguc } from './kieu';

// ── Hình mắt, miệng: mười số, biến hình được từ hình này sang hình kia ──
/** [nửa bề ngang, mép trên, mép trên vồng lên, bo góc trên ngang, bo góc trên dọc, mép dưới, đáy sâu, bo đáy dọc, bo đáy ngang, xoay] */
export type HinhSo = readonly [number, number, number, number, number, number, number, number, number, number];
const U = 0.5523;
/** `nghi` là mắt kiểu A chủ web đã chọn, đúng từng nét của hinhRobot.tsx. ĐỪNG đổi. */
export const MAT: Record<TenMat, HinhSo> = {
  nghi: [13.5, -6, 0, 2.5, 2.5, 0.5, 13.5, 7.456, U, 0],
  to: [13.4, -7.6, 0, 8, 5.6, 0.6, 13.4, 7.4, U, 0],
  lim: [13.3, -2.8, 0, 3, 2.6, 2, 11.6, 6.4, U, 0],
  cui: [12.8, 2, 0, 3.4, 2.6, 5, 7.8, 4.3, U, 0],
  nham: [12, 1.6, -3.4, 2.6, 2.6, 4.2, 4.6, 2.9, 0.62, 0],
  cuoi: [12.6, -4.8, 0, 12.5, 10.4, 6.6, -6, 3.4, 0.66, 0],
  vui: [13, -5.6, 0, 11.4, 8.6, 4.2, 0.8, 2.4, 0.78, 0],
  ngac: [13.2, -9, 0, 11.4, 8.8, 1, 13.4, 7.4, U, 0],
  thuong: [13, -3.4, 0, 5, 3.4, 1.6, 11.8, 6.5, U, 8],
  quyet: [13.2, -3, 0, 2.6, 2.4, 1.8, 11.2, 6.2, U, -8],
  nheo: [11.4, -0.4, 0, 10.4, 5.6, 6, -1.6, 2.6, 0.66, -7],
  ngo: [12.6, 0.4, 0, 3, 2.4, 3.8, 8.8, 4.86, U, -3],
  ngu: [12.8, 4.2, 0, 3, 2.2, 6.2, 6, 3.3, U, 3],
  tapTrung: [12.6, -1.4, 0, 2.4, 2.2, 2.6, 9.4, 5.2, U, -4],
  lo: [12.4, -3.6, 0, 6, 4, 1.4, 11.6, 6.4, U, 13],
  nho: [8.6, -6, 0, 7.6, 6, 0.4, 9.4, 5.2, U, 0],
  doi: [13, -1.2, 0, 3, 2.4, 2.4, 9.8, 5.4, U, -9],
  an: [0.4, 1.6, 0, 0.3, 0.3, 2.4, 0.4, 0.2, U, 0],
};
export const MIENG: Record<TenMieng, HinhSo> = {
  khong: [2.6, -0.9, 0, 0.9, 0.9, 0, 0.9, 0.5, U, 0],
  cuoi: [6.4, -2.2, -2, 1.6, 1.6, 0, 3.4, 1.8, 0.58, 0],
  to: [7.8, -3.4, -0.4, 1.8, 1.8, -1.2, 8, 4.4, U, 0],
  o: [3.7, -4.2, 0, 3.6, 3.6, 0, 4.4, 2.43, U, 0],
  a: [5.6, -3.8, 0, 3.6, 3.6, 0.2, 4.8, 2.65, U, 0],
  e: [6.2, -2.3, -0.3, 2, 2, 0.2, 2.7, 1.5, U, 0],
  m: [4, -1.5, 0, 1.5, 1.5, 0, 1.5, 0.83, U, 0],
  lech: [5.8, -2, -1.4, 1.5, 1.5, 0, 2.8, 1.5, 0.58, -9],
  buon: [5.6, -2, 0, 5.4, 4, 2.2, -2.4, 1.3, 0.66, 0],
  ngap: [7.2, -6, 0, 7, 5.6, 0, 7.6, 4.2, U, 0],
  mimLech: [4.6, -1.5, 0.4, 1.5, 1.5, 0, 1.4, 0.8, U, 10],
};
const lam = (v: number) => Math.round(v * 100) / 100;
/** Cây bút: chuỗi SVG hay Path2D của canvas đều vẽ bằng cùng một công thức. */
export interface But { moveTo(x: number, y: number): void; lineTo(x: number, y: number): void; bezierCurveTo(a: number, b: number, c: number, d: number, e: number, f: number): void; closePath(): void }
class ButChuoi implements But { s = ''; moveTo(x: number, y: number) { this.s += `M${lam(x)} ${lam(y)}`; } lineTo(x: number, y: number) { this.s += `L${lam(x)} ${lam(y)}`; } bezierCurveTo(a: number, b: number, c: number, d: number, e: number, f: number) { this.s += `C${lam(a)} ${lam(b)} ${lam(c)} ${lam(d)} ${lam(e)} ${lam(f)}`; } closePath() { this.s += 'Z'; } }
export const duongHinh = (h: ArrayLike<number>, o = 0): string => { const b = new ButChuoi(); veHinh(b, h, o); return b.s; };
/** Vẽ mười số thành đường kín, quanh gốc (0, 0). */
export function veHinh(p: But, h: ArrayLike<number>, o = 0): void {
  const w = Math.max(0.2, h[o]); const t = h[o + 1]; const a = h[o + 2]; const b = Math.max(t + 0.2, h[o + 5]); const rx = Math.max(0.05, Math.min(h[o + 3], w - 0.02)); const ry = Math.max(0.05, Math.min(h[o + 4], b - t)); const c = h[o + 6]; const m = h[o + 7]; const u = h[o + 8]; const kx = rx * (1 - U); const ky = ry * (1 - U); const i = w - rx;
  /* Mép trên là một cung parabol; góc bo đi vào cung theo đúng tiếp tuyến nên không gồ ở chỗ nối. */
  const vong = (a * 4) / 3; const g = i > 0.4 ? Math.max(-ry * 0.9, Math.min(ry * 0.9, (kx * 2 * a) / i)) : 0;
  p.moveTo(-w, t + ry); p.bezierCurveTo(-w, t + ky, -w + kx, t + g, -i, t); p.bezierCurveTo(-i / 3, t - vong, i / 3, t - vong, i, t); p.bezierCurveTo(w - kx, t + g, w, t + ky, w, t + ry); p.lineTo(w, b); p.bezierCurveTo(w, b + m, w * u, b + c, 0, b + c); p.bezierCurveTo(-w * u, b + c, -w, b + m, -w, b); p.closePath();
}

// ── Kênh ──
const NHOM = {
  than: ['x', 'y', 'r', 's', 'by'], dau: ['hx', 'hy', 'hr', 'hs', 'q'], nhin: ['lx', 'ly'],
  matT: ['mT0', 'mT1', 'mT2', 'mT3', 'mT4', 'mT5', 'mT6', 'mT7', 'mT8', 'mT9'], matP: ['mP0', 'mP1', 'mP2', 'mP3', 'mP4', 'mP5', 'mP6', 'mP7', 'mP8', 'mP9'], mieng: ['mi0', 'mi1', 'mi2', 'mi3', 'mi4', 'mi5', 'mi6', 'mi7', 'mi8', 'mi9', 'hien'], mau: ['lap', 'ma', 'may', 'mayY', 'mayR'],
  tayT: ['aT', 'nT', 'eT', 'wT', 'moT'], tayP: ['aP', 'nP', 'eP', 'wP', 'moP'], chan: ['cTx', 'cTy', 'cTr', 'cPx', 'cPy', 'cPr'], khac: ['viet', 'den', 'di', 'cung', 'lat', 'tien'], lung: ['lung'], ngoi: ['ngoi'], phim: ['goT', 'goP'],
} as const;
export type Kenh = (typeof NHOM)[keyof typeof NHOM][number];
export const KENH: readonly Kenh[] = Object.values(NHOM).flat() as Kenh[];
export const SO: Record<Kenh, number> = Object.fromEntries(KENH.map((k, i) => [k, i])) as Record<Kenh, number>;
/** Mắt đi trước, rồi đầu, rồi thân, tay theo sau cùng (giây). Đó là thứ làm cho người ta thấy "nó sống". */
const TRE: Record<keyof typeof NHOM, number> = { nhin: 0, matT: 0, matP: 0, mieng: 0.02, mau: 0.02, dau: 0.025, than: 0.035, tayT: 0.055, tayP: 0.055, chan: 0.03, khac: 0, ngoi: 0.03, phim: 0, lung: 0.03 };
const TRE_KENH = new Float64Array(KENH.length); for (const [n, ds] of Object.entries(NHOM)) for (const k of ds) TRE_KENH[SO[k as Kenh]] = TRE[n as keyof typeof NHOM];

/** Khớp vai lúc đứng thẳng: nằm TRONG thân (mép thân ở x = 50 và 118), nên tay giơ lên hay buông xuống cũng không hở. */
export const VAI = { T: [52.5, 114], P: [115.5, 114] } as const;
/** Bàn tay đổi sang góc và độ dài quanh vai: nhờ vậy tay luôn đi theo cung, không cắt ngang người. Tay trái lật gương; góc chạy từ -130 (giơ lên qua phía ngoài) tới 230 (gập vào trong). */
export function cucTay(ben: 'T' | 'P', [x, y]: readonly [number, number]): [number, number] {
  const dx = (x - VAI[ben][0]) * (ben === 'T' ? -1 : 1); const dy = y - VAI[ben][1]; let a = (Math.atan2(dy, dx) * 180) / Math.PI; if (a < -130) a += 360; return [a, Math.hypot(dx, dy)];
}
/** BỘ XƯƠNG TAY (24/12/2026): cánh trên và cẳng tay dài KHÔNG đổi, khuỷu tính ngược từ chỗ bàn tay. Trước đó tay là một đường cong nối vai với bàn tay, bàn tay ở xa thì ống tay dài gấp đôi. */
export const TAY_TREN = 19; /** cẳng tay 17 cộng nửa bàn tay 4,5: tính tới tâm bàn tay */ export const TAY_DUOI = 21.5; /** tay không giãn */ export const GIAN_TAY = 1;
/** Tầm với xa nhất tính từ vai. Mốc nào khai bàn tay xa hơn thì bàn tay dừng ở tầm với: muốn chạm vật ở xa thì người phải nghiêng hay nhích lại. */
export const TAM_TAY = TAY_TREN + TAY_DUOI; /** giơ tay thì vai nhấc lên chừng này, như người thật */ export const VAI_NHAC = 3.6;
/** Nhân vật đầu to: tay KHÔNG cầm đồ mà giơ quá vai thì dài dần theo góc, tới 1,35 lần khi gần thẳng đứng (hoạt hình vẫn làm vậy để tay vượt được đầu). Chuyển mượt theo góc nên mắt không thấy giãn; bề dày tay giữ nguyên. */
export const VUON_TAY = 1.35; /** cú bật chữ V (phấn khích, test xanh, xong bài): tay chéo ra ngoài, vào ra trong 0,2 giây nên mắt thấy cú bật chứ không thấy tay dài */ export const VUON_TOI_DA = 1.6;
export function heDaiTay(/** độ cao hướng tay so với phương ngang, tính bằng độ */ cao: number, toi = VUON_TAY): number { /* cú bật chữ V (hệ số trên 1,35) đạt tối đa ngay ở hướng chéo 45 độ; tay vươn thường thì tới gần thẳng đứng mới tối đa */ const u = Math.max(0, Math.min(1, cao / (toi > VUON_TAY ? 45 : 80))); return 1 + (toi - 1) * u * u * (3 - 2 * u); }
/** Tay vươn chỉ dài ra vừa đủ để bàn tay tới chỗ khai (khuỷu gần thẳng, không vì dài ra mà gập lại), và không quá hệ số của góc đó. */
export const DUOI_TAY = 0.985; export const heVuon = (xa: number, cao: number, toi: number): number => Math.max(1, Math.min(heDaiTay(cao, toi), xa / (TAM_TAY * DUOI_TAY)));
/** Hệ số vươn tối đa của một tay trong một động tác: 0 là tay thường. */
export const vuonCua = (d: { vuon?: string; vuonToi?: number } | null | undefined, b: 'T' | 'P'): number => (d?.vuon?.includes(b) ? Math.min(VUON_TOI_DA, d.vuonToi ?? VUON_TAY) : 0);
/** Bàn tay theo người lúc đứng thẳng. */
export function choTay(ben: 'T' | 'P', a: number, n: number): [number, number] { const d = Math.max(4, Math.min(TAM_TAY * VUON_TOI_DA, n)); const q = (a * Math.PI) / 180; return [VAI[ben][0] + Math.cos(q) * d * (ben === 'T' ? -1 : 1), VAI[ben][1] + Math.sin(q) * d]; }

/** Đi nghiêng thì hai vai dồn về giữa thân: vai gần vào chừng này, vai xa lùi chừng này (nhân với độ xoay). Nhờ vậy cả nhịp đánh tay nằm trong bóng người, không thành hai cánh đập. */
export const VAI_GAN = 20; export const VAI_XA = 10;
export interface KhopTay { vai: [number, number]; khuyu: [number, number]; tay: [number, number]; /** tay ở phía xa khi xoay người: vẽ sau thân và đầu */ xa: boolean; /** hệ số dài đang áp (1 khi tay không vươn) */ dai: number; /** khuỷu lùi ra sau lưng (hay chìa về phía người xem) bao nhiêu: hình chiếu hai đoạn ngắn lại đúng bằng chừng đó, độ dài thật không đổi */ sau: number }
const kep1 = (v: number) => Math.max(-1, Math.min(1, v));
/**
 * Cánh tay từ vai tới bàn tay, theo người lúc đứng thẳng (cả nhóm tay đi theo thân). Hai đoạn dài cố định TRONG KHÔNG GIAN: khuỷu nằm trên vòng tròn quanh trục vai, bàn tay.
 * Tay đưa vào trước người thì khuỷu chìa hẳn ra ngoài; tay giơ ngang hay giơ lên thì khuỷu ở dưới; tay buông thì khuỷu lùi ra sau lưng nhiều hơn là chìa ra hai bên (không thành quai ấm).
 * Giữa các vùng đó khuỷu xoay dần quanh trục vai, bàn tay (đi vòng ra sau lưng), nên không bao giờ lật đột ngột; trên hình chỉ thấy hai đoạn ngắn lại rồi dài ra, bàn tay vẫn đúng chỗ.
 */
export function khopTay(v: ArrayLike<number>, b: 'T' | 'P', dangXa = false, /** động tác xoay hẳn người (đi, chạy): tay phía xa luôn ở sau thân */ luonXa = false, /** cả người đang đi nghiêng */ nghieng = false, /** tay này không cầm, không chạm đồ: giơ quá vai thì được dài dần tới hệ số này (0: tay thường) */ vuon = 0): KhopTay {
  const q = Math.max(-1, Math.min(1, v[SO.q])); const gan = b === 'T' ? q > 0 : q < 0; const sx = VAI[b][0] + (nghieng ? (gan ? VAI_GAN : VAI_XA) * Math.abs(q) * (b === 'T' ? 1 : -1) : (gan ? 5 : 2) * q); const [tx, ty0] = choTay(b, v[SO[`a${b}`]], v[SO[`n${b}`]]); const ty = ty0 + (v[SO[`go${b}`]] || 0);
  const m = b === 'T' ? -1 : 1; /* tính trong hệ đã lật gương: X dương là ra ngoài, Y dương là xuống */ let X = (tx - sx) * m; let Y = ty - VAI[b][1]; /* độ cao của hướng tay so với phương ngang ra ngoài: -90 buông thẳng, 0 ngang, 90 giơ thẳng lên */ const cao = (Math.atan2(-Y, X) * 180) / Math.PI;
  /* giơ tay thì vai nhấc theo */ const nh = Math.max(0, Math.min(1, (Y < 0 ? -Y : 0) / 22)); const sy = VAI[b][1] - VAI_NHAC * nh * nh * (3 - 2 * nh); Y = ty - sy; let d = Math.hypot(X, Y); if (d < 0.01) { X = 0; Y = 1; d = 1; } const ux = X / d; const uy = Y / d; const f = vuon > 1 ? heVuon(d, (Math.atan2(-Y, Math.abs(X)) * 180) / Math.PI, vuon) : 1; const T1 = TAY_TREN * f; const T2 = TAY_DUOI * f; const L = T1 + T2;
  /* tay giơ lên: khuỷu đổi phía theo chỗ bàn tay lấn vào trong vai bao nhiêu (theo khoảng cách, không theo góc: bàn tay ở sát vai nhích một chút thì góc đổi rất nhiều, khuỷu sẽ quất) */ let k = cao < 55 ? kep1((-42 - cao) / 62) : kep1((2 - X) / 9); /* e âm: cố ý gập khuỷu vào trong */ k *= kep1(v[SO[`e${b}`]] * 4 + 1); /* đi, chạy nhìn ngang: khuỷu cả hai tay đều chĩa ra sau lưng, nằm trọn trên mặt hình */ if (nghieng) { k += (1 - k) * Math.min(1, Math.abs(q) / 0.3); if (!gan) k *= 1 - 2 * Math.max(0, Math.min(1, (Math.abs(q) - 0.3) / 0.25)); }
  d = Math.max(Math.abs(T1 - T2) + 2.5, Math.min(L, d)); const a = (T1 * T1 - T2 * T2 + d * d) / (2 * d); const h0 = Math.sqrt(Math.max(0, T1 * T1 - a * a)); const h = h0 * k; /* phía "+": pháp tuyến (Y, -X) */ const ex = a * ux + h * uy; const ey = a * uy - h * ux; const hx = sx + ux * d * m; const hy = sy + uy * d;
  /* Tay xa chỉ lùi ra sau khi bàn tay đã ở ngoài thân: đang ôm đồ trước bụng thì vẫn ở trước. */ const lech = Math.abs(q); const ngoaiThan = b === 'P' ? hx > 120 : hx < 48; const xa = !gan && (ngoaiThan || luonXa) && lech > (dangXa ? 0.2 : 0.32);
  return { vai: [sx, sy], khuyu: [sx + ex * m, sy + ey], tay: [hx, hy], xa, dai: f, sau: h0 * Math.sqrt(Math.max(0, 1 - k * k)) };
}
/** Bề dày cánh tay. Hai tay dùng chung nên luôn bằng nhau; đầu ống ở vai nằm gọn giữa mép thân và màn hình ngực. */
export const DAY_TAY = 15.8; /** cẳng tay thon hơn cánh trên một chút */ export const DAY_CANG = 13.8;
/** Hai đoạn vẽ riêng, đầu bo tròn chồng nhau ở khuỷu: thấy rõ khớp, và tay thon dần về cổ tay. */
/**
 * HÌNH cánh tay (24/12/2026, lần hai): bộ xương chỉ để tính chỗ bàn tay và phía khuỷu; cánh tay VẼ ra là MỘT ống mềm liền, đường tâm là một đường cong trơn từ trong thân ra cổ tay.
 * Khuỷu chỉ là chỗ cong mềm: bán kính cong nhỏ nhất bằng CONG_TAY (cỡ bề dày tay), tay gập sâu thì ống ngắn lại chứ không gãy góc. Bề dày thon đều từ vai ra cổ tay.
 * Gốc ống lùi vào trong thân GOC_TAY đơn vị so với khớp vai, vẽ ở lớp dưới đầu và dưới màn hình ngực (lớp `gocTay`); lớp trên chỉ vẽ từ cách gốc LO_TAY trở ra.
 */
export const GOC_TAY = 4.5; export const CONG_TAY = 14; export const LO_TAY = 9; /** khuỷu bộ xương lệch bao nhiêu thì ống phồng chừng này phần: ống mềm ôm sát thân hơn hai khúc xương */ export const PHONG_TAY = 0.75; const SO_DIEM = 14;
/** Đường tâm ống tay: SO_DIEM + 1 điểm [x0, y0, x1, y1, ...] từ gốc trong thân tới tâm bàn tay. */
export function tamTay(K: KhopTay, b: 'T' | 'P', ra = new Float64Array((SO_DIEM + 1) * 2)): Float64Array {
  const rx = K.vai[0] + (b === 'T' ? GOC_TAY : -GOC_TAY); const ry = K.vai[1] + 1.5; const [hx, hy] = K.tay; const mx = (rx + hx) / 2; const my = (ry + hy) / 2; const w = Math.hypot(hx - rx, hy - ry) || 1; const nx = -(hy - ry) / w; const ny = (hx - rx) / w;
  /* khuỷu lệch khỏi dây cung gốc, bàn tay bao nhiêu thì đường cong phồng về phía đó bấy nhiêu, nhưng không cong gắt hơn CONG_TAY */ const lech = (K.khuyu[0] - mx) * nx + (K.khuyu[1] - my) * ny; const tran = (w * w) / (8 * CONG_TAY); const h = Math.max(-tran, Math.min(tran, lech * PHONG_TAY)); const cx = mx + nx * h * 2; const cy = my + ny * h * 2;
  for (let i = 0; i <= SO_DIEM; i += 1) { const t = i / SO_DIEM; const u = 1 - t; ra[i * 2] = u * u * rx + 2 * u * t * cx + t * t * hx; ra[i * 2 + 1] = u * u * ry + 2 * u * t * cy + t * t * hy; } return ra;
}
/** Lớp trên bắt đầu cách gốc bao nhiêu. Thường là LO_TAY; bàn tay đưa lên trước mặt (dụi mắt, bịt mắt, lau nước mắt) thì đầu cúi che mất đoạn gốc, cẳng tay thành mẩu rời, nên vẽ gần từ tận vai. */
export function loTay(K: KhopTay, b: 'T' | 'P'): number { const em = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); }; const vao = b === 'T' ? K.tay[0] - 42 : 126 - K.tay[0]; return LO_TAY - (LO_TAY - 1.5) * em(vao / 8) * em((108 - K.tay[1]) / 10); }
/** Ống tay thành đường kín quanh đường tâm, bề dày thon đều. `tu` > 0: bỏ đoạn gốc dài chừng đó (lớp trên), đầu bo tròn. */
export function veOngTay(p: But, c: ArrayLike<number>, tu = 0): void {
  const n = c.length / 2; let dai = 0; for (let i = 1; i < n; i += 1) dai += Math.hypot(c[i * 2] - c[i * 2 - 2], c[i * 2 + 1] - c[i * 2 - 1]); const t0 = Math.min(0.5, tu / (dai || 1)); const m = n - 1; const X: number[] = []; const Y: number[] = []; const W: number[] = [];
  for (let i = 0; i <= m; i += 1) { const t = t0 + ((1 - t0) * i) / m; const f = t * m; const j = Math.min(m - 1, Math.floor(f)); const k = f - j; X.push(c[j * 2] + (c[j * 2 + 2] - c[j * 2]) * k); Y.push(c[j * 2 + 1] + (c[j * 2 + 3] - c[j * 2 + 1]) * k); W.push(DAY_TAY / 2 + (DAY_CANG / 2 - DAY_TAY / 2) * t); }
  const NX: number[] = []; const NY: number[] = []; for (let i = 0; i <= m; i += 1) { const a = Math.max(0, i - 1); const z = Math.min(m, i + 1); const dx = X[z] - X[a]; const dy = Y[z] - Y[a]; const l = Math.hypot(dx, dy) || 1; NX.push(-dy / l); NY.push(dx / l); }
  p.moveTo(X[0] + NX[0] * W[0], Y[0] + NY[0] * W[0]); for (let i = 1; i <= m; i += 1) p.lineTo(X[i] + NX[i] * W[i], Y[i] + NY[i] * W[i]); for (let i = m; i >= 0; i -= 1) p.lineTo(X[i] - NX[i] * W[i], Y[i] - NY[i] * W[i]);
  /* đầu gốc bo tròn: nửa vòng quay ngược hướng tay */ for (let k = 1; k < 6; k += 1) { const g = (Math.PI * k) / 6; const co = Math.cos(g); const si = Math.sin(g); p.lineTo(X[0] - (NX[0] * co + NY[0] * si) * W[0], Y[0] - (NY[0] * co - NX[0] * si) * W[0]); } p.closePath();
}
export const duongOngTay = (c: ArrayLike<number>, tu = 0): string => { const b = new ButChuoi(); veOngTay(b, c, tu); return b.s; };
export function veTayTren(p: But, { vai: [a, b], khuyu: [c, d] }: KhopTay): void { p.moveTo(a, b); p.lineTo(c, d); }
export function veCangTay(p: But, { khuyu: [c, d], tay: [e, f] }: KhopTay): void { p.moveTo(c, d); p.lineTo(e, f); }
/** Ống chân có gối (chạy): hai đoạn bằng nhau, gối gập về phía đang chạy tới; bàn chân xa quá thì chân duỗi thẳng. Trả về chỗ đầu gối. */
export function goiChan(hx: number, hy: number, fx: number, fy: number, huong: number, doan = 10.5): [number, number] { const dx = fx - hx; const dy = fy - hy; const d = Math.hypot(dx, dy) || 1; const h = d >= doan * 2 ? 0 : Math.sqrt(doan * doan - (d * d) / 4); /* pháp tuyến quay về phía trước */ let nx = dy / d; let ny = -dx / d; if (nx * huong < 0) { nx = -nx; ny = -ny; } return [hx + dx / 2 + nx * h, hy + dy / 2 + ny * h]; }
/** Đường giữa cánh tay: vai, khuỷu, bàn tay (viền tách lớp vẽ theo đường này, nét bo tròn ở khuỷu). */
export const duongTay = (K: KhopTay): string => { const b = new ButChuoi(); veTay(b, K); return b.s; };
export function veTay(p: But, { vai: [a, b], khuyu: [c, d], tay: [e, f] }: KhopTay): void { p.moveTo(a, b); p.lineTo(c, d); p.lineTo(e, f); }

/** Đổi lời khai trong JSON thành số cho từng kênh. */
export function moRong(o: DoiKenh): Array<[number, number]> {
  const ra: Array<[number, number]> = []; const dat = (k: Kenh, v: number | undefined) => { if (v !== undefined) ra.push([SO[k], v]); };
  for (const k of ['x', 'y', 'r', 's', 'hx', 'hy', 'hr', 'hs', 'q', 'lx', 'ly', 'lap', 'ma', 'may', 'mayY', 'mayR', 'eT', 'eP', 'wT', 'wP', 'moT', 'moP', 'viet', 'den', 'di', 'cung', 'lat', 'ngoi', 'tien', 'lung'] as const) dat(k, o[k]);
  if (o.mat) { const [t, p] = Array.isArray(o.mat) ? o.mat : [o.mat, o.mat]; MAT[t].forEach((v, i) => dat(`mT${i}` as Kenh, i === 9 ? -v : v)); MAT[p].forEach((v, i) => dat(`mP${i}` as Kenh, v)); }
  if (o.mieng) { MIENG[o.mieng].forEach((v, i) => dat(`mi${i}` as Kenh, v)); dat('hien', o.mieng === 'khong' ? 0 : 1); }
  for (const b of ['T', 'P'] as const) { const p = o[`t${b}`]; if (p) { const [a, n] = cucTay(b, p); dat(`a${b}`, a); dat(`n${b}`, n); } const c = o[`c${b}`]; if (c) { dat(`c${b}x`, c[0]); dat(`c${b}y`, c[1]); dat(`c${b}r`, c[2]); } }
  return ra;
}
/** Dáng nghỉ: đúng như con robot đang có trên web. */
export const NGHI: Required<DoiKenh> = { x: 0, y: 0, r: 0, s: 1, hx: 0, hy: 0, hr: 0, hs: 1, q: 0, mat: 'nghi', lx: 0, ly: 0, lap: 0, mieng: 'khong', ma: 0, may: 0, mayY: 0, mayR: 0, tT: [42, 137], tP: [126, 137], eT: 0.5, eP: 0.5, wT: 0, wP: 0, moT: 0, moP: 0, cT: [70, 145, 0], cP: [98, 145, 0], viet: 0, den: 0, di: 0, cung: 0, lat: 0, ngoi: 0, tien: 0, lung: 0 };
export const DANG_NGHI: Float64Array = (() => { const v = new Float64Array(KENH.length); for (const [i, x] of moRong(NGHI)) v[i] = x; return v; })();

// ── Lò xo ──
/** Đáp ứng bước của lò xo, 0 → 1. Vận tốc lúc bắt đầu bằng 0 nên mốc nào chen vào cũng không giật. */
export function loXo(t: number, dai: number, nay = 0): number {
  if (t <= 0) return 0; const w = (2 * Math.PI) / Math.max(0.03, dai); const z = 1 - Math.min(0.75, Math.max(0, nay)); if (z >= 0.999) return 1 - (1 + w * t) * Math.exp(-w * t);
  if (z * w * t > 11) return 1; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}
const deu = (t: number, dai: number) => { const k = Math.max(0, Math.min(1, t / Math.max(0.001, dai))); return k * k * (3 - 2 * k); };
/** Sau chừng này coi như lò xo đã đứng yên (giây). */
const yenSau = (m: MocSo) => (m.deu ? m.dai : (m.dai * 1.45) / (1 - Math.min(0.75, m.nay)) ** 1.15);

const thang = (t: number, dai: number) => Math.max(0, Math.min(1, t / Math.max(0.001, dai)));
interface MocSo { t: number; dai: number; nay: number; deu: ((t: number, dai: number) => number) | null; den: Array<[number, number]> }
export interface DongTacSo { goc: DongTac; moc: MocSo[]; /** lúc mọi lò xo đã đứng yên, không còn gì để vẽ */ yen: number }
const soHoa = (m: Moc): MocSo => ({ t: m.t, dai: m.dai ?? 0.4, nay: m.nay ?? 0, deu: m.kieu === 'deu' ? deu : m.kieu === 'thang' ? thang : null, den: moRong(m.den) });
export function chuanBi(d: DongTac): DongTacSo {
  const moc = d.moc.map(soHoa).sort((a, b) => a.t - b.t); if (d.ket === 'nghi') moc.push(soHoa({ t: d.dai - 0.5, dai: 0.5, den: { ...NGHI, di: undefined } })); /* đã đi tới nơi thì ở lại đó */
  /* Góc tay khai theo vòng tròn quanh vai: mốc sau cách mốc trước hơn 200 độ thì đi đường vòng ngắn hơn, bàn tay không quét cả vòng quanh vai. */ for (const k of [SO.aT, SO.aP]) { let truoc = DANG_NGHI[k]; for (const m of moc) for (const c of m.den) if (c[0] === k) { if (c[1] - truoc > 200) c[1] -= 360; else if (truoc - c[1] > 200) c[1] += 360; truoc = c[1]; } }
  const yen = Math.max(d.dai, ...moc.map((m) => m.t + 0.06 + yenSau(m)), ...(d.hat ?? []).map((h) => h.t + (h.dai ?? 0.9)), ...(d.nhay ?? []).map((n) => n.t + n.dai), ...(d.chop ?? []).map((c) => c + 0.3)); return { goc: d, moc, yen };
}
/** Động tác lặp: các mốc trong đoạn lặp hiện lại mỗi vòng. Trả cả những mốc đã tới ở giây `t`. */
function mocToi(d: DongTacSo, t: number): MocSo[] {
  const L = d.goc.lap; if (!L || t < L[1]) return d.moc.filter((m) => m.t <= t); const vong = L[1] - L[0]; const n = Math.floor((t - L[0]) / vong); const ra = d.moc.filter((m) => m.t < L[1]); const trong = d.moc.filter((m) => m.t >= L[0] && m.t < L[1]);
  for (let i = Math.max(1, n - 2); i <= n; i += 1) for (const m of trong) if (m.t + i * vong <= t) ra.push({ ...m, t: m.t + i * vong }); return ra;
}
const NHAM = moRong({ mat: 'nham' });
const chopMat = (t: number) => (t < 0 || t > 0.28 ? 0 : t < 0.08 ? deu(t, 0.08) : t < 0.11 ? 1 : 1 - deu(t - 0.11, 0.17));
/** Giờ trong vòng lặp, cho những thứ khai theo giây (ngực, chớp mắt, bật nhảy). */
export const gioLap = (d: DongTac, t: number): number => (d.lap && t >= d.lap[1] ? d.lap[0] + ((t - d.lap[0]) % (d.lap[1] - d.lap[0])) : t);

/** Mọi con số của tư thế ở giây `t`. */
export function mau(d: DongTacSo, t: number, ra: Float64Array = new Float64Array(KENH.length), /** đè biểu cảm, trước khi chớp mắt */ de?: (v: Float64Array) => void): Float64Array {
  ra.set(DANG_NGHI); const dich = new Float64Array(DANG_NGHI);
  for (const m of mocToi(d, t)) for (const [i, v] of m.den) { const q = t - m.t - TRE_KENH[i]; ra[i] += (v - dich[i]) * (m.deu ? m.deu(q, m.dai) : loXo(q, m.dai, m.nay)); dich[i] = v; }
  const g = gioLap(d.goc, t); for (const n of d.goc.nhay ?? []) { const k = (g - n.t) / n.dai; if (k > 0 && k < 1) ra[SO.by] -= 4 * n.cao * k * (1 - k); }
  /* gõ phím: hai tay so le, nặng nhẹ không đều cho giống người gõ */ if (d.goc.go) { let A = 0; let hz = 1; let tu = 0; for (const [t0, a, h] of d.goc.go) if (t0 <= g) { A += (a - A) * deu(g - t0, 0.16); hz = h || hz; tu = t0; } if (A > 0.02) { const f = (g - tu) * hz * Math.PI; const k = 0.72 + 0.28 * Math.sin(f / 3 + 1); ra[SO.goT] = A * k * Math.max(0, Math.sin(f)) ** 0.7; ra[SO.goP] = A * (1.44 - k) * Math.max(0, -Math.sin(f)) ** 0.7; } }
  de?.(ra); let c = 0; for (const x of d.goc.chop ?? []) c = Math.max(c, chopMat(g - x)); if (c > 0) nhamLai(ra, c); return ra;
}
/** Khép mắt `k` phần, trên mọi hình mắt. */
export function nhamLai(v: Float64Array, k: number): void { for (const [i, x] of NHAM) v[i] += (x - v[i]) * k; }
/** Hai chuyển động cộng vào nhau có thể ép mắt mỏng tới mức biến mất (thấy khi soi từng khung 24/12/2026). Mắt nhắm vẫn phải là một nét rõ. */
export function giuNet(v: Float64Array): void {
  for (const b of ['T', 'P'] as const) { const o = SO[`m${b}0`]; const canh = v[o + 5] - v[o + 1] - v[o + 4]; if (canh < 0) v[o + 4] = Math.max(1.4, v[o + 4] + canh); if (v[o + 5] < v[o + 1] + v[o + 4]) v[o + 5] = v[o + 1] + v[o + 4]; const giua = v[o + 5] + v[o + 6] - (v[o + 1] - v[o + 2]); if (giua < 4.6) v[o + 6] += 4.6 - giua; if (v[o + 7] < 1.8) v[o + 7] = 1.8; }
}
/** Đồ tự đi: [x, y, xoay, cỡ] cộng thêm ở giây `t`. */
export function vatDi(di: NonNullable<NonNullable<DongTac['vat']>[number]['di']>, t: number): [number, number, number, number] { const ra: [number, number, number, number] = [0, 0, 0, 1]; const dich = [0, 0, 0, 1]; for (const m of di) { if (m.t > t) continue; const k = m.kieu === 'deu' ? deu(t - m.t, m.dai ?? 0.4) : m.kieu === 'thang' ? thang(t - m.t, m.dai ?? 0.4) : loXo(t - m.t, m.dai ?? 0.4, m.nay ?? 0); ([m.x, m.y, m.r, m.k] as const).forEach((v, i) => { if (v === undefined) return; ra[i] += (v - dich[i]) * k; dich[i] = v; }); } return ra; }
export function dangTinh(d: DongTac): Float64Array { const v = new Float64Array(DANG_NGHI); for (const [i, x] of moRong(d.tinh)) v[i] = x; return v; }
export function nguc(d: DongTac, t: number): [TenNguc, number] { const g = gioLap(d, t); let ten: TenNguc = 'dau'; let tu = -9; for (const [x, n] of d.nguc ?? []) if (x <= g && n !== ten) { ten = n; tu = x; } return [ten, g - tu]; }

// ── Có đáng vẽ lại không ──
/** Mỗi kênh đổi một đơn vị thì điểm xa nhất nó kéo theo dời chừng bao nhiêu đơn vị trên hình. */
const NANG: Float64Array = (() => { const w = new Float64Array(KENH.length).fill(1); const d: Partial<Record<Kenh, number>> = { r: 2.4, s: 130, hr: 1.2, hs: 90, q: 13, aT: 0.95, aP: 0.95, eT: 12, eP: 12, wT: 0.3, wP: 0.3, moT: 9, moP: 9, mT9: 0.24, mP9: 0.24, mi9: 0.12, mT8: 8, mP8: 8, mi8: 4, hien: 8, lap: 6, ma: 3, may: 8, mayR: 0.15, cTr: 0.2, cPr: 0.2, viet: 14, den: 14, di: 0, cung: 0.1, lat: 60, ngoi: 14, tien: 28, lung: 90 }; for (const [k, v] of Object.entries(d)) w[SO[k as Kenh]] = v; return w; })();
/** Chỗ dời xa nhất giữa hai tư thế, theo đơn vị của hình (khung rộng 168). */
export function doiXa(a: Float64Array, b: Float64Array): number { let m = 0; for (let i = 0; i < a.length; i += 1) { const x = Math.abs(a[i] - b[i]) * NANG[i]; if (x > m) m = x; } return m; }

// ── Nối động tác ──
const MAT_MIENG: readonly number[] = [...NHOM.matT, ...NHOM.matP, ...NHOM.mieng, ...NHOM.mau].map((k) => SO[k]);
interface NetSo { thay: Map<number, number>; them: Map<number, number>; nguc?: TenNguc }
/** Mắt, miệng, má: thay hẳn (biểu cảm không nhắc má, long lanh thì về mức nghỉ). Đầu, hướng nhìn: cộng thêm. */
export function soNet(d: NetMat): NetSo { const thay = new Map<number, number>(); const them = new Map<number, number>(); const la = new Set(MAT_MIENG); for (const [i, v] of moRong({ ma: 0, lap: 0, may: 0, ...d.den })) (la.has(i) ? thay : them).set(i, v); return { thay, them, nguc: d.nguc }; }
const TAT = 15; // càng lớn phần chênh tắt càng nhanh
/** Người điều khiển: giữ động tác đang diễn và phần chênh lúc chuyển. Không có đồng hồ riêng, nơi gọi đưa giờ vào. */
export class NguoiDien {
  dt: DongTacSo | null = null; tu = 0; private r0 = new Float64Array(KENH.length); private v0 = new Float64Array(KENH.length); private lucNoi = -9; private tat = TAT; private netMoi: NetSo | null = null; private netCu: NetSo | null = null; private tuNet = -9;
  /** Đổi biểu cảm; null = trả mặt về cho động tác. */
  net(d: NetMat | null, gio: number): void { this.netCu = this.netMoi; this.netMoi = d ? soNet(d) : null; this.tuNet = gio; }
  /** Dáng tĩnh (giảm chuyển động): biểu cảm áp thẳng. */
  netTinh(v: Float64Array): Float64Array { const B = this.netMoi; if (B) { for (const i of MAT_MIENG) v[i] = B.thay.get(i) ?? v[i]; B.them.forEach((x, i) => { v[i] += x; }); } return v; }
  get tenNguc(): TenNguc | undefined { return this.netMoi?.nguc; }
  private de(gio: number): ((v: Float64Array) => void) | undefined { const { netCu: A, netMoi: B } = this; if (!A && !B) return undefined; const k = loXo(gio - this.tuNet, 0.34, 0.12); if (k >= 0.9995 && !B) return undefined; return (v) => { for (const i of MAT_MIENG) { const a = A?.thay.get(i) ?? v[i]; const b = B?.thay.get(i) ?? v[i]; v[i] = a + (b - a) * k; } A?.them.forEach((x, i) => { v[i] += x * (1 - k); }); B?.them.forEach((x, i) => { v[i] += x * k; }); }; }
  /** Bắt đầu động tác mới ở giờ `gio`. `giay` = nối sang trong bao lâu (0 = đổi ngay); bỏ trống thì chừng 0,3 giây. */
  dien(d: DongTacSo | null, gio: number, giay?: number): void {
    const nay = this.tinh(gio); const kia = this.tinh(gio - 1 / 120); this.dt = d; this.tu = gio; const de = this.de(gio); const cua = (t: number) => { if (d) return mau(d, t, undefined, de); const x = new Float64Array(DANG_NGHI); de?.(x); return x; }; const A = cua(0); const B = cua(1 / 120);
    for (let i = 0; i < nay.length; i += 1) { this.r0[i] = nay[i] - A[i]; this.v0[i] = (nay[i] - kia[i] - (B[i] - A[i])) * 120; } /* tay vừa quay trọn một vòng (ném tuyết) thì góc lệch đúng 360 độ: cùng một chỗ, đừng quay ngược lại cả vòng */ for (const i of [SO.aT, SO.aP]) if (Math.abs(this.r0[i]) > 200) this.r0[i] -= Math.sign(this.r0[i]) * 360; this.tat = giay ? 6 / giay : TAT; if (giay === 0) { this.r0.fill(0); this.v0.fill(0); } this.lucNoi = giay === 0 ? gio - 99 : gio;
  }
  /** Tư thế ở giờ `gio`. */
  tinh(gio: number): Float64Array {
    const de = this.de(gio); const v = this.dt ? mau(this.dt, Math.max(0, gio - this.tu), undefined, de) : new Float64Array(DANG_NGHI); if (!this.dt) de?.(v); const q = Math.max(0, gio - this.lucNoi); const { tat } = this; if (q < 12 / tat) { const e = Math.exp(-tat * q); for (let i = 0; i < v.length; i += 1) v[i] += (this.r0[i] + (this.v0[i] + tat * this.r0[i]) * q) * e; } giuNet(v); return v;
  }
  /** Còn gì đang động không. Hết thì nơi gọi DỪNG vòng lặp. */
  conDien(gio: number): boolean { return gio - this.lucNoi < 12 / this.tat || gio - this.tuNet < 0.8 || (!!this.dt && (!!this.dt.goc.lap || gio - this.tu < this.dt.yen)); }
}
