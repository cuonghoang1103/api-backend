/**
 * Hiệu ứng hình của bản dựng — mô hình + bộ dựng chuỗi lọc ffmpeg (hàm thuần, có test `hieuUng.test.ts`):
 *  - chuyển cảnh giữa hai clip (xfade có "tay cầm" ⇒ KHÔNG làm đổi thời lượng bản dựng),
 *  - máy quay ảo trên clip (Ken Burns),
 *  - hiệu ứng theo nhịp (punch zoom, rung, chớp sáng, tách màu RGB) trên các mốc beat,
 *  - màu toàn bài: LUT (kho) + độ mạnh, sáng/tương phản/bão hoà/nhiệt độ, hạt phim, tối viền, lớp phủ kho có hoà trộn.
 */
import { noiLocMau, sangRgb, sangYuv } from './mau709';

/** Kiểu chuyển cảnh dựng sẵn (ngoài `xfade:<tên>` lấy thẳng từ kho). */
export const CHUYEN_SAN: Record<string, { ten: string; xfade: string; them?: 'mo-ngang' | 'mo-doc' | 'xoay' | 'nhieu' | 'mo' }> = {
  'whip-trai': { ten: 'Whip ← (lia nhanh)', xfade: 'slideleft', them: 'mo-ngang' },
  'whip-phai': { ten: 'Whip → (lia nhanh)', xfade: 'slideright', them: 'mo-ngang' },
  'whip-len': { ten: 'Whip ↑ (lia dọc)', xfade: 'slideup', them: 'mo-doc' },
  'whip-xuong': { ten: 'Whip ↓ (lia dọc)', xfade: 'slidedown', them: 'mo-doc' },
  zoom: { ten: 'Zoom xuyên', xfade: 'zoomin', them: 'mo' },
  blur: { ten: 'Nhoè', xfade: 'hblur' },
  spin: { ten: 'Xoay', xfade: 'fade', them: 'xoay' },
  glitch: { ten: 'Glitch', xfade: 'pixelize', them: 'nhieu' },
  flash: { ten: 'Chớp trắng', xfade: 'fadewhite' },
  den: { ten: 'Qua đen', xfade: 'fadeblack' },
  mo: { ten: 'Mờ chéo', xfade: 'fade' },
};

/** Tên chuyển cảnh GL Transitions trong kho (`gl:<Tên>` ⇒ `chuyen-canh/gl-transitions/glsl/<Tên>.glsl`). */
export const laTenGL = (ten: string): boolean => /^[A-Za-z0-9_-]{1,48}$/.test(ten);
export const duongDanGL = (ten: string): string => `chuyen-canh/gl-transitions/glsl/${ten}.glsl`;

/**
 * Tên xfade + hiệu ứng thêm của một kiểu chuyển cảnh; null = không hợp lệ. Kiểu GL: xfade `fade` chỉ để giữ đúng
 * thời gian — bản xuất phủ khung GL (renderer vẽ bằng WebGL) lên đúng khoảng đó.
 */
export function giaiChuyen(kieu: string): { xfade: string; them?: 'mo-ngang' | 'mo-doc' | 'xoay' | 'nhieu' | 'mo'; gl?: string } | null {
  if (CHUYEN_SAN[kieu]) return CHUYEN_SAN[kieu];
  const g = /^gl:(.+)$/.exec(kieu);
  if (g) return laTenGL(g[1]) ? { xfade: 'fade', gl: g[1] } : null;
  const m = /^xfade:([a-z]{2,20})$/.exec(kieu);
  return m ? { xfade: m[1] } : null;
}

