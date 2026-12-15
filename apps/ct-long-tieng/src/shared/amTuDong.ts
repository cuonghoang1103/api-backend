/**
 * K5 — SOUND DESIGN TỰ ĐỘNG (phần thuần, có test `amTuDong.test.ts`):
 *   1. Phân tích một tệp SFX từ PCM (`phanTichSfx`): đỉnh âm (để đặt ĐỈNH trùng điểm cắt), khởi âm, đuôi, nền ồn, độ "sạch".
 *   2. Tìm chỗ cần SFX trên bản dựng (`timChoSfx`): chuyển cảnh whip/zoom/trượt ⇒ whoosh (glitch ⇒ glitch), punch zoom / chữ to
 *      ⇒ impact, trước khoảnh khắc lớn (tiêu đề / chữ 3D) ⇒ riser, sticker / nhãn / Lottie ⇒ pop, hình callout ⇒ click.
 *   3. Chọn tệp kho cho từng chỗ (`deXuatSfx`): theo nhóm + độ dài + độ sạch, biến thể NGẪU NHIÊN TẤT ĐỊNH (seed), không lặp
 *      một tệp quá dày. Kết quả đổ vào lệnh `sfxTuDong` (một bước ⌘Z, kênh `sfx` của mixer).
 *   4. Ducking nâng cao bằng KEYFRAME âm lượng trên nhạc nền (`duongDucking` / `kfDucking`): hạ đúng `muc` dB khi có lời, thêm
 *      `sfx` dB khi có SFX lớn, vào/ra theo tấn công/nhả (vào sớm — nhìn trước — nên chữ đầu câu không bị nhạc lấn). Xem trước
 *      (`heSoKf`) và bản xuất (`locKf`) đọc CÙNG đường keyframe ⇒ khớp theo cấu trúc, không phải mô phỏng gần đúng.
 */
import type { AmPhu, DuAn } from './duAn';
import { heSoChuanHoa, type MucKho } from './kho';
import { giaiChuyen } from './hieuUng';
import { batDauClip, tongDaiChuoi } from './chuoi';
import { dbTaiKf, type DiemAm } from './mixer';
import { buocToc, coDuongCong } from './toc';

// ── Phân tích PCM ────────────────────────────────────────────────────────────────────────────────────────────────

export const AM_TAN_SO = 22050;

/** Chỉ mục phụ của một tệp SFX (app tự đo, lưu ở userData — KHÔNG ghi vào kho.json). */
export interface ChiMucSfx {
  /** Độ dài thật (giây). */
  dai: number;
  /** Giây của đỉnh năng lượng (RMS 20 ms) trong tệp — chỗ phải trùng điểm cắt. */
  dinh: number;
  /** Khởi âm: lần đầu tiên năng lượng lên tới đỉnh − 20 dB. */
  dau: number;
  /** Đuôi: lần cuối còn ≥ đỉnh − 40 dB. */
  duoi: number;
  /** Nền ồn (RMS 20 ms thấp nhất) so với đỉnh, dB (càng âm càng sạch). */
  san: number;
  /** Độ sạch 0..1 (nền ồn thấp, đuôi tắt gọn, không bị xén đỉnh). */
  sach: number;
  /** Tâm phổ (Hz) — "độ sáng". */
  sang: number;
}

