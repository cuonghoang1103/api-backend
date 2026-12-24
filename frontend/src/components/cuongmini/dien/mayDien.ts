/**
 * MÁY DIỄN: đọc một động tác JSON, trả ra mọi con số của tư thế ở giây `t`. Hàm thuần, không giữ đồng hồ, không biết tới màn hình: tua tới đâu cũng ra đúng hình,
 * nên web, video, app gốc cho cùng một kết quả.
 *
 * Vì sao luôn mượt: mỗi mốc là một cú lò xo có công thức đóng, cộng dồn lên nhau. Mốc sau tới khi mốc trước chưa xong thì hai chuyển động hoà vào nhau, không khựng.
 * Chuyển sang động tác khác giữa chừng: phần chênh (cả vị trí lẫn vận tốc) tắt dần trong chừng 0,3 giây, không bao giờ nhảy về dáng đầu.
 */
import type { DoiKenh, DongTac, Moc, TenMat, TenMieng, TenNguc } from './kieu';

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
};
const lam = (v: number) => Math.round(v * 100) / 100;
/** Vẽ mười số thành đường kín, quanh gốc (0, 0). */
export function duongHinh(h: ArrayLike<number>, o = 0): string {
  const w = Math.max(0.2, h[o]); const t = h[o + 1]; const a = h[o + 2]; const b = Math.max(t + 0.2, h[o + 5]); const rx = Math.max(0.05, Math.min(h[o + 3], w - 0.02)); const ry = Math.max(0.05, Math.min(h[o + 4], b - t)); const c = h[o + 6]; const m = h[o + 7]; const u = h[o + 8]; const kx = rx * (1 - U); const ky = ry * (1 - U); const i = w - rx;
  /* Mép trên là một cung parabol; góc bo đi vào cung theo đúng tiếp tuyến nên không gồ ở chỗ nối. */
  const vong = (a * 4) / 3; const g = i > 0.4 ? Math.max(-ry * 0.9, Math.min(ry * 0.9, (kx * 2 * a) / i)) : 0;
  return `M${lam(-w)} ${lam(t + ry)}C${lam(-w)} ${lam(t + ky)} ${lam(-w + kx)} ${lam(t + g)} ${lam(-i)} ${lam(t)}C${lam(-i / 3)} ${lam(t - vong)} ${lam(i / 3)} ${lam(t - vong)} ${lam(i)} ${lam(t)}C${lam(w - kx)} ${lam(t + g)} ${lam(w)} ${lam(t + ky)} ${lam(w)} ${lam(t + ry)}L${lam(w)} ${lam(b)}C${lam(w)} ${lam(b + m)} ${lam(w * u)} ${lam(b + c)} 0 ${lam(b + c)}C${lam(-w * u)} ${lam(b + c)} ${lam(-w)} ${lam(b + m)} ${lam(-w)} ${lam(b)}Z`;
}

// ── Kênh ──
const NHOM = {
  than: ['x', 'y', 'r', 's', 'by'], dau: ['hx', 'hy', 'hr', 'hs', 'q'], nhin: ['lx', 'ly'],
  matT: ['mT0', 'mT1', 'mT2', 'mT3', 'mT4', 'mT5', 'mT6', 'mT7', 'mT8', 'mT9'], matP: ['mP0', 'mP1', 'mP2', 'mP3', 'mP4', 'mP5', 'mP6', 'mP7', 'mP8', 'mP9'], mieng: ['mi0', 'mi1', 'mi2', 'mi3', 'mi4', 'mi5', 'mi6', 'mi7', 'mi8', 'mi9', 'hien'], mau: ['lap', 'ma'],
  tayT: ['aT', 'nT', 'eT', 'wT', 'moT'], tayP: ['aP', 'nP', 'eP', 'wP', 'moP'], chan: ['cTx', 'cTy', 'cTr', 'cPx', 'cPy', 'cPr'], khac: ['viet', 'den', 'di', 'cung'],
} as const;
export type Kenh = (typeof NHOM)[keyof typeof NHOM][number];
export const KENH: readonly Kenh[] = Object.values(NHOM).flat() as Kenh[];
export const SO: Record<Kenh, number> = Object.fromEntries(KENH.map((k, i) => [k, i])) as Record<Kenh, number>;
/** Mắt đi trước, rồi đầu, rồi thân, tay theo sau cùng (giây). Đó là thứ làm cho người ta thấy "nó sống". */
const TRE: Record<keyof typeof NHOM, number> = { nhin: 0, matT: 0, matP: 0, mieng: 0.02, mau: 0.02, dau: 0.025, than: 0.035, tayT: 0.055, tayP: 0.055, chan: 0.03, khac: 0 };
const TRE_KENH = new Float64Array(KENH.length); for (const [n, ds] of Object.entries(NHOM)) for (const k of ds) TRE_KENH[SO[k as Kenh]] = TRE[n as keyof typeof NHOM];