export interface MauToanBai {
  /** Đường dẫn TƯƠNG ĐỐI trong kho của tệp .cube (null = không LUT). */
  lut: string | null;
  lutTen: string;
  /** 0..1 */
  lutManh: number;
  /** −1..1 */
  sang: number;
  tuongPhan: number;
  baoHoa: number;
  /** −1 (lạnh) .. 1 (ấm) */
  nhietDo: number;
  /** 0..1 */
  hat: number;
  toiVien: number;
  /** Lớp phủ video/ảnh từ kho (hạt phim, rò sáng, VHS…) trộn bằng chế độ hoà trộn. */
  lopPhu: { tep: string; ten: string; cheDo: CheDoHoaTron; doMo: number } | null;
  /** Bánh xe màu (colorbalance): đẩy màu vùng tối / trung / sáng, mỗi kênh [r, g, b] −1..1. */
  banhXe?: { toi: [number, number, number]; trung: [number, number, number]; sang: [number, number, number] };
  /** Đường cong (curves): điểm [vào, ra] 0..1 của kênh tổng, sắp theo vào; thiếu = thẳng. */
  duongCong?: Array<[number, number]>;
  /** HSL theo dải màu: mỗi dải {sac −180..180 độ, bao −1..1, sang −1..1}. */
  hsl?: Partial<Record<DaiMau, { sac: number; bao: number; sang: number }>>;
  /** Làm mịn da (bilateral giữ cạnh) 0..1. */
  lamMin?: number;
}

export type DaiMau = 'do' | 'vang' | 'xanh-la' | 'lam' | 'xanh-duong' | 'tim';
/** Dải màu ⇒ cờ `colors` của bộ lọc huesaturation. */
export const DAI_MAU: Record<DaiMau, { ten: string; ff: string }> = {
  do: { ten: 'Đỏ / da', ff: 'r' }, vang: { ten: 'Vàng', ff: 'y' }, 'xanh-la': { ten: 'Xanh lá', ff: 'g' },
  lam: { ten: 'Xanh lam (trời)', ff: 'c' }, 'xanh-duong': { ten: 'Xanh dương', ff: 'b' }, tim: { ten: 'Tím / hồng', ff: 'm' },
};
/** Đường cong dựng sẵn. */
export const DUONG_CONG_SAN: Record<string, { ten: string; diem: Array<[number, number]> }> = {
  'tuong-phan-s': { ten: 'Chữ S (tương phản)', diem: [[0, 0], [0.25, 0.18], [0.75, 0.84], [1, 1]] },
  'phim-mo': { ten: 'Phim mờ (nâng đen)', diem: [[0, 0.08], [0.5, 0.5], [1, 0.94]] },
  'sang-trung': { ten: 'Sáng vùng giữa', diem: [[0, 0], [0.5, 0.6], [1, 1]] },
  'toi-trung': { ten: 'Tối vùng giữa', diem: [[0, 0], [0.5, 0.42], [1, 1]] },
};

export type CheDoHoaTron = 'normal' | 'screen' | 'overlay' | 'softlight' | 'multiply' | 'addition' | 'lighten' | 'darken';

export const MAU_MAC_DINH: MauToanBai = { lut: null, lutTen: '', lutManh: 1, sang: 0, tuongPhan: 0, baoHoa: 0, nhietDo: 0, hat: 0, toiVien: 0, lopPhu: null };

export interface HieuUngNhip {
  /** Áp trên mốc nào. */
  theo: 'beat' | 'downbeat';
  /** Cường độ 0..1 (0 = tắt) của từng hiệu ứng. */
  punch: number;
  rung: number;
  chop: number;
  rgb: number;
  /** K2 — motion blur (trộn khung) 0..1; 0 / thiếu = tắt. */
  nhoe?: number;
  /** K2 — true = nhoè CẢ bài (chậm hơn); mặc định chỉ đoạn có chuyển động nhanh (tốc độ ≥ 1,5×, punch/rung, chuyển cảnh). */
  nhoeTatCa?: boolean;
}

export const NHIP_MAC_DINH: HieuUngNhip = { theo: 'downbeat', punch: 0, rung: 0, chop: 0, rgb: 0 };

export const laMauMacDinh = (m: MauToanBai) => !m.lut && !m.sang && !m.tuongPhan && !m.baoHoa && !m.nhietDo && !m.hat && !m.toiVien && !m.lopPhu
  && !m.lamMin && !m.duongCong?.length && !Object.values(m.hsl ?? {}).some((v) => v && (v.sac || v.bao || v.sang)) && !(m.banhXe && [...m.banhXe.toi, ...m.banhXe.trung, ...m.banhXe.sang].some((x) => x));
