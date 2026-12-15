/**
 * Hiệu ứng hình của bản dựng — mô hình + bộ dựng chuỗi lọc ffmpeg (hàm thuần, có test `hieuUng.test.ts`):
 *  - chuyển cảnh giữa hai clip (xfade có "tay cầm" ⇒ KHÔNG làm đổi thời lượng bản dựng),
 *  - máy quay ảo trên clip (Ken Burns),
 *  - hiệu ứng theo nhịp (punch zoom, rung, chớp sáng, tách màu RGB) trên các mốc beat,
 *  - màu toàn bài: LUT (kho) + độ mạnh, sáng/tương phản/bão hoà/nhiệt độ, hạt phim, tối viền, lớp phủ kho có hoà trộn.
 */
import { noiLocMau, sangRgb, sangYuv } from './mau709';

/** Kiểu chuyển cảnh dựng sẵn (ngoài `xfade:<tên>` lấy thẳng từ kho). */
export const CHUYEN_SAN: Record<string, { ten: string; xfade: string; them?: 'mo-ngang' | 'xoay' | 'nhieu' | 'mo' }> = {
  'whip-trai': { ten: 'Whip ← (lia nhanh)', xfade: 'slideleft', them: 'mo-ngang' },
  'whip-phai': { ten: 'Whip → (lia nhanh)', xfade: 'slideright', them: 'mo-ngang' },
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
export function giaiChuyen(kieu: string): { xfade: string; them?: 'mo-ngang' | 'xoay' | 'nhieu' | 'mo'; gl?: string } | null {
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

/** Ken Burns trên một clip đã đưa về khung W×H dài `dai` giây: phóng to x2 rồi zoompan (đỡ rung hình). */
export function locChuyenDong(kieu: string, W: number, H: number, dai: number, fps: number): string {
  const N = Math.max(1, Math.round(dai * fps));
  const p = `(on/${N})`;
  const z = kieu === 'zoom-vao' ? `1+0.18*${p}` : kieu === 'zoom-ra' ? `1.18-0.18*${p}` : '1.15';
  const giuaX = 'iw/2-(iw/zoom/2)';
  const giuaY = 'ih/2-(ih/zoom/2)';
  const x = kieu === 'lia-trai' ? `(iw-iw/zoom)*(1-${p})` : kieu === 'lia-phai' ? `(iw-iw/zoom)*${p}` : giuaX;
  const y = kieu === 'lia-len' ? `(ih-ih/zoom)*(1-${p})` : kieu === 'lia-xuong' ? `(ih-ih/zoom)*${p}` : giuaY;
  return `scale=${W * 2}:${H * 2}:flags=bicubic,zoompan=z='${z}':x='${x}':y='${y}':d=1:s=${W}x${H}:fps=${fps},setsar=1`;
}

/** Hiệu ứng thêm quanh chỗ nối (cửa sổ [T − d/2, T + d/2]) áp lên luồng đã ghép. */
export function locThemChuyen(them: 'mo-ngang' | 'xoay' | 'nhieu' | 'mo', T: number, d: number): string[] {
  const a = s3(T - d / 2);
  const b = s3(T + d / 2);
  const bat = `enable='between(t,${a},${b})'`;
  if (them === 'mo-ngang') return [`avgblur=sizeX=48:sizeY=1:${bat}`];
  if (them === 'mo') return [`avgblur=sizeX=10:sizeY=10:${bat}`];
  if (them === 'xoay') {
    // Một vòng quanh chỗ nối (ease in-out), phóng to nhẹ để khỏi lộ góc đen.
    const u = `((t-${a})/${s3(d)})`;
    return [`rotate=a='if(between(t,${a},${b}),2*PI*(${u}*${u}*(3-2*${u})),0)':c=black:${bat}`];
  }
  return [`rgbashift=rh=14:bh=-14:gv=6:${bat}`, `noise=alls=40:allf=t:${bat}`];
}

/** Hiệu ứng theo nhịp lên luồng W×H đã ghép: trả các bộ lọc nối bằng dấu phẩy (rỗng nếu tắt). */
export function locNhip(n: HieuUngNhip, moc: number[], W: number, H: number, fps: number): string[] {
  if (!coHieuUngNhip(n) || !moc.length) return [];
  const ra: string[] = [];
  if (n.punch > 0 || n.rung > 0) {
    const xung = bieuThucXung(moc, 0.28, 'it');
    const z = n.punch > 0 ? `1+${s3(0.16 * n.punch)}*(${xung})` : '1.03';
    const rung = n.rung > 0 ? `+${s3(28 * n.rung)}*sin(it*83)*(${bieuThucXung(moc, 0.35, 'it')})` : '';
    const rungY = n.rung > 0 ? `+${s3(22 * n.rung)}*cos(it*71)*(${bieuThucXung(moc, 0.35, 'it')})` : '';
    ra.push(`scale=${W * 2}:${H * 2}:flags=bicubic`, `zoompan=z='${z}':x='iw/2-(iw/zoom/2)${rung}':y='ih/2-(ih/zoom/2)${rungY}':d=1:s=${W}x${H}:fps=${fps}`, 'setsar=1');
  }
  if (n.chop > 0) ra.push(`eq=brightness='${s3(0.45 * n.chop)}*(${bieuThucXung(moc, 0.18)})':eval=frame`);
  if (n.rgb > 0) {
    const bat = moc.slice(0, 400).map((m) => `between(t,${s3(m)},${s3(m + 0.12)})`).join('+');
    const k = Math.max(2, Math.round(18 * n.rgb));
    ra.push(`rgbashift=rh=${k}:bh=-${k}:enable='${bat}'`);
  }
  return ra;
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