/** Khớp vai lúc đứng thẳng: nằm TRONG thân (mép thân ở x = 50 và 118), nên tay giơ lên hay buông xuống cũng không hở. */
export const VAI = { T: [52.5, 114], P: [115.5, 114] } as const;
/** Bàn tay đổi sang góc và độ dài quanh vai: nhờ vậy tay luôn đi theo cung, không cắt ngang người. Tay trái lật gương; góc chạy từ -130 (giơ lên qua phía ngoài) tới 230 (gập vào trong). */
export function cucTay(ben: 'T' | 'P', [x, y]: readonly [number, number]): [number, number] {
  const dx = (x - VAI[ben][0]) * (ben === 'T' ? -1 : 1); const dy = y - VAI[ben][1]; let a = (Math.atan2(dy, dx) * 180) / Math.PI; if (a < -130) a += 360; return [a, Math.hypot(dx, dy)];
}
export const TAM_TAY = 56;
/** Bàn tay theo người lúc đứng thẳng. */
export function choTay(ben: 'T' | 'P', a: number, n: number): [number, number] { const d = Math.max(4, Math.min(TAM_TAY, n)); const q = (a * Math.PI) / 180; return [VAI[ben][0] + Math.cos(q) * d * (ben === 'T' ? -1 : 1), VAI[ben][1] + Math.sin(q) * d]; }

export interface KhopTay { vai: [number, number]; khuyu: [number, number]; tay: [number, number]; /** tay ở phía xa khi xoay người: vẽ sau thân và đầu */ xa: boolean }
/** Cánh tay từ vai tới bàn tay, theo người lúc đứng thẳng (cả nhóm tay đi theo thân). Khuỷu gập ra ngoài, xuống dưới; duỗi xa thì thẳng dần. */
export function khopTay(v: ArrayLike<number>, b: 'T' | 'P', dangXa = false): KhopTay {
  const q = Math.max(-1, Math.min(1, v[SO.q])); const gan = b === 'T' ? q > 0 : q < 0; const sx = VAI[b][0] + (gan ? 5 : 2) * q; const sy = VAI[b][1]; const [hx, hy] = choTay(b, v[SO[`a${b}`]], v[SO[`n${b}`]]); const e = v[SO[`e${b}`]];
  const DAI = 40; const dx = hx - sx; const dy = hy - sy; const dai = Math.hypot(dx, dy) || 1; const cong = Math.max(2.5, dai < DAI ? Math.sqrt(DAI * DAI - dai * dai) * 0.62 : 2.5) * e; let nx = -dy / dai; let ny = dx / dai;
  /* Khuỷu đổi bên thì đi qua số không, không lật đột ngột giữa chừng. */ const ngoai = (b === 'T' ? -1 : 1) * nx * 1.1 + ny * 0.8; const k = Math.max(-1, Math.min(1, ngoai * 3.2)); nx *= k; ny *= k;
  /* Tay xa chỉ lùi ra sau khi bàn tay đã ở ngoài thân: đang ôm đồ trước bụng thì vẫn ở trước. */ const lech = Math.abs(q); const ngoaiThan = b === 'P' ? hx > 120 : hx < 48; const xa = !gan && ngoaiThan && lech > (dangXa ? 0.2 : 0.32);
  return { vai: [sx, sy], khuyu: [sx + dx / 2 + nx * cong * 1.25, sy + dy / 2 + ny * cong * 1.25], tay: [hx, hy], xa };
}
/** Bề dày cánh tay. Hai tay dùng chung nên luôn bằng nhau; đầu ống ở vai nằm gọn giữa mép thân và màn hình ngực. */
export const DAY_TAY = 15.8;
/** Đường giữa cánh tay. Tay gập sát người thì khuỷu tròn hơn, không nhọn thành hình nón. */
export function duongTay({ vai: [a, b], khuyu: [c, d], tay: [e, f] }: KhopTay): string {
  const gap = Math.max(0, Math.min(1, 1 - Math.hypot(e - a, f - b) / 34)); const k = 2 / 3 + 0.26 * gap; const n = (v: number) => Math.round(v * 100) / 100; return `M${n(a)} ${n(b)}C${n(a + (c - a) * k)} ${n(b + (d - b) * k)} ${n(e + (c - e) * k)} ${n(f + (d - f) * k)} ${n(e)} ${n(f)}`;
}