export const coHieuUngNhip = (n: HieuUngNhip) => n.punch > 0 || n.rung > 0 || n.chop > 0 || n.rgb > 0;

const s3 = (n: number) => String(Math.round(n * 1000) / 1000);

/** Biểu thức xung theo thời gian: 1 ngay tại mốc, giảm tuyến tính về 0 sau `dai` giây. Tối đa 400 mốc. */
export function bieuThucXung(moc: number[], dai: number, bien = 't'): string {
  const ds = moc.slice(0, 400);
  if (!ds.length) return '0';
  return ds.map((m) => `between(${bien},${s3(m)},${s3(m + dai)})*(1-(${bien}-${s3(m)})/${s3(dai)})`).join('+');
}

/**
 * Ken Burns trên một clip đã đưa về khung W×H dài `dai` giây: phóng to x2 rồi zoompan (đỡ rung hình).
 * `lech` (KBMC 21/12): khung đầu của luồng này là khung thứ `lech` của clip (góc multicam phủ lên giữa clip) ⇒ cùng tiến độ
 * `(on + lech)/N` với clip góc 1 ở cùng ô lưới. `lech = 0` ⇒ chuỗi y như cũ.
 */
export function locChuyenDong(kieu: string, W: number, H: number, dai: number, fps: number, lech = 0): string {
  const N = Math.max(1, Math.round(dai * fps));
  const p = lech ? `((on+${lech})/${N})` : `(on/${N})`;
  const z = kieu === 'zoom-vao' ? `1+0.18*${p}` : kieu === 'zoom-ra' ? `1.18-0.18*${p}` : '1.15';
  const giuaX = 'iw/2-(iw/zoom/2)';
  const giuaY = 'ih/2-(ih/zoom/2)';
  const x = kieu === 'lia-trai' ? `(iw-iw/zoom)*(1-${p})` : kieu === 'lia-phai' ? `(iw-iw/zoom)*${p}` : giuaX;
  const y = kieu === 'lia-len' ? `(ih-ih/zoom)*(1-${p})` : kieu === 'lia-xuong' ? `(ih-ih/zoom)*${p}` : giuaY;
  return `scale=${W * 2}:${H * 2}:flags=bicubic,zoompan=z='${z}':x='${x}':y='${y}':d=1:s=${W}x${H}:fps=${fps},setsar=1`;
}

/**
 * Ken Burns tại tiến độ p (0..1) — CÙNG công thức với `locChuyenDong`: hệ số phóng z và góc trên-trái (fx, fy) của vùng nhìn,
 * tính bằng phần của khung (vùng nhìn rộng 1/z). Khung xem dùng để dựng transform CSS (xem trước trước đây bỏ qua Ken Burns).
 */
export function kenBurnsTai(kieu: string, p: number): { z: number; fx: number; fy: number } {
  const q = Math.min(1, Math.max(0, p));
  const z = kieu === 'zoom-vao' ? 1 + 0.18 * q : kieu === 'zoom-ra' ? 1.18 - 0.18 * q : 1.15;
  const du = 1 - 1 / z;
  const fx = kieu === 'lia-trai' ? du * (1 - q) : kieu === 'lia-phai' ? du * q : du / 2;
  const fy = kieu === 'lia-len' ? du * (1 - q) : kieu === 'lia-xuong' ? du * q : du / 2;
  return { z, fx, fy };
}

