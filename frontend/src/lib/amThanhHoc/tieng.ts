/**
 * Bộ tiếng của ba khoá ngoại ngữ, tổng hợp hoàn toàn bằng WebAudio: tiếng ồn lọc, dao động tắt dần, không tệp âm thanh nào.
 * Mỗi hàm chỉ XẾP nốt vào một OfflineAudioContext; may.ts kết xuất một lần thành AudioBuffer rồi phát. Chuông tàu là câu nhạc
 * tự viết, không mô phỏng chuông của hãng hay ga nào. Hệ số `to` chỉnh theo số đo (scripts/am-thanh-hoc/do.mjs).
 */
import { luocRay } from './quyTac';

type Dem = [luc: number, to: number][];
type Loc = { k?: BiquadFilterType; f: number; q?: number; /** Tần số trượt tới [luc, f]. */ toi?: [number, number][] };
type Mang = readonly [f: number, to: number, tat: number][];

/** Bàn xếp tiếng: r() ngẫu nhiên có hạt giống. */
export type Ban = ReturnType<typeof taoBan>;
export function taoBan(c: BaseAudioContext, ra: AudioNode, hat: number) {
  let h = (hat * 2654435761) >>> 0 || 1;
  const r = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  const trang = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = trang.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  const noi = (x: AudioNode, g: GainNode, pan?: Dem) => {
    x.connect(g);
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); vach(p.pan, pan); g.connect(p).connect(ra); } else g.connect(ra);
  };
  const vach = (p: AudioParam, ds: Dem, nen = 0) => { p.setValueAtTime(ds[0][1], Math.max(0, nen + ds[0][0])); for (const [t, v] of ds.slice(1)) p.linearRampToValueAtTime(v, nen + t); };
  /** Tiếng ồn qua một bộ lọc, to nhỏ theo `dem` (giây tính từ t, tuyến tính). */
  const on = (t: number, l: Loc, dem: Dem, pan?: Dem) => {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), het = dem[dem.length - 1][0];
    s.buffer = trang; s.loop = true;
    f.type = l.k ?? 'bandpass'; f.Q.value = l.q ?? 1; f.frequency.setValueAtTime(l.f, t);
    for (const [a, b] of l.toi ?? []) f.frequency.exponentialRampToValueAtTime(b, t + a);
    vach(g.gain, dem, t);
    noi(s.connect(f), g, pan); s.start(t, r() * 1.9); s.stop(t + het);
  };
  /** Một nốt tắt dần (hoặc theo `dem`). `toi`: cao độ trượt. */
  const not = (t: number, f: number, to: number, tat: number, o: { k?: OscillatorType; vao?: number; toi?: [number, number][]; dem?: Dem; pan?: Dem; loc?: number } = {}) => {
    const s = c.createOscillator(), g = c.createGain(), het = o.dem ? o.dem[o.dem.length - 1][0] : tat * 7;
    s.type = o.k ?? 'sine'; s.frequency.setValueAtTime(f, t);
    for (const [a, b] of o.toi ?? []) s.frequency.exponentialRampToValueAtTime(b, t + a);
    if (o.dem) vach(g.gain, o.dem, t);
    else { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + (o.vao ?? 0.002)); g.gain.setTargetAtTime(0, t + (o.vao ?? 0.002), tat); }
    let x: AudioNode = s;
    if (o.loc) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.loc; x = s.connect(l); }
    noi(x, g, o.pan); s.start(t); s.stop(t + het);
  };
  /** Vật cứng va nhau: các dao động riêng của vật cộng một mẩu ồn lúc chạm. */
  const cham = (t: number, to: number, mang: Mang, cao: number, daiOn = 0.012, pan?: Dem) => {
    const lech = 1 + (r() - 0.5) * 0.05;
    for (const [f, v, tat] of mang) not(t, f * lech, to * v, tat, { vao: 0.0012, pan });
    on(t, { f: cao, q: 0.8 }, [[0, 0], [0.001, to * 0.7], [daiOn, to * 0.12], [daiOn * 3, 0]], pan);
  };
  return { r, on, not, cham };
}

