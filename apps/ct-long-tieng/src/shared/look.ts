/**
 * LOOK điện ảnh 1 chạm (K1): LUT (kho) + hạt phim động + halation/bloom + tối viền + quang sai màu + khung đen (letterbox).
 *
 * MỘT nguồn sự thật cho cả hai phía (hàm thuần, có test `look.test.ts`):
 *  - `thamSoLook` đổi các thanh 0..1 thành tham số vật lý (px theo khung ra, ngưỡng, sigma, góc tối viền…);
 *  - bản xuất dựng chuỗi lọc ffmpeg từ đó (`locLook` / `locLookDoan`), xem trước (renderer/dung/xemLook.ts, WebGL2)
 *    dựng shader TỪ CÙNG tham số ⇒ khung xem trước ≈ khung xuất (so ảnh: K1 trong sổ lỗi / báo cáo).
 *
 * Thứ tự (cả hai phía): RGB phẳng → LUT (độ mạnh) → quang sai (kênh đỏ phóng to quanh tâm) → quầng sáng (vùng sáng
 * thu 1/4, cắt ngưỡng, nhoè Gauss, nhuộm màu halation đỏ–cam / bloom trung tính, trộn screen) → tối viền
 * (cos⁴ của ffmpeg `vignette`) → hạt (nhiễu Gauss theo khung ở lưới thô, phóng song tuyến, grainmerge) → yuv420p → khung đen.
 * Look nằm SAU màu toàn bài (`mau`) và TRƯỚC chữ/sticker/phụ đề (chữ không bị hạt, vẫn đè lên khung đen được).
 */

export type KhungDen = '' | '2.39' | '2' | '1.85';
export const KHUNG_DEN: Record<Exclude<KhungDen, ''>, { ten: string; tiLe: number }> = {
  '2.39': { ten: '2.39:1 (anamorphic)', tiLe: 2.39 },
  '2': { ten: '2:1 (univisium)', tiLe: 2 },
  '1.85': { ten: '1.85:1 (rạp phẳng)', tiLe: 1.85 },
};

export interface Look {
  /** Mã preset đã áp ('' = tuỳ chỉnh / không). Chỉ để hiển thị + "cường độ" áp lại; giá trị thật nằm ở các trường dưới. */
  preset: string;
  /** Cường độ đã dùng khi áp preset (0..1). */
  cuongDo: number;
  /** Đường dẫn TƯƠNG ĐỐI trong kho của tệp .cube (null = không LUT). */
  lut: string | null;
  lutTen: string;
  /** 0..1 */
  lutManh: number;
  /** Hạt phim 0..1 và cỡ hạt 1..4 (px ở khung cạnh ngắn 1080). */
  hat: number;
  hatCo: number;
  /** Halation (quầng đỏ–cam quanh vùng sáng, như phim thiếu lớp chống loá) 0..1. */
  quang: number;
  /** Bloom (quầng sáng trung tính) 0..1. */
  bloom: number;
  /** Tối viền 0..1. */
  toiVien: number;
  /** Quang sai màu (viền đỏ/lam ở mép khung) 0..1. */
  vienMau: number;
  /** Khung đen điện ảnh ('' = không). */
  khungDen: KhungDen;
}

export const LOOK_KHONG: Look = { preset: '', cuongDo: 1, lut: null, lutTen: '', lutManh: 1, hat: 0, hatCo: 1.5, quang: 0, bloom: 0, toiVien: 0, vienMau: 0, khungDen: '' };

/** Look có làm gì không (không ⇒ bỏ qua cả xem trước lẫn bản xuất). */
export const lookCoTacDung = (l: Look | null | undefined): l is Look =>
  !!l && (!!l.lut && l.lutManh > 0.001 || l.hat > 0.001 || l.quang > 0.001 || l.bloom > 0.001 || l.toiVien > 0.001 || l.vienMau > 0.001 || !!l.khungDen);

export interface PresetLook {
  ten: string;
  moTa: string;
  /** Giá trị ở cường độ 1. */
  look: Omit<Look, 'preset' | 'cuongDo'>;
}