/** Hiệu ứng thêm quanh chỗ nối (cửa sổ [T − d/2, T + d/2]) áp lên luồng đã ghép. */
export function locThemChuyen(them: 'mo-ngang' | 'mo-doc' | 'xoay' | 'nhieu' | 'mo', T: number, d: number, tyLe = 1): string[] {
  const px = (n: number) => Math.max(1, Math.round(n * tyLe));
  const a = s3(T - d / 2);
  const b = s3(T + d / 2);
  const bat = `enable='between(t,${a},${b})'`;
  if (them === 'mo-ngang') return [`avgblur=sizeX=${px(48)}:sizeY=1:${bat}`];
  if (them === 'mo-doc') return [`avgblur=sizeX=1:sizeY=${px(48)}:${bat}`];
  if (them === 'mo') return [`avgblur=sizeX=${px(10)}:sizeY=${px(10)}:${bat}`];
  if (them === 'xoay') {
    // Một vòng quanh chỗ nối (ease in-out), phóng to nhẹ để khỏi lộ góc đen.
    const u = `((t-${a})/${s3(d)})`;
    return [`rotate=a='if(between(t,${a},${b}),2*PI*(${u}*${u}*(3-2*${u})),0)':c=black:${bat}`];
  }
  return [`rgbashift=rh=14:bh=-14:gv=6:${bat}`, `noise=alls=40:allf=t:${bat}`];
}

/** K2 — hiệu ứng đặt tại MỘT mốc bất kỳ (mốc đánh dấu có `hu`): punch zoom, rung, chớp sáng, tách màu RGB, glitch. */
export type KieuCu = 'punch' | 'rung' | 'chop' | 'rgb' | 'glitch';
export const KIEU_CU: KieuCu[] = ['punch', 'rung', 'chop', 'rgb', 'glitch'];
export const TEN_KIEU_CU: Record<KieuCu, string> = { punch: 'Punch zoom', rung: 'Rung', chop: 'Chớp sáng', rgb: 'Tách màu RGB', glitch: 'Glitch' };
export interface MocHu { t: number; kieu: KieuCu; manh: number }
/** Xung của từng hiệu ứng: [giây dựng, cường độ 0..1]. Mốc nhịp và mốc đặt tay gộp chung MỘT bảng cho bản xuất, khung thật và xem trước. */
export type XungHu = Record<KieuCu, Array<[number, number]>>;
/** Độ dài xung (giây) của từng hiệu ứng — dùng chung mọi phía. */
export const DAI_XUNG: Record<KieuCu, number> = { punch: 0.28, rung: 0.35, chop: 0.18, rgb: 0.12, glitch: 0.2 };

/** Gộp hiệu ứng theo nhịp (mọi mốc cùng cường độ) với các cú đặt tại mốc riêng. Tối đa 400 xung mỗi loại. */
export function gopXung(n: HieuUngNhip | null, moc: number[], cu: MocHu[] = []): XungHu {
  const ra: XungHu = { punch: [], rung: [], chop: [], rgb: [], glitch: [] };
  if (n) for (const k of ['punch', 'rung', 'chop', 'rgb'] as const) if (n[k] > 0) for (const m of moc) ra[k].push([m, n[k]]);
  for (const c of cu) if (c.manh > 0) ra[c.kieu].push([c.t, Math.min(1, c.manh)]);
  for (const k of KIEU_CU) ra[k] = ra[k].sort((a, b) => a[0] - b[0]).slice(0, 400);
  return ra;
}
export const coXung = (x: XungHu): boolean => KIEU_CU.some((k) => x[k].length > 0);

/** Nhóm xung theo cường độ (làm tròn 0,001) — giữ thứ tự xuất hiện. */
function nhomXung(ds: Array<[number, number]>): Array<{ k: number; moc: number[] }> {
  const ra: Array<{ k: number; moc: number[] }> = [];
  for (const [t, k0] of ds) {
    const k = Math.round(k0 * 1000) / 1000;
    const g = ra.find((x) => x.k === k);
    if (g) g.moc.push(t); else ra.push({ k, moc: [t] });
  }
  return ra;
}

/** Giá trị xung tại giây T (số): tổng k·(1 − (T − m)/dai) trên các mốc đang chạy — đúng công thức của `bieuThucXung`. */
export function xungTai(ds: Array<[number, number]>, T: number, dai: number): number {
  let p = 0;
  for (const [m, k] of ds) if (T >= m && T <= m + dai) p += k * (1 - (T - m) / dai);
  return p;
}
const dangBat = (ds: Array<[number, number]>, T: number, dai: number): number => ds.reduce((s, [m, k]) => (T >= m && T <= m + dai ? Math.max(s, k) : s), 0);