const SAT: Mang = [[104, 0.6, 0.04], [208, 0.7, 0.03], [440, 0.6, 0.02], [930, 0.32, 0.012]];
const GO: Mang = [[182, 0.8, 0.04], [415, 0.6, 0.025], [890, 0.25, 0.012]];
const NHUA: Mang = [[330, 0.7, 0.014], [860, 0.6, 0.01], [2150, 0.3, 0.006]];
const KHOI_GO: Mang = [[790, 1, 0.022], [1260, 0.55, 0.016], [2140, 0.25, 0.009]];

/** Bánh tàu qua khớp ray: hai trục của một giá chuyển hướng, nên luôn là "lịch kịch". */
function lichKich(b: Ban, t: number, to: number, nhip: number, pan?: Dem) {
  b.cham(t, to, SAT, 1500, 0.014, pan);
  b.cham(t + nhip * (0.96 + b.r() * 0.08), to * 0.78, SAT, 1150, 0.014, pan);
}
function xiHoi(b: Ban, t: number, to: number) {
  b.on(t, { k: 'highpass', f: 2600 }, [[0, 0], [0.012, to], [0.09, to * 0.55], [0.3, to * 0.16], [0.5, 0]]);
  b.on(t, { f: 900, q: 0.7 }, [[0, 0], [0.02, to * 0.5], [0.2, 0]]);
}
/** Một nhúm lách tách của mặt đĩa. */
function lachTach(b: Ban, tu: number, den: number, moiGiay: number, to: number) {
  for (let t = tu + b.r() / moiGiay; t < den; t += (0.25 + b.r() * 1.5) / moiGiay) b.on(t, { f: 1400 + b.r() * 3600, q: 1.4 }, [[0, 0], [0.0006, to * (0.25 + b.r() ** 3)], [0.004, 0]]);
}

export type LoaiTieng = {
  dai: number;
  to: number;
  xep: (b: Ban) => void;
  /** Đoạn phát khi hoạt ảnh bị bỏ. */
  gon?: readonly [number, number];
  /** Hai lần kêu cùng loại cách nhau ít nhất chừng này giây (mặc định 0,09). */
  gian?: number;
  /** Cao độ xê dịch mỗi lần kêu, ± phần (mặc định 0,03). */
  lech?: number;
  /** Tiếng nền chạy vòng. */
  vong?: boolean;
  haiKenh?: boolean;
  /** Bản thu thật (Kenney, CC0) trong public/sounds/khoa-hoc: [tên tệp, hệ số]. Có thì dùng, `xep` là đường lùi khi không tải được. */
  tep?: readonly (readonly [string, number])[];
};
const dn = <T extends Record<string, LoaiTieng>>(x: T) => x as { [K in keyof T]: LoaiTieng };