const P = (lut: string, lutTen: string, x: Partial<Look>): Omit<Look, 'preset' | 'cuongDo'> => ({ ...LOOK_KHONG, lut: `mau/${lut}.cube`, lutTen, ...x });

/** Preset 1 chạm. LUT nằm trong kho lõi (đóng gói vào app): `mau/look-*.cube`, tự tạo CC0 (_cong-cu/lam_lut_look.py). */
export const PRESET_LOOK: Record<string, PresetLook> = {
  cinematic: { ten: 'Cinematic', moTa: 'Teal–cam + hạt nhẹ + halation + khung đen 2.39', look: P('look-cinematic-teal-cam', 'Look điện ảnh teal–cam', { hat: 0.22, hatCo: 1.5, quang: 0.4, bloom: 0.15, toiVien: 0.3, khungDen: '2.39' }) },
  'vlog-am': { ten: 'Vlog ấm', moTa: 'Ấm, sáng, da hồng + bloom mềm, không khung đen', look: P('look-vlog-am', 'Look vlog ấm', { hat: 0.1, hatCo: 1.2, quang: 0.1, bloom: 0.3, toiVien: 0.18 }) },
  'tech-toi': { ten: 'Tech tối', moTa: 'Lạnh, tối, neon nổi + bloom + quang sai nhẹ', look: P('look-tech-toi', 'Look tech tối', { hat: 0.14, hatCo: 1, bloom: 0.4, toiVien: 0.45, vienMau: 0.3 }) },
  'phim-am': { ten: 'Phim ấm', moTa: 'Âm bản ấm, hạt to + halation rõ + khung 1.85', look: P('look-phim-am', 'Look phim ấm (âm bản)', { hat: 0.45, hatCo: 2.2, quang: 0.55, bloom: 0.1, toiVien: 0.32, vienMau: 0.1, khungDen: '1.85' }) },
  'phim-lanh': { ten: 'Phim lạnh', moTa: 'Dương bản lạnh trong, hạt mịn + halation nhẹ', look: P('look-phim-lanh', 'Look phim lạnh (dương bản)', { hat: 0.3, hatCo: 1.5, quang: 0.25, bloom: 0.1, toiVien: 0.25 }) },
  moody: { ten: 'Moody', moTa: 'Trầm, bạc màu + tối viền sâu + khung 2:1', look: P('look-moody', 'Look moody', { hat: 0.25, hatCo: 1.6, quang: 0.2, toiVien: 0.5, vienMau: 0.1, khungDen: '2' }) },
  'bac-au': { ten: 'Bắc Âu', moTa: 'Nhạt, sáng, lạnh trung tính + bloom mỏng', look: P('look-bac-au', 'Look Bắc Âu (nhạt)', { hat: 0.12, hatCo: 1.3, bloom: 0.2, toiVien: 0.12 }) },
  'den-trang': { ten: 'Đen trắng', moTa: 'Noir hiện đại: chữ S sâu + hạt + khung 2.39', look: P('look-den-trang-dien-anh', 'Look đen trắng điện ảnh', { hat: 0.4, hatCo: 1.8, bloom: 0.2, toiVien: 0.45, khungDen: '2.39' }) },
};

const ty = (x: number, k: number) => Math.round(x * k * 1000) / 1000;

/** Áp preset ở cường độ k (0..1): LUT + mọi hiệu ứng nhân k; cỡ hạt + khung đen giữ nguyên. */
export function lookTuPreset(ma: string, k = 1): Look | null {
  const p = PRESET_LOOK[ma];
  if (!p) return null;
  const c = Math.max(0, Math.min(1, k));
  const l = p.look;
  return { ...l, preset: ma, cuongDo: c, lutManh: ty(l.lutManh, c), hat: ty(l.hat, c), quang: ty(l.quang, c), bloom: ty(l.bloom, c), toiVien: ty(l.toiVien, c), vienMau: ty(l.vienMau, c) };
}

const so = (v: unknown, md: number, min: number, max: number): number =>
  (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : md);