/** Bảng xung ⇒ bộ lọc ffmpeg trên luồng W×H đã ghép (rỗng nếu không có gì). */
export function locXung(x: XungHu, W: number, H: number, fps: number): string[] {
  const ra: string[] = [];
  if (x.punch.length || x.rung.length) {
    const pg = nhomXung(x.punch);
    const z = pg.length ? `1${pg.map((g) => `+${s3(0.16 * g.k)}*(${bieuThucXung(g.moc, DAI_XUNG.punch, 'it')})`).join('')}` : '1.03';
    const rg = nhomXung(x.rung);
    const rung = rg.map((g) => `+${s3(28 * g.k)}*sin(it*83)*(${bieuThucXung(g.moc, DAI_XUNG.rung, 'it')})`).join('');
    const rungY = rg.map((g) => `+${s3(22 * g.k)}*cos(it*71)*(${bieuThucXung(g.moc, DAI_XUNG.rung, 'it')})`).join('');
    ra.push(`scale=${W * 2}:${H * 2}:flags=bicubic`, `zoompan=z='${z}':x='iw/2-(iw/zoom/2)${rung}':y='ih/2-(ih/zoom/2)${rungY}':d=1:s=${W}x${H}:fps=${fps}`, 'setsar=1');
  }
  const cg = nhomXung(x.chop);
  if (cg.length) ra.push(`eq=brightness='${cg.map((g) => `${s3(0.45 * g.k)}*(${bieuThucXung(g.moc, DAI_XUNG.chop)})`).join('+')}':eval=frame`);
  const cua = (moc: number[], dai: number) => moc.slice(0, 400).map((m) => `between(t,${s3(m)},${s3(m + dai)})`).join('+');
  for (const g of nhomXung(x.rgb)) {
    const k = Math.max(2, Math.round(18 * g.k));
    ra.push(`rgbashift=rh=${k}:bh=-${k}:enable='${cua(g.moc, DAI_XUNG.rgb)}'`);
  }
  for (const g of nhomXung(x.glitch)) {
    const k = Math.max(4, Math.round(22 * g.k));
    const bat = `enable='${cua(g.moc, DAI_XUNG.glitch)}'`;
    ra.push(`rgbashift=rh=${k}:bh=-${k}:gv=${Math.round(k / 2)}:${bat}`, `noise=alls=${Math.round(20 + 30 * g.k)}:allf=t:${bat}`);
  }
  return ra;
}

/**
 * Cùng bảng xung nhưng cho MỘT khung tĩnh ở giây dựng T ("khung màu thật"): cắt + phóng thay zoompan, số thay biểu thức.
 * Glitch bỏ lớp nhiễu ngẫu nhiên (không so khung được), giữ phần tách màu.
 */
export function locXungTinh(x: XungHu, T: number, W: number, H: number, tyLe = 1): string[] {
  const ra: string[] = [];
  const pp = xungTai(x.punch, T, DAI_XUNG.punch);
  const pr = xungTai(x.rung, T, DAI_XUNG.rung);
  if (x.punch.length || x.rung.length) {
    const z = x.punch.length ? 1 + 0.16 * pp : 1.03;
    const w = Math.round((2 * W) / z);
    const h = Math.round((2 * H) / z);
    const cx = Math.round(Math.max(0, Math.min(2 * W - w, W - w / 2 + 28 * tyLe * Math.sin(T * 83) * pr)));
    const cy = Math.round(Math.max(0, Math.min(2 * H - h, H - h / 2 + 22 * tyLe * Math.cos(T * 71) * pr)));
    if (z !== 1 || pr) ra.push(`scale=${W * 2}:${H * 2}:flags=bicubic`, `crop=${w}:${h}:${cx}:${cy}`, `scale=${W}:${H}:flags=bicubic`, 'setsar=1');
  }
  const pc = xungTai(x.chop, T, DAI_XUNG.chop);
  if (pc > 0) ra.push(`eq=brightness=${s3(0.45 * pc)}`);
  const kr = dangBat(x.rgb, T, DAI_XUNG.rgb);
  if (kr > 0) { const k = Math.max(1, Math.round(Math.max(2, Math.round(18 * kr)) * tyLe)); ra.push(`rgbashift=rh=${k}:bh=-${k}`); }
  const kg = dangBat(x.glitch, T, DAI_XUNG.glitch);
  if (kg > 0) { const k = Math.max(1, Math.round(Math.max(4, Math.round(22 * kg)) * tyLe)); ra.push(`rgbashift=rh=${k}:bh=-${k}:gv=${Math.round(k / 2)}`); }
  return ra;
}