export const TIENG = dn({
  /* ── Nhà ga (tiếng Nhật) ── */
  /** Khớp hoạt ảnh `vao` 1,6 giây: tàu tới từ bên trái, dừng ở giây 1,6 rồi xì hơi mở cửa. */
  tauVao: {
    dai: 2.7, to: 0.51, gon: [1.52, 2.7], gian: 1, lech: 0, haiKenh: true,
    xep: (b) => {
      const pan: Dem = [[0, -0.75], [0.5, -0.3], [1.6, 0]];
      b.on(0, { k: 'lowpass', f: 1500, q: 0.5, toi: [[0.6, 620], [1.6, 160]] }, [[0, 0], [0.09, 0.6], [0.35, 0.55], [1, 0.32], [1.6, 0]], pan);
      b.on(0, { f: 420, q: 0.8, toi: [[1.5, 130]] }, [[0, 0], [0.07, 0.6], [0.6, 0.5], [1.2, 0.3], [1.58, 0]], pan);
      b.not(0, 610, 0, 0, { k: 'sawtooth', loc: 1300, toi: [[0.7, 330], [1.55, 74]], dem: [[0, 0], [0.1, 0.08], [1, 0.09], [1.55, 0]], pan });
      b.not(0, 915, 0, 0, { k: 'triangle', toi: [[0.7, 495], [1.55, 111]], dem: [[0, 0], [0.1, 0.05], [1, 0.03], [1.5, 0]], pan });
      for (const t of luocRay([0.1, 0.7, 0.2, 1], 1.6, 15, 0.1)) lichKich(b, t, 0.42 - t * 0.12, 0.045 + t * 0.03, pan);
      // Phanh: rít nhẹ, đục, không chói.
      b.on(0.75, { f: 2350, q: 26, toi: [[0.75, 2120]] }, [[0, 0], [0.3, 0.62], [0.6, 0.55], [0.82, 0]], pan);
      b.on(0.8, { f: 3180, q: 30, toi: [[0.7, 2950]] }, [[0, 0], [0.3, 0.28], [0.72, 0]], pan);
      b.cham(1.59, 0.42, [[70, 1, 0.07], [150, 0.5, 0.04]], 500, 0.03);
      xiHoi(b, 1.68, 0.34);
      b.on(1.86, { f: 520, q: 1.2, toi: [[0.4, 380]] }, [[0, 0], [0.05, 0.15], [0.4, 0.12], [0.46, 0]]); // cửa trượt
      b.cham(2.32, 0.34, GO, 900);
    },
  },
  /** Khớp hoạt ảnh `di` 1,3 giây: chuông, cửa đóng, tàu tăng tốc sang phải; phần sau giây 1,3 là đuôi nhỏ dần. */
  lenTau: {
    dai: 3.1, to: 0.42, gon: [0, 1.1], gian: 1.5, lech: 0, haiKenh: true,
    xep: (b) => {
      ([[784, 0], [1175, 0.1], [1047, 0.2], [1568, 0.32]] as const).forEach(([f, t]) => { b.not(t, f, 0.2, 0.12, { vao: 0.004 }); b.not(t, f * 2, 0.06, 0.07); b.not(t, f * 3.01, 0.035, 0.04); });
      b.on(0.3, { f: 460, q: 1.2 }, [[0, 0], [0.04, 0.16], [0.17, 0.14], [0.2, 0]]);
      b.cham(0.5, 0.5, GO, 1100); b.cham(0.53, 0.25, SAT, 700);
      const pan: Dem = [[0, 0], [0.6, 0], [1.3, 0.6], [2.2, 0.8]];
      b.not(0.55, 92, 0, 0, { k: 'sawtooth', loc: 1500, toi: [[0.32, 250], [0.33, 190], [0.75, 520], [2.3, 760]], dem: [[0, 0], [0.12, 0.14], [0.75, 0.24], [1.4, 0.09], [2.4, 0]], pan });
      b.not(0.55, 138, 0, 0, { k: 'triangle', toi: [[0.32, 375], [0.33, 285], [0.75, 780], [2.3, 1140]], dem: [[0, 0], [0.12, 0.1], [0.75, 0.16], [1.4, 0.05], [2.4, 0]], pan });
      b.on(0.6, { k: 'lowpass', f: 180, q: 0.5, toi: [[0.7, 1300], [1.5, 500], [2.4, 200]] }, [[0, 0], [0.4, 0.4], [0.75, 1.3], [1.3, 0.55], [2.4, 0]], pan);
      for (const t of luocRay([0.6, 0, 0.9, 0.6], 1.3, 6, 0.12)) lichKich(b, t, 0.42 + t * 0.12, 0.09 - t * 0.03, pan);
      for (let t = 1.44, v = 0.5; t < 2.7; t += 0.16) { lichKich(b, t, v, 0.045, pan); v *= 0.7; }
    },
  },
  /** Biển tên ga lật (hoạt ảnh 0,55 giây): một loạt lá lật, lá cuối nằm hẳn xuống. */
  doiGa: {
    dai: 0.62, to: 0.86, gon: [0.29, 0.62], lech: 0.05,
    xep: (b) => [0, 0.05, 0.095, 0.145, 0.2, 0.26, 0.33].forEach((t, i) => b.cham(t + b.r() * 0.012, i === 6 ? 0.6 : 0.24 + b.r() * 0.16, [[520, 0.5, 0.012], [1150, 0.5, 0.008], [2300, 0.2, 0.004]], 2300, 0.008)),
  },
  /** Dấu cộp xuống giấy (chạm ngay ở giây 0,01), rồi nhấc lên. */
  dongDau: {
    dai: 0.6, to: 0.35, lech: 0.05,
    xep: (b) => {
      b.cham(0.01, 0.9, [[122, 0.7, 0.045], [246, 0.9, 0.032], [570, 0.6, 0.018]], 900, 0.02);
      b.on(0.012, { f: 3300, q: 0.6 }, [[0, 0], [0.004, 0.2], [0.05, 0.05], [0.09, 0]]);
      b.on(0.2, { f: 3800, q: 0.7, toi: [[0.12, 5200]] }, [[0, 0], [0.03, 0.08], [0.06, 0.03], [0.09, 0.09], [0.16, 0]]);
      b.cham(0.36, 0.12, GO, 1800);
    },
  },
  /** Tít, vé chạy qua, hai cánh cổng mở. */
  congDung: {
    dai: 0.62, to: 0.49, lech: 0.012, gon: [0, 0.3],
    xep: (b) => {
      b.not(0, 1980, 0, 0, { dem: [[0, 0], [0.004, 0.3], [0.085, 0.27], [0.1, 0]] }); b.not(0, 3960, 0, 0, { dem: [[0, 0], [0.004, 0.05], [0.085, 0.04], [0.1, 0]] });
      b.on(0.1, { f: 780, q: 1.6, toi: [[0.18, 1250]] }, [[0, 0], [0.03, 0.2], [0.16, 0.16], [0.2, 0]]);
      b.cham(0.3, 0.26, NHUA, 1500); b.on(0.38, { f: 2600, q: 1 }, [[0, 0], [0.02, 0.07], [0.12, 0]]);
    },
  },
  /** Hai tiếng trầm, tròn, nhỏ: báo chưa đúng, không trách. */
  congSai: {
    dai: 0.62, to: 0.35, lech: 0.012,
    xep: (b) => ([[294, 0], [247, 0.17]] as const).forEach(([f, t]) => { b.not(t, f, 0.4, 0.075, { vao: 0.014 }); b.not(t, f * 2, 0.16, 0.05, { vao: 0.014 }); b.not(t, f * 3, 0.05, 0.03, { vao: 0.014 }); }),
  },
  /** Máy bán vé: đầu in chạy, dao cắt, vé rơi ra khay. */
  mayVe: {
    dai: 0.85, to: 0.66,
    xep: (b) => {
      b.cham(0, 0.3, NHUA, 1700);
      for (let t = 0.09; t < 0.47; t += 0.021) b.on(t, { f: 2500 + (Math.round(t / 0.021) % 4) * 240, q: 2.4 }, [[0, 0], [0.003, 0.3], [0.011, 0.1], [0.017, 0]]);
      b.not(0.09, 212, 0, 0, { k: 'sawtooth', loc: 800, dem: [[0, 0], [0.02, 0.06], [0.37, 0.06], [0.39, 0]] });
      b.cham(0.54, 0.6, [[420, 0.7, 0.014], [1350, 0.6, 0.012], [2900, 0.3, 0.008]], 3000, 0.012);
      b.on(0.63, { f: 3600, q: 0.8 }, [[0, 0], [0.01, 0.12], [0.09, 0]]); b.cham(0.71, 0.16, NHUA, 2400);
    },
  },
  /** Nền: ngồi trong toa đang chạy đều. */
  trongToa: {
    dai: 13, to: 0.18, vong: true,
    xep: (b) => {
      b.on(0, { k: 'lowpass', f: 260, q: 0.4 }, [[0, 0.5], [3, 0.4], [6, 0.55], [9, 0.42], [13, 0.5]]);
      b.on(0, { f: 620, q: 0.5 }, [[0, 0.1], [4, 0.14], [8, 0.09], [13, 0.12]]);
      b.not(0, 124, 0, 0, { k: 'triangle', dem: [[0, 0.03], [13, 0.03]] });
      for (let t = 1.2; t < 12; t += 2) { lichKich(b, t, 0.16, 0.11); lichKich(b, t + 0.42, 0.12, 0.11); }
    },
  },

  /* ── Phòng đĩa than (tiếng Anh) ── */
  /** Cần quay vào (hoạt ảnh 0,9 giây), kim chạm rãnh ở giây 0,62. */
  datKim: {
    dai: 1.7, to: 0.66, gon: [0.58, 1.7], gian: 0.4,
    xep: (b) => {
      b.cham(0, 0.16, NHUA, 2300);
      b.cham(0.62, 0.7, [[92, 0.6, 0.04], [225, 0.7, 0.026], [640, 0.4, 0.012]], 1700, 0.01);
      b.on(0.63, { f: 2100, q: 0.7, toi: [[0.16, 3400]] }, [[0, 0], [0.015, 0.2], [0.07, 0.08], [0.11, 0.13], [0.2, 0]]);
      b.on(0.62, { k: 'highpass', f: 2400 }, [[0, 0], [0.05, 0.035], [0.6, 0.02], [1.05, 0]]);
      lachTach(b, 0.75, 1.62, 17, 0.4);
    },
  },
  /** Nhấc cần, trả về chỗ nghỉ. */
  gatCan: { dai: 0.5, to: 0.78, gian: 0.15, xep: (b) => { b.on(0, { f: 1700, q: 0.9, toi: [[0.05, 900]] }, [[0, 0], [0.008, 0.12], [0.05, 0]]); b.cham(0.04, 0.34, [[620, 0.6, 0.012], [1580, 0.5, 0.012], [2700, 0.25, 0.01]], 2100); b.cham(0.26, 0.42, [[240, 0.8, 0.022], [700, 0.4, 0.014], [1580, 0.2, 0.01]], 1300); } },
  /** Nền: rãnh trống của đĩa, một vòng 1,8 giây (33 vòng mỗi phút). */
  buiDia: {
    dai: 9, to: 0.28, vong: true,
    xep: (b) => {
      b.on(0, { k: 'highpass', f: 1800 }, [[0, 0.03], [9, 0.03]]); b.on(0, { k: 'lowpass', f: 130 }, [[0, 0.22], [9, 0.22]]);
      lachTach(b, 0, 9, 9, 0.6);
      for (let t = 0.5; t < 9; t += 1.8) b.on(t, { f: 900, q: 0.9 }, [[0, 0], [0.002, 0.16], [0.012, 0]]);
    },
  },
  /** Lật một đĩa trong chồng: bìa cọ bìa rồi đập nhẹ. */
  rutBia: { tep: [['giay', 1.22], ['dat', 1.12]], dai: 0.42, to: 0.89, gian: 0.08, lech: 0.07, xep: (b) => { b.on(0, { f: 950, q: 0.7, toi: [[0.14, 2500]] }, [[0, 0], [0.04, 0.24], [0.12, 0.3], [0.165, 0]]); b.cham(0.16, 0.5, [[205, 0.9, 0.024], [460, 0.5, 0.014], [980, 0.2, 0.008]], 1300, 0.016); b.cham(0.225, 0.14, [[260, 0.8, 0.018]], 1700); } },
  /** Phím máy cassette: ấn xuống, lẫy cài. */
  cassette: { tep: [['nut', 1]], dai: 0.3, to: 0.44, xep: (b) => { b.cham(0, 0.3, NHUA, 1800); b.cham(0.055, 0.8, [[290, 0.9, 0.018], [780, 0.6, 0.012], [1900, 0.35, 0.007]], 2400); b.not(0.058, 3350, 0.03, 0.025); } },
  /** Kim trượt rãnh: ngắn, tối tiếng, không rít. */
  diaXuoc: { dai: 0.44, to: 1.07, gian: 0.3, xep: (b) => { b.on(0, { f: 620, q: 2.6, toi: [[0.1, 2300], [0.24, 760]] }, [[0, 0], [0.02, 0.5], [0.1, 0.62], [0.13, 0.2], [0.17, 0.5], [0.25, 0]]); b.not(0, 190, 0, 0, { k: 'sawtooth', loc: 1600, toi: [[0.1, 520], [0.24, 170]], dem: [[0, 0], [0.02, 0.07], [0.1, 0.09], [0.13, 0.02], [0.17, 0.07], [0.25, 0]] }); b.cham(0.27, 0.2, [[95, 1, 0.03], [210, 0.5, 0.02]], 900); } },
  /** Máy bấm ghim: ấn lò xo, phập, tay bấm bật lên. */
  mayBam: { dai: 0.5, to: 0.38, xep: (b) => { b.on(0, { f: 1500, q: 2, toi: [[0.08, 2300]] }, [[0, 0], [0.03, 0.08], [0.09, 0.05], [0.1, 0]]); b.cham(0.1, 0.9, [[230, 0.8, 0.018], [760, 0.6, 0.014], [1850, 0.5, 0.01], [3100, 0.25, 0.007]], 2600, 0.012); b.cham(0.125, 0.4, GO, 1200); b.cham(0.28, 0.26, NHUA, 2200); b.not(0.28, 1240, 0.05, 0.03); } },
  /** Bút khoanh một vòng trên tờ lịch. */
  butKhoanh: { dai: 0.62, to: 0.36, xep: (b) => { b.cham(0, 0.12, NHUA, 2600); b.on(0.01, { f: 2300, q: 0.9, toi: [[0.14, 3700], [0.3, 2200], [0.45, 3500], [0.58, 2500]] }, [[0, 0], [0.03, 0.26], [0.13, 0.42], [0.21, 0.2], [0.33, 0.4], [0.42, 0.18], [0.5, 0.3], [0.58, 0]]); b.on(0.01, { f: 700, q: 1.2 }, [[0, 0], [0.13, 0.1], [0.21, 0.04], [0.33, 0.1], [0.58, 0]]); } },

  /* ── Tủ trăm chữ (tiếng Trung) ── */
  /** Kéo ngăn: gỗ cọ gỗ, khựng nhẹ, chạm chốt, quai đồng rung. */
  nganGo: {
    tep: [['keo', 0.51]],
    dai: 0.85, to: 0.58, gian: 0.2,
    xep: (b) => {
      b.cham(0, 0.2, [[1450, 0.5, 0.03], [2380, 0.4, 0.04]], 2500);
      const dem: Dem = [[0, 0]]; for (let t = 0.04; t < 0.46; t += 0.035) dem.push([t, 0.24 + b.r() * 0.36]); dem.push([0.5, 0]);
      b.on(0.02, { f: 430, q: 1.1, toi: [[0.45, 640]] }, dem); b.on(0.02, { f: 1500, q: 0.8 }, dem.map(([t, v]) => [t, v * 0.22]));
      b.cham(0.5, 0.7, GO, 900, 0.018); b.not(0.51, 2380, 0.05, 0.06); b.not(0.51, 3550, 0.025, 0.04); b.cham(0.6, 0.14, GO, 1400);
    },
  },
  /** Đẩy ngăn vào: trượt ngắn rồi chạm vách. */
  dayNgan: { tep: [['dong', 0.36]], dai: 0.6, to: 0.43, gian: 0.2, xep: (b) => { b.on(0, { f: 560, q: 1, toi: [[0.24, 420]] }, [[0, 0], [0.04, 0.3], [0.2, 0.4], [0.26, 0]]); b.cham(0.26, 0.8, GO, 800, 0.02); b.cham(0.33, 0.16, GO, 1200); } },
  /** Đặt gói thuốc xuống mặt bàn (chọn ngày học). */
  goiThuoc: { tep: [['buoc', 0.87]], dai: 0.4, to: 0.64, xep: (b) => { b.on(0, { f: 1900, q: 0.7 }, [[0, 0], [0.02, 0.2], [0.1, 0]]); b.cham(0.07, 0.5, GO, 900, 0.02); } },
  /** Hai khối gỗ ghép vào nhau. */
  khoiGo: { tep: [['khoi', 0.71]], dai: 0.3, to: 0.4, lech: 0.06, xep: (b) => { b.cham(0, 0.8, KHOI_GO, 1900, 0.008); b.cham(0.062 + b.r() * 0.014, 0.3, KHOI_GO, 2300, 0.006); } },
  /** Một nét bút lông trên giấy xuyến. */
  butLong: { tep: [['but0', 0.37], ['but1', 0.3], ['but2', 0.29]], dai: 0.6, to: 0.38, gian: 0.12, lech: 0.08, xep: (b) => { b.on(0, { f: 1300, q: 0.6, toi: [[0.2, 2300], [0.5, 1200]] }, [[0, 0], [0.06, 0.2], [0.24, 0.34], [0.4, 0.2], [0.54, 0]]); b.on(0, { k: 'highpass', f: 5200 }, [[0, 0], [0.2, 0.05], [0.5, 0]]); b.cham(0, 0.05, GO, 700); } },
  /** Đĩa cân đồng khẽ chạm: hai đĩa lệch nhau một chút nên tiếng ngân có sóng. */
  canDong: { dai: 2.2, to: 0.19, gian: 0.2, lech: 0.02, xep: (b) => { ([[1244, 0.4, 0.42], [1249, 0.28, 0.4], [2905, 0.16, 0.24], [4690, 0.07, 0.12]] as const).forEach(([f, v, t]) => b.not(0, f, v, t, { vao: 0.003 })); b.on(0, { f: 3600, q: 1 }, [[0, 0], [0.001, 0.12], [0.014, 0]]); b.not(0.2, 1318, 0.08, 0.3, { vao: 0.004 }); } },
  /** Chiêng nhỏ khi xong một phần: gõ mềm, cao độ chùng xuống. */
  chieng: { dai: 3, to: 0.19, gian: 0.6, lech: 0.012, xep: (b) => { ([[262, 0.5, 0.6], [264.5, 0.3, 0.62], [393, 0.24, 0.42], [527, 0.24, 0.36], [703, 0.15, 0.26], [968, 0.1, 0.18], [1420, 0.05, 0.1]] as const).forEach(([f, v, t]) => b.not(0, f * 1.035, v, t, { vao: 0.009, toi: [[0.35, f]] })); b.on(0, { f: 820, q: 0.7 }, [[0, 0], [0.006, 0.22], [0.05, 0]]); b.on(0.02, { f: 2300, q: 0.6 }, [[0, 0], [0.12, 0.035], [0.8, 0]]); } },
  /** Chuông gió: vài ống đồng chạm nhau. */
  chuongGio: { dai: 2.4, to: 0.34, gian: 0.6, lech: 0.02, haiKenh: true, xep: (b) => { const ong = [1568, 1760, 2093, 2349, 2794, 3136]; let t = 0; for (let i = 0; i < 6; i++) { const f = ong[Math.floor(b.r() * 6)], v = 0.3 * (1 - i * 0.1), p = b.r() - 0.5; b.not(t, f, v, 0.22, { vao: 0.003, pan: [[0, p]] }); b.not(t, f * 2.756, v * 0.22, 0.08, { pan: [[0, p]] }); t += 0.07 + b.r() * 0.16; } } },
  /** Nền: ấm nước sôi lăn tăn. */
  amSoi: {
    dai: 9, to: 0.17, vong: true,
    xep: (b) => {
      b.on(0, { f: 420, q: 0.6 }, [[0, 0.1], [2, 0.14], [5, 0.09], [7, 0.13], [9, 0.1]]); b.on(0, { k: 'highpass', f: 4200 }, [[0, 0.012], [4, 0.02], [9, 0.012]]);
      for (let t = 0.02; t < 8.9; t += 0.02 + b.r() * 0.11) { const f = 260 + b.r() * 620, d = 0.02 + b.r() * 0.035; b.not(t, f, 0, 0, { toi: [[d, f * (1.5 + b.r() * 0.5)]], dem: [[0, 0], [d * 0.25, 0.05 + b.r() ** 2 * 0.24], [d, 0]] }); }
    },
  },
});
export type TenTieng = keyof typeof TIENG;