const laDuongKhoCube = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0 && v.length <= 400 && /\.cube$/i.test(v) && !v.startsWith('/') && !v.split('/').some((x) => x === '..' || x === '' || x === '.');

/** Dữ liệu bất kỳ ⇒ Look hợp lệ (null nếu không phải object). */
export function chuanHoaLook(v: unknown): Look | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  return {
    preset: typeof o.preset === 'string' && (o.preset === '' || o.preset in PRESET_LOOK || o.preset === 'khong') ? o.preset : '',
    cuongDo: so(o.cuongDo, 1, 0, 1),
    lut: laDuongKhoCube(o.lut) ? o.lut : null,
    lutTen: typeof o.lutTen === 'string' ? o.lutTen.slice(0, 80) : '',
    lutManh: so(o.lutManh, 1, 0, 1),
    hat: so(o.hat, 0, 0, 1),
    hatCo: so(o.hatCo, 1.5, 1, 4),
    quang: so(o.quang, 0, 0, 1),
    bloom: so(o.bloom, 0, 0, 1),
    toiVien: so(o.toiVien, 0, 0, 1),
    vienMau: so(o.vienMau, 0, 0, 1),
    khungDen: o.khungDen === '2.39' || o.khungDen === '2' || o.khungDen === '1.85' ? o.khungDen : '',
  };
}

// ── Tham số vật lý (dùng chung xem trước + xuất) ───────────────────────────────

/** Độ lệch chuẩn đo được của ffmpeg `noise=c0s=S` (Gauss, ffmpeg 6.0 + 8.1): σ ≈ 0,57·S, trung bình lệch ≈ −0,0115·S (mức 8-bit). */
export const NOISE_SIGMA_TREN_S = 0.57;
export const NOISE_LECH_TREN_S = -0.0115;

export interface ThamSoLook {
  W: number;
  H: number;
  lutManh: number;
  /** Quang sai: kênh R phóng lên Wr×Hr (song tuyến) rồi cắt lại W×H từ (ox, oy). */
  ca: { Wr: number; Hr: number; ox: number; oy: number } | null;
  /** Quầng sáng ở lưới 1/4: ngưỡng (0..1), sigma (px của lưới 1/4), hệ số nhuộm [r, g, b]. */
  glow: { Wq: number; Hq: number; nguong: number; sigma: number; mau: [number, number, number] } | null;
  /** Góc `vignette` của ffmpeg (0 = tắt). */
  vignette: number;
  /** Hạt: cường độ S của `noise` (mức 8-bit), lưới Wg×Hg phóng song tuyến lên W×H. */
  hat: { S: number; Wg: number; Hg: number } | null;
  /** Bề cao mỗi dải đen trên/dưới (px, chẵn). */
  bars: number;
}

export function thamSoLook(l: Look, W: number, H: number): ThamSoLook {
  const k = Math.min(W, H) / 1080;
  const ca = l.vienMau > 0.001 ? (() => {
    const s = 1 + 0.008 * l.vienMau;
    const Wr = Math.max(W + 2, Math.round((W * s) / 2) * 2);
    const Hr = Math.max(H + 2, Math.round((H * s) / 2) * 2);
    return { Wr, Hr, ox: Math.floor((Wr - W) / 2), oy: Math.floor((Hr - H) / 2) };
  })() : null;
  const g = Math.max(l.quang, l.bloom);
  const glow = g > 0.001 ? {
    Wq: Math.max(2, Math.round(W / 4)), Hq: Math.max(2, Math.round(H / 4)),
    nguong: 0.6, sigma: Math.round(4.5 * k * 100) / 100,
    mau: [0.75 * l.bloom + 1.25 * l.quang, 0.75 * l.bloom + 0.42 * l.quang, 0.75 * l.bloom + 0.2 * l.quang].map((x) => Math.min(2, Math.round(x * 1000) / 1000)) as [number, number, number],
  } : null;
  const S = Math.round(l.hat * 36);
  const co = l.hatCo * k;
  const hat = S >= 1 ? (co <= 1.05 ? { S, Wg: W, Hg: H } : { S, Wg: Math.max(2, Math.round(W / co)), Hg: Math.max(2, Math.round(H / co)) }) : null;
  const tl = l.khungDen ? KHUNG_DEN[l.khungDen].tiLe : 0;
  const bars = tl && W / H < tl - 1e-3 ? Math.round((H - W / tl) / 4) * 2 : 0;
  return { W, H, lutManh: l.lut ? l.lutManh : 0, ca, glow, vignette: l.toiVien > 0.001 ? Math.round(l.toiVien * 1.1 * 1000) / 1000 : 0, hat, bars };
}