/** Hiệu ứng theo nhịp lên luồng W×H đã ghép: trả các bộ lọc nối bằng dấu phẩy (rỗng nếu tắt). */
export function locNhip(n: HieuUngNhip, moc: number[], W: number, H: number, fps: number): string[] {
  if (!coHieuUngNhip(n) || !moc.length) return [];
  return locXung(gopXung(n, moc), W, H, fps);
}

/**
 * K2 — motion blur kiểu trộn khung (frame blending): `tmix` trộn đều N khung liền nhau (khung ra = trung bình khung đó và
 * N − 1 khung TRƯỚC). Bộ lọc trong chuỗi thẳng — cả bài, hoặc trên các khung đã chọn sẵn (khung nháp, `main/khungNhap.ts`).
 */
export const soKhungNhoe = (manh: number): number => (manh > 0 ? Math.max(2, Math.min(6, 2 + Math.round(4 * manh))) : 0);
export function locNhoe(manh: number): string[] {
  const N = soKhungNhoe(manh);
  return N ? [`tmix=frames=${N}:weights='${Array(N).fill(1).join(' ')}'`] : [];
}

/**
 * Motion blur của bản xuất (đồ thị `vao` ⇒ `ra`). `khoang` = các khoảng giây dựng được nhoè (null = cả bài) — chỉ nhoè đoạn
 * chuyển động nhanh ⇒ đoạn nói chuyện vẫn nét. Có khoảng ⇒ tmix ở NHÁNH PHỤ rồi chồng lên đúng các khoảng (overlay enable),
 * KHÔNG dùng `enable` của chính tmix: ffmpeg giữ hàng khung của tmix cả lúc tắt ⇒ ngoài khoảng hình chậm 1–2 khung so với
 * tiếng và mất khung (KHUNGDU đo 16/12: bản xuất 119,4 s nhoè chuyển cảnh ⇒ khung k = khung k−2, thiếu 1 khung).
 */
export function locNhoeDoThi(manh: number, khoang: Array<[number, number]> | null, vao: string, ra: string): string[] {
  const tm = locNhoe(manh);
  if (!tm.length || (khoang && !khoang.length)) return [`${vao}null${ra}`];
  if (!khoang) return [`${vao}${tm[0]}${ra}`];
  const k = ra.slice(1, -1);
  const bat = khoang.slice(0, 150).map(([a, b]) => `between(t,${s3(a)},${s3(b)})`).join('+');
  return [`${vao}split=2[${k}_g][${k}_p]`, `[${k}_p]${tm[0]}[${k}_t]`, `[${k}_g][${k}_t]overlay=0:0:format=auto:enable='${bat}'${ra}`];
}