const NOI = 1;
/** Kết xuất một tiếng thành AudioBuffer. Hạt khác nhau ⇒ hai bản nghe hơi khác nhau. */
export async function ketXuat(ten: TenTieng, hat: number, sr = 44100): Promise<AudioBuffer> {
  const t = TIENG[ten], n = Math.round(t.dai * sr), kenh = t.haiKenh ? 2 : 1;
  const c = new OfflineAudioContext(kenh, n, sr);
  const g = c.createGain(), hp = c.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = 45; g.gain.value = t.to;
  hp.connect(g).connect(c.destination);
  t.xep(taoBan(c, hp, hat));
  const b = await c.startRendering();
  if (!t.vong) { // hai đầu luôn chạm 0, không tiếng "tạch"
    for (let k = 0; k < kenh; k++) { const d = b.getChannelData(k), e = Math.round(sr * 0.06); for (let i = 0; i < e; i++) d[n - 1 - i] *= i / e; }
    return b;
  }
  // Vòng lặp: hoà giây cuối vào giây đầu (đẳng công suất), độ dài còn lại n − 1 giây.
  const m = NOI * sr, v = new AudioBuffer({ length: n - m, numberOfChannels: 1, sampleRate: sr }), x = b.getChannelData(0), y = v.getChannelData(0);
  y.set(x.subarray(0, n - m));
  for (let i = 0; i < m; i++) { const a = ((i / m) * Math.PI) / 2; y[i] = x[i] * Math.sin(a) + x[n - m + i] * Math.cos(a); }
  return v;
}

/** Bản thu thật: bỏ khoảng lặng đầu tệp MP3 (đệm của bộ nén, mỗi trình duyệt một khác), nhân hệ số, hai đầu về 0. */
export function gotTep(b: AudioBuffer, to: number): AudioBuffer {
  const x = b.getChannelData(0), sr = b.sampleRate;
  let a = 0, z = x.length - 1;
  while (a < z && Math.abs(x[a]) < 0.004) a++;
  while (z > a && Math.abs(x[z]) < 0.0015) z--;
  a = Math.max(0, a - Math.round(sr * 0.002));
  const n = z - a + 1, v = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: sr }), y = v.getChannelData(0), vao = Math.round(sr * 0.002), het = Math.min(n >> 1, Math.round(sr * 0.03));
  for (let i = 0; i < n; i++) y[i] = x[a + i] * to * Math.min(1, i / vao, (n - 1 - i) / het);
  return v;
}