// ── Chuỗi lọc ffmpeg ───────────────────────────────────────────────────────────

const s3 = (n: number) => String(Math.round(n * 1000) / 1000);
export const thoatTepLoc = (p: string) => p.replace(/\\/g, '/').replace(/:/g, '\\\\:').replace(/'/g, "\\\\'");

/**
 * Look lên một luồng hình W×H (nhãn `vao` ⇒ `ra`, yuv420p). `lutTuyetDoi` = đường dẫn tuyệt đối của .cube (null = bỏ LUT).
 * `the` làm nhãn trung gian không trùng khi có nhiều đoạn look.
 */
export function locLook(l: Look, lutTuyetDoi: string | null, W: number, H: number, fps: number, vao: string, ra: string, the = ''): string[] {
  const p = thamSoLook(l, W, H);
  const n = (x: string) => `[lk${the}${x}]`;
  const loc: string[] = [];
  let cur = n('a');
  // MỌI nối giữa các khâu ghim `format=gbrp`: không ghim thì ffmpeg được quyền đàm phán vignette / blend sang YUV
  // (rẻ hơn với nó) ⇒ grainmerge trừ 128 trên Y giới hạn (mọi điểm tối đi ~2), vignette nhân cả sắc độ — lệch xem trước.
  const G = ',format=gbrp';
  loc.push(`${vao}format=gbrp,setsar=1${cur}`);
  if (lutTuyetDoi && p.lutManh > 0.001) {
    const lut = `lut3d=file='${thoatTepLoc(lutTuyetDoi)}':interp=tetrahedral`;
    const o = n('l');
    if (p.lutManh >= 0.999) loc.push(`${cur}${lut}${G}${o}`);
    else loc.push(`${cur}split=2${n('l1')}${n('l2')}`, `${n('l2')}${lut}${G}${n('l3')}`, `${n('l1')}${n('l3')}blend=all_mode=normal:all_opacity=${s3(p.lutManh)}${G}${o}`);
    cur = o;
  }
  if (p.ca) {
    const { Wr, Hr, ox, oy } = p.ca;
    loc.push(`${cur}split=2${n('c1')}${n('c2')}`,
      `${n('c2')}extractplanes=r,scale=${Wr}:${Hr}:flags=bilinear,crop=${W}:${H}:${ox}:${oy},setsar=1${n('c3')}`,
      `${n('c1')}${n('c3')}mergeplanes=map0s=0:map0p=0:map1s=0:map1p=1:map2s=1:map2p=0:format=gbrp${n('c')}`);
    cur = n('c');
  }
  if (p.glow) {
    const { Wq, Hq, nguong, sigma, mau } = p.glow;
    const T = Math.round(nguong * 255);
    const nguongExpr = `'clip((val-${T})*${s3(255 / (255 - T))},0,255)'`;
    loc.push(`${cur}split=2${n('g1')}${n('g2')}`,
      `${n('g2')}scale=${Wq}:${Hq}:flags=area,lutrgb=r=${nguongExpr}:g=${nguongExpr}:b=${nguongExpr},gblur=sigma=${s3(sigma)}:steps=3,`
      + `colorchannelmixer=rr=${s3(mau[0])}:gg=${s3(mau[1])}:bb=${s3(mau[2])},scale=${W}:${H}:flags=bilinear,setsar=1${G}${n('g3')}`,
      `${n('g1')}${n('g3')}blend=all_mode=screen${G}${n('g')}`);
    cur = n('g');
  }
  if (p.vignette > 0) { loc.push(`${cur}vignette=angle=${s3(p.vignette)}${G}${n('v')}`); cur = n('v'); }
  if (p.hat) {
    const { S, Wg, Hg } = p.hat;
    loc.push(`color=c=black:s=${Wg}x${Hg}:r=${fps},format=gray,lut=c0=128,noise=c0s=${S}:c0f=t${Wg !== W || Hg !== H ? `,scale=${W}:${H}:flags=bilinear` : ''},`
      + `mergeplanes=map0s=0:map0p=0:map1s=0:map1p=0:map2s=0:map2p=0:format=gbrp,setsar=1${G}${n('h1')}`,
      `${cur}${n('h1')}blend=all_mode=grainmerge:shortest=1${G}${n('h')}`);
    cur = n('h');
  }
  const bars = p.bars > 0 ? `,fillborders=top=${p.bars}:bottom=${p.bars}:mode=fixed:color=black` : '';
  loc.push(`${cur}format=yuv420p${bars}${ra}`);
  return loc;
}

export interface DoanLook { tu: number; den: number; look: Look | null; lut: string | null }

/**
 * Nhiều đoạn look theo giây dựng (clip có look riêng): một đoạn ⇒ áp thẳng; nhiều ⇒ tách luồng, xén từng đoạn, áp, nối lại.
 * Đoạn `look` null / không tác dụng ⇒ để nguyên.
 */
export function locLookDoan(doan: DoanLook[], W: number, H: number, fps: number, vao: string, ra: string): string[] {
  const ds = doan.filter((d) => d.den - d.tu > 1e-3);
  if (!ds.length) return [`${vao}null${ra}`];
  if (ds.length === 1) return lookCoTacDung(ds[0].look) ? locLook(ds[0].look, ds[0].lut, W, H, fps, vao, ra) : [`${vao}null${ra}`];
  const loc: string[] = [`${vao}split=${ds.length}${ds.map((_, i) => `[lks${i}]`).join('')}`];
  ds.forEach((d, i) => {
    const cuoi = i === ds.length - 1;
    loc.push(`[lks${i}]trim=start=${s3(d.tu)}${cuoi ? '' : `:end=${s3(d.den)}`},setpts=PTS-STARTPTS[lkt${i}]`);
    if (lookCoTacDung(d.look)) loc.push(...locLook(d.look, d.lut, W, H, fps, `[lkt${i}]`, `[lko${i}]`, `${i}_`));
    else loc.push(`[lkt${i}]format=yuv420p[lko${i}]`);
  });
  loc.push(`${ds.map((_, i) => `[lko${i}]`).join('')}concat=n=${ds.length}:v=1:a=0${ra}`);
  return loc;
}

/** Look hiệu lực của từng clip (clip.look ghi đè look dự án) ⇒ đoạn theo giây dựng, gộp đoạn kề giống nhau. */
export function gopDoanLook(theoClip: Array<{ dai: number; look: Look | null }>): Array<{ tu: number; den: number; look: Look | null }> {
  const ra: Array<{ tu: number; den: number; look: Look | null }> = [];
  let t = 0;
  for (const c of theoClip) {
    const l = lookCoTacDung(c.look) ? c.look : null;
    const truoc = ra[ra.length - 1];
    if (truoc && JSON.stringify(truoc.look) === JSON.stringify(l)) truoc.den = t + c.dai;
    else ra.push({ tu: t, den: t + c.dai, look: l });
    t += c.dai;
  }
  return ra;
}

/** Danh sách preset cho Trợ lý / bảng. */
export const danhSachLook = () => Object.entries(PRESET_LOOK).map(([ma, p]) => ({ ma, ten: p.ten, moTa: p.moTa, lut: p.look.lut, hat: p.look.hat, quang: p.look.quang, bloom: p.look.bloom, toiVien: p.look.toiVien, vienMau: p.look.vienMau, khungDen: p.look.khungDen || null }));