/** Đổi lời khai trong JSON thành số cho từng kênh. */
export function moRong(o: DoiKenh): Array<[number, number]> {
  const ra: Array<[number, number]> = []; const dat = (k: Kenh, v: number | undefined) => { if (v !== undefined) ra.push([SO[k], v]); };
  for (const k of ['x', 'y', 'r', 's', 'hx', 'hy', 'hr', 'hs', 'q', 'lx', 'ly', 'lap', 'ma', 'eT', 'eP', 'wT', 'wP', 'moT', 'moP', 'viet', 'den', 'di', 'cung'] as const) dat(k, o[k]);
  if (o.mat) { const [t, p] = Array.isArray(o.mat) ? o.mat : [o.mat, o.mat]; MAT[t].forEach((v, i) => dat(`mT${i}` as Kenh, i === 9 ? -v : v)); MAT[p].forEach((v, i) => dat(`mP${i}` as Kenh, v)); }
  if (o.mieng) { MIENG[o.mieng].forEach((v, i) => dat(`mi${i}` as Kenh, v)); dat('hien', o.mieng === 'khong' ? 0 : 1); }
  for (const b of ['T', 'P'] as const) { const p = o[`t${b}`]; if (p) { const [a, n] = cucTay(b, p); dat(`a${b}`, a); dat(`n${b}`, n); } const c = o[`c${b}`]; if (c) { dat(`c${b}x`, c[0]); dat(`c${b}y`, c[1]); dat(`c${b}r`, c[2]); } }
  return ra;
}
/** Dáng nghỉ: đúng như con robot đang có trên web. */
export const NGHI: Required<DoiKenh> = { x: 0, y: 0, r: 0, s: 1, hx: 0, hy: 0, hr: 0, hs: 1, q: 0, mat: 'nghi', lx: 0, ly: 0, lap: 0, mieng: 'khong', ma: 0, tT: [41, 133], tP: [127, 133], eT: 0.5, eP: 0.5, wT: 0, wP: 0, moT: 0, moP: 0, cT: [70, 145, 0], cP: [98, 145, 0], viet: 0, den: 0, di: 0, cung: 0 };
export const DANG_NGHI: Float64Array = (() => { const v = new Float64Array(KENH.length); for (const [i, x] of moRong(NGHI)) v[i] = x; return v; })();

// ── Lò xo ──
/** Đáp ứng bước của lò xo, 0 → 1. Vận tốc lúc bắt đầu bằng 0 nên mốc nào chen vào cũng không giật. */
export function loXo(t: number, dai: number, nay = 0): number {
  if (t <= 0) return 0; const w = (2 * Math.PI) / Math.max(0.03, dai); const z = 1 - Math.min(0.75, Math.max(0, nay)); if (z >= 0.999) return 1 - (1 + w * t) * Math.exp(-w * t);
  const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}
const deu = (t: number, dai: number) => { const k = Math.max(0, Math.min(1, t / Math.max(0.001, dai))); return k * k * (3 - 2 * k); };
/** Sau chừng này coi như lò xo đã đứng yên (giây). */
const yenSau = (m: MocSo) => (m.deu ? m.dai : (m.dai * 1.45) / (1 - Math.min(0.75, m.nay)) ** 1.15);