/** FFT radix-2 tại chỗ. */
export function fftTaiCho(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i += 1) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const g = (-2 * Math.PI) / len; const wr = Math.cos(g); const wi = Math.sin(g);
    for (let i = 0; i < n; i += len) {
      let cr = 1; let ci = 0;
      for (let k = 0; k < len / 2; k += 1) {
        const a = i + k; const b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci; const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

/** Đường bao RMS (dB) cửa sổ `cua` giây, bước `buoc` giây. Phần tử i ứng với tâm cửa sổ ở `i·buoc + cua/2`. */
export function duongBaoDb(pcm: Float32Array, sr: number, cua = 0.02, buoc = 0.005): Float64Array {
  const w = Math.max(1, Math.round(cua * sr)); const h = Math.max(1, Math.round(buoc * sr));
  const n = Math.max(1, Math.floor(Math.max(0, pcm.length - w) / h) + 1);
  const ra = new Float64Array(n);
  for (let f = 0; f < n; f += 1) {
    let s = 0; const o = f * h;
    for (let i = 0; i < w && o + i < pcm.length; i += 1) s += pcm[o + i] * pcm[o + i];
    ra[f] = 10 * Math.log10(Math.max(1e-12, s / w));
  }
  return ra;
}

/** Tâm phổ trung bình (Hz) có trọng số năng lượng, trên tối đa `toiDa` khung 2048 mẫu rải đều. */
export function tamPho(pcm: Float32Array, sr: number, toiDa = 240): number {
  const N = 2048;
  if (pcm.length < N) return 0;
  const soKhung = Math.min(toiDa, Math.floor(pcm.length / N));
  const buoc = Math.floor((pcm.length - N) / Math.max(1, soKhung - 1));
  const re = new Float64Array(N); const im = new Float64Array(N);
  let tu = 0; let mau = 0;
  for (let f = 0; f < soKhung; f += 1) {
    const o = f * buoc;
    for (let i = 0; i < N; i += 1) { re[i] = pcm[o + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); im[i] = 0; }
    fftTaiCho(re, im);
    for (let k = 1; k < N / 2; k += 1) { const m = re[k] * re[k] + im[k] * im[k]; tu += m * ((k * sr) / N); mau += m; }
  }
  return mau > 0 ? tu / mau : 0;
}

const kep = (x: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, x));
const r3 = (x: number): number => Math.round(x * 1000) / 1000;

export function phanTichSfx(pcm: Float32Array, sr = AM_TAN_SO): ChiMucSfx {
  const dai = pcm.length / sr;
  const CUA = 0.02; const BUOC = 0.005;
  const bao = duongBaoDb(pcm, sr, CUA, BUOC);
  let iMax = 0;
  for (let i = 1; i < bao.length; i += 1) if (bao[i] > bao[iMax]) iMax = i;
  const dinhDb = bao[iMax];
  const tai = (i: number) => Math.min(dai, i * BUOC + CUA / 2);
  let iDau = iMax; for (let i = 0; i <= iMax; i += 1) if (bao[i] >= dinhDb - 20) { iDau = i; break; }
  let iDuoi = iMax; for (let i = bao.length - 1; i >= iMax; i -= 1) if (bao[i] >= dinhDb - 40) { iDuoi = i; break; }
  // Nền ồn = khoảnh khắc im nhất (RMS 20 ms): tệp sạch tắt hẳn ở đâu đó (đuôi), tệp ồn không bao giờ xuống dưới nền.
  let thap = dinhDb; for (const v of bao) if (v < thap) thap = v;
  const san = Math.max(-90, thap - dinhDb);
  const cuoi = bao.slice(Math.max(0, bao.length - Math.round(0.03 / BUOC)));
  const duoiDb = cuoi.length ? Math.max(...cuoi) - dinhDb : -90;
  let xen = 0; for (let i = 0; i < pcm.length; i += 1) if (Math.abs(pcm[i]) >= 0.999) xen += 1;
  // Ngắn hơn ~0,15 s thì không có chỗ im nào để đo nền ồn ⇒ coi như sạch.
  const s1 = dai < 0.15 ? 1 : kep((-san - 25) / 35);
  const s2 = kep((-duoiDb - 15) / 25);
  const s3 = xen / Math.max(1, pcm.length) < 0.001 ? 1 : 0;
  return { dai: r3(dai), dinh: r3(tai(iMax)), dau: r3(tai(iDau)), duoi: r3(tai(iDuoi)), san: Math.round(san * 10) / 10, sach: Math.round((0.5 * s1 + 0.3 * s2 + 0.2 * s3) * 100) / 100, sang: Math.round(tamPho(pcm, sr, 60)) };
}

// ── Tìm chỗ cần SFX ──────────────────────────────────────────────────────────────────────────────────────────────

export type LoaiSfx = 'whoosh' | 'impact' | 'riser' | 'pop' | 'click' | 'glitch';
export const TEN_LOAI_SFX: Record<LoaiSfx, string> = { whoosh: 'Whoosh', impact: 'Impact', riser: 'Riser', pop: 'Pop', click: 'Click', glitch: 'Glitch' };
/** 1 = ít (chỉ chỗ rõ nhất), 2 = vừa, 3 = nhiều. */
export type MucDoSfx = 1 | 2 | 3;

export interface ChoSfx {
  loai: LoaiSfx;
  /** Giây DỰNG mà ĐỈNH của SFX phải rơi vào (điểm cắt / lúc chữ hiện). */
  t: number;
  ly: string;
  /** Id clip / lớp gây ra chỗ này. */
  nguon: string;
  /** Độ mạnh 0..1 (âm lượng nhân thêm). */
  manh: number;
  /** Độ dài SFX mong muốn (giây). */
  daiMuon: number;
}

/** Tiền tố id của SFX do lệnh `sfxTuDong` đặt — chạy lại thì thay đúng những cái này, không đụng SFX người dùng tự đặt. */
export const TIEN_TO_SFX_TU_DONG = 'tdsfx';
export const laSfxTuDong = (a: Pick<AmPhu, 'id'>): boolean => a.id.startsWith(TIEN_TO_SFX_TU_DONG);

/** Kiểu chuyển cảnh ⇒ loại SFX. `mem` = chuyển cảnh dịu (mờ / qua đen) — chỉ thêm whoosh nhẹ ở mức nhiều. */
export function loaiSfxChuyen(kieu: string): LoaiSfx | 'mem' | null {
  const g = giaiChuyen(kieu);
  if (!g) return null;
  if (/^whip|^zoom$|^spin$/.test(kieu) || g.them === 'mo-ngang' || g.them === 'xoay') return 'whoosh';
  if (kieu === 'glitch' || g.them === 'nhieu' || /pixel/.test(g.xfade)) return 'glitch';
  if (g.gl) return 'whoosh';
  if (/^(slide|smooth|wipe|cover|reveal|push|squeeze|zoom|hl|hr|vu|vd|diag|circle|radial|rect|horz|vert)/.test(g.xfade)) return 'whoosh';
  return 'mem';
}

const KHOANG_PUNCH: Record<MucDoSfx, number> = { 1: 10, 2: 6, 3: 3 };
const SO_RISER: Record<MucDoSfx, number> = { 1: 1, 2: 2, 3: 3 };
const TRAN_POP: Record<MucDoSfx, number> = { 1: 6, 2: 15, 3: 40 };
export const TRAN_SFX: Record<MucDoSfx, number> = { 1: 12, 2: 30, 3: 80 };

/** Độ "to" của lớp chữ (0 = thường): chữ 3D, cỡ lớn, đếm số, tên/nội dung kiểu tiêu đề. */
function doLonChu(l: DuAn['lop'][number]): number {
  if (l.loai !== 'chu' || l.an) return 0;
  let d = 0;
  if (l.baChieu) d += 3;
  if (l.co >= 140) d += 2; else if (l.co >= 100) d += 1;
  if (l.demSo) d += 1;
  if (d > 0 && /tiêu đề|tieu de|hook|title|intro|mở đầu/i.test(`${l.ten} ${l.noiDung}`)) d += 1;
  return d;
}

/** Mọi chỗ cần SFX trên bản dựng, theo giây dựng, đã sắp. Không đặt chỗ đã có SFX người dùng tự đặt (± 0,25 s). */
export function timChoSfx(d: DuAn, mucDo: MucDoSfx = 2): ChoSfx[] {
  const tong = tongDaiChuoi(d.chuoi);
  const dau = batDauClip(d.chuoi);
  const ra: ChoSfx[] = [];
  // 1. Chuyển cảnh: đỉnh âm = điểm cắt (chuyển cảnh nằm GIỮA chỗ nối, hai bên mỗi bên dai/2).
  d.chuoi.forEach((c, i) => {
    if (i === 0 || !c.chuyen) return;
    const loai = loaiSfxChuyen(c.chuyen.kieu);
    if (!loai || (loai === 'mem' && mucDo < 3)) return;
    const daiMuon = kep(c.chuyen.dai * 1.6, 0.45, 1.4);
    ra.push({ loai: loai === 'mem' ? 'whoosh' : loai, t: dau[i], ly: `chuyển cảnh ${c.chuyen.kieu} vào clip ${c.id}`, nguon: c.id, manh: loai === 'mem' ? 0.55 : 1, daiMuon });
  });
  // 3. Chữ to xuất hiện ⇒ impact; 4. khoảnh khắc lớn ⇒ riser kết thúc đúng lúc chữ hiện.
  const chuTo = d.lop.map((l) => ({ l, lon: doLonChu(l) })).filter((x) => x.lon > 0 && x.l.batDau < tong - 0.1);
  for (const { l, lon } of chuTo) ra.push({ loai: 'impact', t: l.batDau, ly: `chữ to xuất hiện: "${l.loai === 'chu' ? l.noiDung.slice(0, 30) : l.ten}"`, nguon: l.id, manh: kep(0.6 + 0.12 * lon), daiMuon: 1.4 });
  const riserCho = [...chuTo].filter((x) => x.l.batDau >= 1.2).sort((a, b) => b.lon - a.lon || a.l.batDau - b.l.batDau);
  const daRiser: number[] = [];
  for (const { l } of riserCho) {
    if (daRiser.length >= SO_RISER[mucDo]) break;
    if (daRiser.some((t) => Math.abs(t - l.batDau) < 8)) continue;
    daRiser.push(l.batDau);
    ra.push({ loai: 'riser', t: l.batDau, ly: `dâng lên trước "${l.loai === 'chu' ? l.noiDung.slice(0, 30) : l.ten}"`, nguon: l.id, manh: 1, daiMuon: kep(Math.min(2, l.batDau - 0.2), 1, 2.5) });
  }
  // Không có chữ to: riser trước chuyển cảnh mạnh đầu tiên sau giây thứ 3 (mức vừa trở lên).
  if (!daRiser.length && mucDo >= 2) {
    const c = ra.find((x) => (x.loai === 'whoosh' || x.loai === 'glitch') && x.manh >= 1 && x.t >= 3);
    if (c) ra.push({ loai: 'riser', t: c.t, ly: 'dâng lên trước chuyển cảnh mạnh đầu tiên', nguon: c.nguon, manh: 0.8, daiMuon: 1.5 });
  }
  // 2. Punch zoom trên mốc nhịp: impact, giãn cách theo mức (ưu tiên phách mạnh); bỏ mốc sát đầu/cuối bài và mốc cách whoosh /
  //    impact chữ / riser dưới 0,75 s (hai cú đập dính nhau nghe như lỗi).
  const n = d.hieuUngNhip;
  if (n.punch > 0) {
    const ban = ra.filter((x) => x.loai !== 'pop' && x.loai !== 'click').map((x) => x.t);
    const moc = d.danhDau.filter((x) => (n.theo === 'beat' ? x.loai === 'beat' || x.loai === 'downbeat' : x.loai === 'downbeat')).filter((x) => x.t >= 0.5 && x.t < tong - 1)
      .filter((x) => ban.every((t) => Math.abs(t - x.t) >= 0.75))
      .sort((a, b) => (a.loai === b.loai ? a.t - b.t : a.loai === 'downbeat' ? -1 : 1));
    const chon: number[] = [];
    for (const m of moc) if (chon.every((t) => Math.abs(t - m.t) >= KHOANG_PUNCH[mucDo])) chon.push(m.t);
    for (const t of chon) ra.push({ loai: 'impact', t, ly: `punch zoom (mốc ${n.theo === 'beat' ? 'nhịp' : 'phách mạnh'})`, nguon: 'hieuUngNhip', manh: kep(0.55 + 0.45 * n.punch), daiMuon: 1 });
  }
  // K2 — hiệu ứng đặt tại mốc: punch / rung ⇒ impact, glitch / tách màu ⇒ glitch (chớp sáng không kèm tiếng).
  for (const x of d.danhDau) {
    if (!x.hu || x.t < 0.2 || x.t >= tong - 0.3 || x.hu.kieu === 'chop') continue;
    const glitch = x.hu.kieu === 'glitch' || x.hu.kieu === 'rgb';
    ra.push({ loai: glitch ? 'glitch' : 'impact', t: x.t, ly: `hiệu ứng ${x.hu.kieu} tại mốc`, nguon: 'hieuUngTai', manh: kep(0.5 + 0.5 * x.hu.manh), daiMuon: glitch ? 0.5 : 1 });
  }
  // K2 — speed ramp / velocity: whoosh đặt đỉnh vào lúc clip vụt nhanh nhất (≥ 2×), giãn cách như punch (mức vừa trở lên).
  if (mucDo >= 2) {
    const dinh: number[] = [];
    d.chuoi.forEach((c, i) => {
      if (c.dongBang || !coDuongCong(c)) return;
      let T = dau[i]; let tot = 0; let tTot = -1;
      for (const b of buocToc(c)) { const dai = Math.abs(b.b - b.a) / b.v; if (b.v >= 2 && b.v > tot) { tot = b.v; tTot = T + dai / 2; } T += dai; }
      if (tTot >= 0.5 && tTot < tong - 0.5 && dinh.every((t) => Math.abs(t - tTot) >= KHOANG_PUNCH[mucDo])) dinh.push(tTot);
    });
    for (const t of dinh) ra.push({ loai: 'whoosh', t: r3(t), ly: 'clip vụt nhanh (speed ramp)', nguon: 'tocDo', manh: 0.7, daiMuon: 0.8 });
  }
  // 5. Sticker / nhãn / Lottie ⇒ pop; hình callout ⇒ click.
  let soPop = 0;
  for (const l of [...d.lop].sort((a, b) => a.batDau - b.batDau)) {
    if (l.an || l.batDau >= tong - 0.05 || soPop >= TRAN_POP[mucDo]) continue;
    const sticker = l.loai === 'nhan' || (l.loai === 'anh' && (!!l.lottie || /^(sticker|lottie)/.test(l.khoId ?? '')));
    const callout = l.loai === 'hinh';
    if (!sticker && !callout) continue;
    soPop += 1;
    ra.push({ loai: callout ? 'click' : 'pop', t: l.batDau, ly: `${callout ? 'callout' : 'sticker'} "${l.ten}" xuất hiện`, nguon: l.id, manh: 1, daiMuon: callout ? 0.1 : 0.18 });
  }
  // Lọc: chỗ đã có SFX tự đặt; trùng loại quá sát; pop đè lên impact cùng lúc.
  const tuDat = d.amPhu.filter((a) => a.kieu === 'sfx' && !laSfxTuDong(a)).map((a) => a.batDau);
  const sap = ra.filter((x) => x.t >= 0 && x.t < tong).sort((a, b) => a.t - b.t);
  const giu: ChoSfx[] = [];
  for (const x of sap) {
    if (tuDat.some((t) => Math.abs(t - x.t) < 0.25)) continue;
    const gan = (loai: LoaiSfx[], kc: number) => giu.some((y) => loai.includes(y.loai) && Math.abs(y.t - x.t) < kc);
    if (gan([x.loai], x.loai === 'pop' || x.loai === 'click' ? 0.35 : 0.6)) continue;
    if ((x.loai === 'pop' || x.loai === 'click') && gan(['impact'], 0.15)) continue;
    giu.push(x);
  }
  return giu.slice(0, TRAN_SFX[mucDo]);
}

// ── Chọn tệp kho ─────────────────────────────────────────────────────────────────────────────────────────────────

/** Nhóm kho (loai hieu-ung-am-thanh) cho từng loại SFX, kèm khoảng độ dài chấp nhận. */
const NHOM_SFX: Record<LoaiSfx, { nhom: string[]; tenThem?: RegExp; dai: [number, number] }> = {
  whoosh: { nhom: ['whoosh', 'chuyen-canh'], tenThem: /sweep|whoosh|woosh|swoosh|vut|vút/i, dai: [0.3, 2.2] },
  impact: { nhom: ['impact'], dai: [0.3, 3.4] },
  riser: { nhom: ['riser'], dai: [0.9, 3.8] },
  pop: { nhom: ['pop'], dai: [0.04, 0.6] },
  click: { nhom: ['click'], dai: [0.02, 0.45] },
  glitch: { nhom: ['glitch'], dai: [0.15, 1.6] },
};
/** Đỉnh ước lượng khi chưa có chỉ mục (tỉ lệ độ dài): whoosh đỉnh giữa, impact/pop đỉnh ngay đầu, riser đỉnh ở cuối. */
const DINH_UOC: Record<LoaiSfx, (dai: number) => number> = {
  whoosh: (x) => 0.55 * x, impact: (x) => Math.min(0.03, x / 4), riser: (x) => Math.max(0, x - 0.08), pop: (x) => Math.min(0.01, x / 4), click: () => 0.005, glitch: (x) => Math.min(0.05, x / 4),
};
/** Trần hệ số cuối của một SFX tự động (tệp đỉnh −1 dBTP ⇒ đỉnh ≈ −7 dBFS). */
export const TRAN_HE_SO = 0.5;
const AM_LUONG: Record<LoaiSfx, number> = { whoosh: 0.55, impact: 0.7, riser: 0.5, pop: 0.5, click: 0.45, glitch: 0.45 };

/** PRNG tất định (mulberry32). */
export function taoNgauNhien(seed: number): () => number {
  let a = (Math.floor(seed) >>> 0) || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface UngVienSfx { m: MucKho; cm: ChiMucSfx | null; dai: number; diem: number }

/** Ứng viên kho cho một loại SFX, đã chấm điểm theo độ dài mong muốn + độ sạch (+ ưu tiên tệp phân phối lại được). */
export function ungVienSfx(kho: MucKho[], chiMuc: Record<string, ChiMucSfx>, loai: LoaiSfx, daiMuon: number): UngVienSfx[] {
  const cfg = NHOM_SFX[loai];
  const ra: UngVienSfx[] = [];
  for (const m of kho) {
    if (m.loai !== 'hieu-ung-am-thanh' || !m.duongDan || !cfg.nhom.includes(m.nhom)) continue;
    if (m.nhom === 'chuyen-canh' && !(cfg.tenThem?.test(`${m.ten} ${m.duongDan}`))) continue;
    if (m.coTep === false && !m.taiVe) continue;
    const cm = chiMuc[m.duongDan] ?? null;
    const dai = cm?.dai ?? m.thoiLuong ?? 0;
    if (!(dai >= cfg.dai[0] && dai <= cfg.dai[1])) continue;
    const lechDai = Math.abs(Math.log2(Math.max(0.02, dai) / Math.max(0.02, daiMuon)));
    const sach = cm ? cm.sach : 0.6;
    ra.push({ m, cm, dai, diem: kep(1 - 0.7 * lechDai, -1, 1) + 0.5 * sach + (m.choPhepPhanPhoiLai ? 0.08 : 0) });
  }
  return ra.sort((a, b) => b.diem - a.diem || a.m.id.localeCompare(b.m.id));
}

export interface DeXuatSfx {
  /** Số thứ tự (để duyệt: `chon: [k…]`). */
  k: number;
  loai: LoaiSfx;
  /** Giây dựng mà đỉnh âm rơi vào. */
  t: number;
  ly: string;
  khoId: string;
  tep: string;
  ten: string;
  thoiLuongTep: number;
  lufs: number | null;
  /** Đặt trên timeline + khúc dùng của tệp: đỉnh tệp (`dinh`) ⇒ batDau + dinh − a = t. */
  batDau: number;
  a: number;
  ketThuc: number;
  amLuong: number;
  moVao: number;
  dinh: number;
  giayPhep: string;
}

export interface TuyChonSfx {
  mucDo?: MucDoSfx;
  seed?: number;
  /** Nhân âm lượng 0,2..2. */
  amLuong?: number;
  /** Chỉ những loại này. */
  loai?: LoaiSfx[];
}

/**
 * Chỗ ⇒ tệp: trong nhóm ứng viên điểm cao (≥ điểm tốt nhất − 0,35, tối đa 6) chọn ngẫu nhiên tất định có trọng số; một tệp không
 * dùng lại trong 6 s, và không lặp lại 2 lần gần nhất cùng loại (trừ khi nhóm chỉ còn đúng nó).
 */
export function deXuatSfx(d: DuAn, kho: MucKho[], chiMuc: Record<string, ChiMucSfx>, tc: TuyChonSfx = {}): DeXuatSfx[] {
  const mucDo = tc.mucDo ?? 2;
  const rng = taoNgauNhien(tc.seed ?? 1);
  const tong = tongDaiChuoi(d.chuoi);
  const nhan = kep(tc.amLuong ?? 1, 0.2, 2);
  const lanCuoi = new Map<string, number>();
  const ganDay: Partial<Record<LoaiSfx, string[]>> = {};
  const ra: DeXuatSfx[] = [];
  for (const cho of timChoSfx(d, mucDo)) {
    if (tc.loai?.length && !tc.loai.includes(cho.loai)) continue;
    const uv = ungVienSfx(kho, chiMuc, cho.loai, cho.daiMuon);
    if (!uv.length) continue;
    const nhom = uv.filter((x) => x.diem >= uv[0].diem - 0.35).slice(0, 6);
    const truoc = ganDay[cho.loai] ?? [];
    const hop = (x: UngVienSfx) => !(cho.t - (lanCuoi.get(x.m.duongDan!) ?? -1e9) < 6) && !truoc.includes(x.m.duongDan!);
    const loc = nhom.filter(hop);
    const ds = loc.length ? loc : nhom.filter((x) => !(cho.t - (lanCuoi.get(x.m.duongDan!) ?? -1e9) < 1.5));
    const pool = ds.length ? ds : nhom;
    const w = pool.map((x) => Math.max(0.05, x.diem - pool[pool.length - 1].diem + 0.25));
    let r = rng() * w.reduce((s, x) => s + x, 0);
    let chon = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i += 1) { r -= w[i]; if (r <= 0) { chon = pool[i]; break; } }
    const rel = chon.m.duongDan!;
    lanCuoi.set(rel, cho.t);
    ganDay[cho.loai] = [...truoc, rel].slice(-2);
    const dinh = chon.cm?.dinh ?? DINH_UOC[cho.loai](chon.dai);
    let batDau = cho.t - dinh; let a = 0;
    if (batDau < 0) { a = -batDau; batDau = 0; }
    if (a >= chon.dai - 0.03 || batDau >= tong - 0.03) continue;
    const ketThuc = Math.min(tong, batDau + (chon.dai - a));
    // Tệp SFX đã chuẩn đỉnh −1 dBTP; chuẩn hoá LUFS của bản dựng (+tới 20 dB cho tệp ngắn có LUFS thấp) làm pop / click vượt
    // 0 dBFS trước bộ chặn đỉnh ⇒ trần: hệ số cuối (LUFS × âm lượng) ≤ TRAN_HE_SO × nhan (đỉnh ≈ −7 dBFS ở mức thường).
    const lufs = typeof chon.m.doLonLUFS === 'number' ? chon.m.doLonLUFS : null;
    const amLuong = Math.min(kep(AM_LUONG[cho.loai] * cho.manh * nhan, 0.05, 2), (TRAN_HE_SO * nhan) / heSoChuanHoa(lufs));
    ra.push({
      k: ra.length, loai: cho.loai, t: r3(cho.t), ly: cho.ly, khoId: chon.m.id, tep: rel, ten: chon.m.tenVi || chon.m.ten, thoiLuongTep: chon.dai,
      lufs,
      batDau: r3(batDau), a: r3(a), ketThuc: r3(ketThuc), amLuong: Math.max(0.02, Math.round(amLuong * 100) / 100),
      moVao: cho.loai === 'riser' ? r3(Math.min(0.6, 0.3 * chon.dai)) : 0, dinh: r3(dinh), giayPhep: chon.m.giayPhep,
    });
  }
  return ra;
}

// ── Ducking nâng cao (keyframe) ──────────────────────────────────────────────────────────────────────────────────

export interface CauHinhDucking {
  /** Nhạc hạ bao nhiêu dB khi có lời (−30..0). */
  muc: number;
  /** Thời gian hạ xuống (ms) — bắt đầu TRƯỚC câu nói đúng bấy nhiêu (nhìn trước). */
  tanCong: number;
  /** Thời gian trả lên (ms) sau khi ngừng nói. */
  nha: number;
  /** Hạ THÊM bao nhiêu dB khi có SFX lớn (−12..0). */
  sfx: number;
}
export const DUCKING_MAC_DINH: CauHinhDucking = { muc: -12, tanCong: 250, nha: 600, sfx: -4 };

export function chuanHoaDucking(x: unknown): CauHinhDucking {
  const o = (typeof x === 'object' && x ? x : {}) as Record<string, unknown>;
  const so = (v: unknown, md: number, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(kep(v, lo, hi) * 10) / 10 : md);
  return { muc: so(o.muc, DUCKING_MAC_DINH.muc, -30, 0), tanCong: so(o.tanCong, DUCKING_MAC_DINH.tanCong, 20, 2000), nha: so(o.nha, DUCKING_MAC_DINH.nha, 50, 3000), sfx: so(o.sfx, DUCKING_MAC_DINH.sfx, -12, 0) };
}

export type Doan = [number, number];

/** Gộp đoạn chồng / cách nhau dưới `khe` giây; bỏ đoạn ngắn hơn `ngan`. */
export function gopDoanAm(ds: Doan[], khe = 0, ngan = 0): Doan[] {
  const s = ds.filter((x) => x[1] > x[0]).map((x) => [x[0], x[1]] as Doan).sort((a, b) => a[0] - b[0]);
  const ra: Doan[] = [];
  for (const x of s) { const c = ra[ra.length - 1]; if (c && x[0] - c[1] <= khe) c[1] = Math.max(c[1], x[1]); else ra.push(x); }
  return ra.filter((x) => x[1] - x[0] >= ngan);
}

/**
 * Đoạn có lời từ chuỗi độ to tức thời (ebur128 M, cửa sổ 400 ms, phần tử i = khối kết thúc ở (i+1)·buoc): ngưỡng = phân vị 95 % − 20 dB
 * (không thấp hơn −50 LUFS). Cửa sổ 400 ms vượt ngưỡng gần như ngay khi lời bắt đầu (chỉ cần ~1 % cửa sổ có lời) nhưng còn vượt tới
 * ~0,35 s sau khi lời dứt ⇒ đầu đoạn = mép khối đầu − 0,1 s, cuối đoạn = mép khối cuối − 0,3 s.
 */
export function doanLoiTuDoAm(theoGiay: Array<number | null>, buoc: number): Doan[] {
  const v = theoGiay.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return [];
  const nguong = Math.max(-50, v[Math.floor(v.length * 0.95)] - 20);
  const ra: Doan[] = [];
  let i0 = -1;
  for (let i = 0; i <= theoGiay.length; i += 1) {
    const tren = i < theoGiay.length && typeof theoGiay[i] === 'number' && (theoGiay[i] as number) >= nguong;
    if (tren && i0 < 0) i0 = i;
    if (!tren && i0 >= 0) { ra.push([Math.max(0, r3((i0 + 1) * buoc - 0.1)), r3(i * buoc - 0.3)]); i0 = -1; }
  }
  return gopDoanAm(ra, 0.3, 0.2);
}

/** SFX "lớn" của dự án (kênh sfx, hệ số cuối âm lượng × chuẩn LUFS ≥ 0,3, dài ≥ 0,25 s): đoạn [đầu, min(cuối, đầu + 2 s)]. */
export function doanSfxLon(d: DuAn): Doan[] {
  return gopDoanAm(d.amPhu.filter((a) => a.kieu === 'sfx' && a.amLuong * heSoChuanHoa(a.lufs) >= 0.3 && a.ketThuc - a.batDau >= 0.25).map((a) => [a.batDau, Math.min(a.ketThuc, a.batDau + 2)] as Doan));
}

/**
 * Đường ducking trên TIMELINE: [giây dựng, dB]. Mức đích = (đang nói ? muc : 0) + (đang có SFX lớn ? sfx : 0). Mỗi lần mức đích
 * GIẢM: dốc xuống dài `tanCong`, xong ĐÚNG lúc đổi (nhìn trước); mỗi lần TĂNG: dốc lên dài `nha` bắt đầu lúc đổi. Khe giữa hai
 * đoạn ngắn hơn tanCong + nha thì gộp (khỏi "bơm"). Quá 196 điểm ⇒ gộp khe rộng dần.
 */
export function duongDucking(loi: Doan[], sfxLon: Doan[], cfg: CauHinhDucking, tong: number): DiemAm[] {
  const tc = cfg.tanCong / 1000; const nh = cfg.nha / 1000;
  for (let khe = tc + nh + 0.05; ; khe *= 1.6) {
    const L = gopDoanAm(loi, khe, 0.05);
    const S = cfg.sfx < -0.05 ? gopDoanAm(sfxLon, khe, 0.05) : [];
    const moc = [...new Set([0, ...L.flat(), ...S.flat()].map(r3))].filter((t) => t <= tong + 1e-6).sort((a, b) => a - b);
    const trong = (ds: Doan[], t: number) => ds.some((x) => t >= x[0] - 1e-6 && t < x[1] - 1e-6);
    const muc = (t: number) => (trong(L, t) ? cfg.muc : 0) + (trong(S, t) ? cfg.sfx : 0);
    const ra: DiemAm[] = [[0, muc(0)]];
    let cu = muc(0);
    for (const t of moc.slice(1)) {
      const moi = muc(t);
      if (Math.abs(moi - cu) < 0.05) continue;
      const tr = ra[ra.length - 1];
      if (moi < cu) { const a = Math.max(tr[0] + 0.01, t - tc); ra.push([r3(a), cu], [r3(Math.max(a + 0.01, t)), moi]); }
      else { const a = Math.max(tr[0] + 0.01, t); ra.push([r3(a), cu], [r3(a + nh), moi]); }
      cu = moi;
    }
    // Dốc lên cuối chồng điểm sau ⇒ bỏ điểm đi lùi.
    const sach: DiemAm[] = [];
    for (const p of ra) { if (sach.length && p[0] <= sach[sach.length - 1][0] + 0.005) sach[sach.length - 1] = [sach[sach.length - 1][0], p[1]]; else sach.push([p[0], Math.round(p[1] * 10) / 10]); }
    if (sach.length <= 196 || khe > 60) return sach;
  }
}

/** Đường ducking (timeline) ⇒ keyframe của một âm thanh phụ (giây kể từ `batDau`, xén theo độ dài khối). */
export function kfDucking(duong: DiemAm[], a: Pick<AmPhu, 'batDau' | 'ketThuc'>): DiemAm[] | undefined {
  if (!duong.length || duong.every((p) => Math.abs(p[1]) < 0.05)) return undefined;
  const dai = a.ketThuc - a.batDau;
  const ra: DiemAm[] = [[0, Math.round(dbTaiKf(duong, a.batDau) * 10) / 10]];
  for (const [t, db] of duong) { const x = t - a.batDau; if (x > 0.005 && x < dai - 0.005) ra.push([r3(x), db]); }
  ra.push([r3(dai), Math.round(dbTaiKf(duong, a.ketThuc) * 10) / 10]);
  return ra.length > 200 ? ra.slice(0, 200) : ra;
}