/** Màu toàn bài: các bộ lọc nối tiếp (lut3d qua nhánh hoà trộn khi độ mạnh < 1). `lutTuyetDoi` = đường dẫn tuyệt đối. */
export function locMau(m: MauToanBai, lutTuyetDoi: string | null, nhan: string, ra: string): string[] {
  const loc: string[] = [];
  let vao = nhan;
  let k = 0;
  const moi = () => `[mau${(k += 1)}]`;
  if (lutTuyetDoi) {
    const tep = lutTuyetDoi.replace(/\\/g, '/').replace(/:/g, '\\\\:').replace(/'/g, "\\\\'");
    // LUT là phép RGB: vào/ra RGB theo BT.709 tường minh (mau709.ts) — để ffmpeg tự đổi thì ra 601, lệch khung xem.
    // lut3d trên rgba (nhanh hơn gbrp phẳng ~1,6×); blend chỉ nhận RGB phẳng ⇒ nhánh trộn đổi rgba→gbrp (RGB⇄RGB, không ma trận).
    if (m.lutManh >= 0.999) { const o = moi(); loc.push(`${vao}${sangRgb('rgba')},lut3d=file='${tep}':interp=tetrahedral,${sangYuv()}${o}`); vao = o; }
    else {
      const a = moi(); const b = moi(); const c = moi(); const d = moi(); const o = moi();
      loc.push(`${vao}${sangRgb('rgba')},split=2${a}${b}`, `${b}lut3d=file='${tep}':interp=tetrahedral,format=gbrp${c}`, `${a}format=gbrp${d}`, `${d}${c}blend=all_mode=normal:all_opacity=${s3(m.lutManh)},${sangYuv()}${o}`);
      vao = o;
    }
  }
  const bo: string[] = [];
  if (m.nhietDo) bo.push(`colortemperature=temperature=${Math.round(6500 - m.nhietDo * 3000)}:mix=${s3(Math.min(1, Math.abs(m.nhietDo) * 0.9 + 0.1))}`);
  if (m.sang || m.tuongPhan || m.baoHoa) bo.push(`eq=brightness=${s3(m.sang * 0.25)}:contrast=${s3(1 + m.tuongPhan * 0.5)}:saturation=${s3(1 + m.baoHoa)}`);
  if (m.toiVien > 0) bo.push(`vignette=angle=${s3(0.2 + m.toiVien * 0.6)}`);
  if ((m.lamMin ?? 0) > 0) bo.push(`bilateral=sigmaS=${s3(0.5 + (m.lamMin ?? 0) * 3.5)}:sigmaR=${s3(0.04 + (m.lamMin ?? 0) * 0.12)}`);
  const bx = m.banhXe;
  if (bx && [...bx.toi, ...bx.trung, ...bx.sang].some((x) => Math.abs(x) > 1e-3)) {
    const k3 = (v: [number, number, number], p: string) => `r${p}=${s3(v[0] * 0.5)}:g${p}=${s3(v[1] * 0.5)}:b${p}=${s3(v[2] * 0.5)}`;
    bo.push(`colorbalance=${k3(bx.toi, 's')}:${k3(bx.trung, 'm')}:${k3(bx.sang, 'h')}`);
  }
  if (m.duongCong && m.duongCong.length >= 2) bo.push(`curves=master='${m.duongCong.map(([a, b]) => `${s3(a)}/${s3(b)}`).join(' ')}'`);
  for (const [k, v] of Object.entries(m.hsl ?? {}) as Array<[DaiMau, { sac: number; bao: number; sang: number }]>) {
    if (!v || (!v.sac && !v.bao && !v.sang)) continue;
    bo.push(`huesaturation=hue=${s3(v.sac)}:saturation=${s3(v.bao)}:intensity=${s3(v.sang * 0.5)}:colors=${DAI_MAU[k].ff}:strength=1`);
  }
  if (m.hat > 0) bo.push(`noise=c0s=${Math.round(4 + m.hat * 26)}:c0f=t+u`);
  if (bo.length) { const o = moi(); loc.push(`${vao}${noiLocMau(bo)}${o}`); vao = o; }
  loc.push(`${vao}null${ra}`);
  return loc;
}

/** Chế độ hoà trộn ffmpeg `blend` tương ứng. */
export const BLEND_FFMPEG: Record<CheDoHoaTron, string> = {
  normal: 'normal', screen: 'screen', overlay: 'overlay', softlight: 'softlight', multiply: 'multiply', addition: 'addition', lighten: 'lighten', darken: 'darken',
};