interface MocSo { t: number; dai: number; nay: number; deu: boolean; den: Array<[number, number]> }
export interface DongTacSo { goc: DongTac; moc: MocSo[]; /** lúc mọi lò xo đã đứng yên, không còn gì để vẽ */ yen: number }
const soHoa = (m: Moc): MocSo => ({ t: m.t, dai: m.dai ?? 0.4, nay: m.nay ?? 0, deu: m.kieu === 'deu', den: moRong(m.den) });
export function chuanBi(d: DongTac): DongTacSo {
  const moc = d.moc.map(soHoa).sort((a, b) => a.t - b.t); if (d.ket === 'nghi') moc.push(soHoa({ t: d.dai - 0.5, dai: 0.5, den: { ...NGHI, di: undefined } })); /* đã đi tới nơi thì ở lại đó */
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
export function mau(d: DongTacSo, t: number, ra: Float64Array = new Float64Array(KENH.length)): Float64Array {
  ra.set(DANG_NGHI); const dich = new Float64Array(DANG_NGHI);
  for (const m of mocToi(d, t)) for (const [i, v] of m.den) { const q = t - m.t - TRE_KENH[i]; ra[i] += (v - dich[i]) * (m.deu ? deu(q, m.dai) : loXo(q, m.dai, m.nay)); dich[i] = v; }
  const g = gioLap(d.goc, t); for (const n of d.goc.nhay ?? []) { const k = (g - n.t) / n.dai; if (k > 0 && k < 1) ra[SO.by] -= 4 * n.cao * k * (1 - k); }
  let c = 0; for (const x of d.goc.chop ?? []) c = Math.max(c, chopMat(g - x)); if (c > 0) nhamLai(ra, c); return ra;
}
/** Khép mắt `k` phần, trên mọi hình mắt. */
export function nhamLai(v: Float64Array, k: number): void { for (const [i, x] of NHAM) v[i] += (x - v[i]) * k; }
/** Hai chuyển động cộng vào nhau có thể ép mắt mỏng tới mức biến mất (thấy khi soi từng khung 24/12/2026). Mắt nhắm vẫn phải là một nét rõ. */
export function giuNet(v: Float64Array): void {
  for (const b of ['T', 'P'] as const) { const o = SO[`m${b}0`]; const canh = v[o + 5] - v[o + 1] - v[o + 4]; if (canh < 0) v[o + 4] = Math.max(1.4, v[o + 4] + canh); if (v[o + 5] < v[o + 1] + v[o + 4]) v[o + 5] = v[o + 1] + v[o + 4]; const giua = v[o + 5] + v[o + 6] - (v[o + 1] - v[o + 2]); if (giua < 4.6) v[o + 6] += 4.6 - giua; if (v[o + 7] < 1.8) v[o + 7] = 1.8; }
}
export function dangTinh(d: DongTac): Float64Array { const v = new Float64Array(DANG_NGHI); for (const [i, x] of moRong(d.tinh)) v[i] = x; return v; }
export function nguc(d: DongTac, t: number): [TenNguc, number] { const g = gioLap(d, t); let ten: TenNguc = 'dau'; let tu = -9; for (const [x, n] of d.nguc ?? []) if (x <= g && n !== ten) { ten = n; tu = x; } return [ten, g - tu]; }

// ── Nối động tác ──
const TAT = 15; // càng lớn phần chênh tắt càng nhanh
/** Người điều khiển: giữ động tác đang diễn và phần chênh lúc chuyển. Không có đồng hồ riêng, nơi gọi đưa giờ vào. */
export class NguoiDien {
  dt: DongTacSo | null = null; tu = 0; private r0 = new Float64Array(KENH.length); private v0 = new Float64Array(KENH.length); private lucNoi = -9;
  /** Bắt đầu động tác mới ở giờ `gio`. */
  dien(d: DongTacSo | null, gio: number): void {
    const nay = this.tinh(gio); const kia = this.tinh(gio - 1 / 120); this.dt = d; this.tu = gio; const A = d ? mau(d, 0) : DANG_NGHI; const B = d ? mau(d, 1 / 120) : DANG_NGHI;
    for (let i = 0; i < nay.length; i += 1) { this.r0[i] = nay[i] - A[i]; this.v0[i] = (nay[i] - kia[i] - (B[i] - A[i])) * 120; } this.lucNoi = gio;
  }
  /** Tư thế ở giờ `gio`. */
  tinh(gio: number): Float64Array {
    const v = this.dt ? mau(this.dt, Math.max(0, gio - this.tu)) : new Float64Array(DANG_NGHI); const q = Math.max(0, gio - this.lucNoi); if (q < 0.8) { const e = Math.exp(-TAT * q); for (let i = 0; i < v.length; i += 1) v[i] += (this.r0[i] + (this.v0[i] + TAT * this.r0[i]) * q) * e; } giuNet(v); return v;
  }
  /** Còn gì đang động không. Hết thì nơi gọi DỪNG vòng lặp. */
  conDien(gio: number): boolean { return gio - this.lucNoi < 0.8 || (!!this.dt && (!!this.dt.goc.lap || gio - this.tu < this.dt.yen)); }
}
