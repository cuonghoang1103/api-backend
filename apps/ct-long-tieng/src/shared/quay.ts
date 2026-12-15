/**
 * QUAY (đợt I1): quay màn hình + camera + mic NGAY TRONG APP — phần thuần (kiểu, chuẩn hoá, bố trí PiP, lệnh ffmpeg).
 *
 * Mỗi nguồn ghi ra TỆP RIÊNG (`man-hinh.webm`, `camera.webm`, `mic.webm`) trong `<thư viện>/.dang-quay/<phiên>/`,
 * renderer gửi từng mẩu ~1 s cho main ghi nối (không giữ cả tệp trong RAM; app chết giữa chừng thì phần đã ghi vẫn
 * đọc được). `quay.json` cạnh đó giữ mốc chung: độ lệch khởi động từng rãnh (ms so với mốc bắt đầu), vùng cắt, nguồn.
 * Xong ⇒ main ghép thành MỤC THƯ VIỆN: `<Tên>.mp4` = hình màn hình (đã cắt vùng nếu có) + tiếng mic; camera thành một
 * mục ẩn (`phuCua`) làm nguồn video phủ TRÒN; tệp gốc chuyển vào `<mục>/quay/` (giữ nguyên để cắt lại vùng sau này).
 */
import { duAnMoi, type DuAn, type VideoPhu } from './duAn';

export type RanhQuay = 'manHinh' | 'camera' | 'mic';
export const RANH_QUAY: RanhQuay[] = ['manHinh', 'camera', 'mic'];
export const TEP_RANH: Record<RanhQuay, string> = { manHinh: 'man-hinh.webm', camera: 'camera.webm', mic: 'mic.webm' };
export const TEP_QUAY = 'quay.json';
export const TEP_CON_TRO = 'con-tro.json';
/** Thư mục (ẩn với thư viện vì bắt đầu bằng dấu chấm) chứa các phiên quay chưa ghép xong. */
export const THU_MUC_DANG_QUAY = '.dang-quay';
/** Thư mục con của mục thư viện giữ tệp quay gốc. */
export const THU_MUC_QUAY_GOC = 'quay';

/** Đĩa còn dưới mức này ⇒ cảnh báo; dưới mức dừng ⇒ app tự dừng quay để không mất bản ghi. */
export const DIA_CANH_BAO = 5 * 1024 ** 3;
export const DIA_DUNG = 1024 ** 3;

/** Vùng cắt chuẩn hoá 0..1 của khung màn hình: [x, y, rộng, cao]. */
export type VungQuay = [number, number, number, number];

export interface NguonManHinh {
  /** Mã nguồn của desktopCapturer (`screen:…` / `window:…`). */
  id: string;
  ten: string;
  loai: 'man-hinh' | 'cua-so';
  /** Ảnh nhỏ (data URL). */
  anh: string;
  /** Màn hình: khung trên bàn làm việc (điểm, không phải px) — để đổi toạ độ con trỏ. Cửa sổ: không biết. */
  khung: { x: number; y: number; rong: number; cao: number } | null;
}

export interface RanhDaGhi {
  /** MIME MediaRecorder dùng (vd `video/webm;codecs=h264`). */
  mime: string;
  /** ms từ mốc bắt đầu chung tới lúc rãnh này thật sự chạy (MediaRecorder `onstart`). */
  lech: number;
  /** Kích thước hình lúc bắt đầu (px). */
  rong?: number;
  cao?: number;
}

/** Nội dung `quay.json`. */
export interface BanGhiQuay {
  phienBan: 1;
  phien: string;
  tieuDe: string;
  /** ISO lúc mở phiên. */
  taoLuc: string;
  /** Epoch ms của mốc bắt đầu chung (null = chưa bấm quay). */
  mocBatDau: number | null;
  ranh: Partial<Record<RanhQuay, RanhDaGhi>>;
  vung: VungQuay | null;
  nguon: { id: string; ten: string; loai: 'man-hinh' | 'cua-so'; khung: NguonManHinh['khung'] } | null;
  /** Các khoảng tạm dừng (ms từ mốc bắt đầu, theo đồng hồ thật). */
  tamDung: Array<[number, number]>;
  /** Thời lượng đã quay (ms, đã trừ tạm dừng) — renderer báo lúc dừng; null = app chết giữa chừng. */
  dai: number | null;
  /** Mục thư viện đã ghép ra (đặt sau khi xong). */
  mucId?: string;
  /** Kịch bản máy nhắc chữ đã đọc trong bản quay + câu nào bắt đầu ở giây thứ mấy của VIDEO (đã trừ tạm dừng). */
  nhacChu?: NhacChuBanQuay;
}

export interface NhacChuBanQuay {
  tieuDe: string;
  kichBan: string;
  moc: Array<{ cau: number; chu: string; giay: number }>;
}

/** Chuẩn hoá phần máy nhắc chữ của bản quay (trần 200 000 ký tự kịch bản, 5 000 mốc). */
export function chuanHoaNhacChuQuay(v: unknown): NhacChuBanQuay | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.kichBan !== 'string' || !o.kichBan.trim()) return null;
  const moc: NhacChuBanQuay['moc'] = [];
  for (const m of Array.isArray(o.moc) ? o.moc.slice(0, 5000) : []) {
    if (typeof m !== 'object' || m === null) continue;
    const x = m as Record<string, unknown>;
    if (typeof x.cau !== 'number' || !Number.isInteger(x.cau) || x.cau < 0 || typeof x.giay !== 'number' || !Number.isFinite(x.giay) || x.giay < 0) continue;
    moc.push({ cau: x.cau, chu: typeof x.chu === 'string' ? x.chu.slice(0, 2000) : '', giay: Math.round(x.giay * 100) / 100 });
  }
  return { tieuDe: typeof o.tieuDe === 'string' ? o.tieuDe.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 200) : '', kichBan: o.kichBan.slice(0, 200_000), moc };
}

/**
 * Rãnh CON TRỎ (`con-tro.json`) — để đợt sau tự phóng to theo con trỏ / làm mượt con trỏ.
 * `mau`: [t giây của VIDEO (đã trừ tạm dừng), x, y] với x, y chuẩn hoá 0..1 trong khung NGUỒN đang quay (màn hình);
 * ngoài khung thì vượt 0..1. Quay một cửa sổ: Electron không biết khung cửa sổ ⇒ `he` = 'man-hinh-chua-cua-so'
 * (toạ độ theo màn hình chứa con trỏ). Click: không bắt được nếu không có module native / quyền Accessibility ⇒ bỏ.
 */
export interface RanhConTro {
  phienBan: 1;
  tanSo: number;
  he: 'nguon' | 'man-hinh-chua-cua-so';
  nguon: BanGhiQuay['nguon'];
  /** Khung (điểm) dùng để chuẩn hoá. */
  khung: { x: number; y: number; rong: number; cao: number };
  /** Vùng cắt đã áp vào video chính (toạ độ `mau` vẫn theo khung nguồn đầy đủ). */
  vung: VungQuay | null;
  mau: Array<[number, number, number]>;
  click: [];
}

const so = (v: unknown, md: number, a: number, b: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : md);

/** Vùng hợp lệ (≥ 5 % mỗi chiều, nằm trong khung); phủ gần hết khung ⇒ null (không cắt). */
export function chuanHoaVung(v: unknown): VungQuay | null {
  if (!Array.isArray(v) || v.length !== 4 || !v.every((x) => typeof x === 'number' && Number.isFinite(x))) return null;
  const x = so(v[0], 0, 0, 0.95);
  const y = so(v[1], 0, 0, 0.95);
  // Kéo quá nhỏ (bấm nhầm) ⇒ coi như không chọn vùng.
  if ((v[2] as number) < 0.05 || (v[3] as number) < 0.05) return null;
  const w = Math.min(so(v[2], 1, 0.05, 1), 1 - x);
  const h = Math.min(so(v[3], 1, 0.05, 1), 1 - y);
  if (w < 0.05 || h < 0.05) return null;
  if (x < 0.005 && y < 0.005 && w > 0.99 && h > 0.99) return null;
  const tron = (n: number) => Math.round(n * 10000) / 10000;
  return [tron(x), tron(y), tron(w), tron(h)];
}

export function chuanHoaBanGhi(v: unknown): BanGhiQuay | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.phien !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(o.phien)) return null;
  const ranh: BanGhiQuay['ranh'] = {};
  const r = (typeof o.ranh === 'object' && o.ranh ? o.ranh : {}) as Record<string, unknown>;
  for (const k of RANH_QUAY) {
    const x = r[k];
    if (typeof x !== 'object' || x === null) continue;
    const y = x as Record<string, unknown>;
    ranh[k] = {
      mime: typeof y.mime === 'string' ? y.mime.slice(0, 80) : '',
      lech: so(y.lech, 0, -60_000, 60_000),
      ...(typeof y.rong === 'number' && typeof y.cao === 'number' ? { rong: so(y.rong, 0, 0, 20000), cao: so(y.cao, 0, 0, 20000) } : {}),
    };
  }
  const n = (typeof o.nguon === 'object' && o.nguon ? o.nguon : null) as Record<string, unknown> | null;
  const kh = (n && typeof n.khung === 'object' && n.khung ? n.khung : null) as Record<string, unknown> | null;
  return {
    phienBan: 1,
    phien: o.phien,
    tieuDe: typeof o.tieuDe === 'string' ? o.tieuDe.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120) : '',
    taoLuc: typeof o.taoLuc === 'string' && !Number.isNaN(Date.parse(o.taoLuc)) ? o.taoLuc : new Date(0).toISOString(),
    mocBatDau: typeof o.mocBatDau === 'number' && Number.isFinite(o.mocBatDau) ? o.mocBatDau : null,
    ranh,
    vung: chuanHoaVung(o.vung),
    nguon: n && typeof n.id === 'string' ? {
      id: n.id.slice(0, 200), ten: typeof n.ten === 'string' ? n.ten.slice(0, 200) : '', loai: n.loai === 'cua-so' ? 'cua-so' : 'man-hinh',
      khung: kh ? { x: so(kh.x, 0, -1e6, 1e6), y: so(kh.y, 0, -1e6, 1e6), rong: so(kh.rong, 0, 0, 1e6), cao: so(kh.cao, 0, 0, 1e6) } : null,
    } : null,
    tamDung: Array.isArray(o.tamDung) ? o.tamDung.slice(0, 2000).flatMap((d) => (Array.isArray(d) && typeof d[0] === 'number' && typeof d[1] === 'number' && d[1] >= d[0] ? [[d[0], d[1]] as [number, number]] : [])) : [],
    dai: typeof o.dai === 'number' && Number.isFinite(o.dai) && o.dai >= 0 ? o.dai : null,
    ...(typeof o.mucId === 'string' && o.mucId ? { mucId: o.mucId.slice(0, 255) } : {}),
    ...(chuanHoaNhacChuQuay(o.nhacChu) ? { nhacChu: chuanHoaNhacChuQuay(o.nhacChu)! } : {}),
  };
}

/** Giây video (đã trừ các khoảng tạm dừng) ứng với `ms` đồng hồ thật kể từ mốc bắt đầu; null = đang tạm dừng. */
export function giayVideo(ms: number, tamDung: Array<[number, number]>, dangDungTu: number | null): number | null {
  if (dangDungTu !== null && ms >= dangDungTu) return null;
  let tru = 0;
  for (const [a, b] of tamDung) {
    if (ms >= a && ms < b) return null;
    if (ms >= b) tru += b - a;
  }
  return Math.max(0, ms - tru) / 1000;
}

/** Vùng cắt (px chẵn) trong khung W×H. */
export function vungPx(vung: VungQuay, W: number, H: number): { x: number; y: number; rong: number; cao: number } {
  const chan = (n: number) => Math.max(2, Math.floor(n / 2) * 2);
  const rong = Math.min(chan(vung[2] * W), chan(W));
  const cao = Math.min(chan(vung[3] * H), chan(H));
  const x = Math.min(Math.max(0, Math.round(vung[0] * W)), W - rong);
  const y = Math.min(Math.max(0, Math.round(vung[1] * H)), H - cao);
  return { x, y, rong, cao };
}

export const laH264 = (mime: string): boolean => /h264|avc1/i.test(mime);

export interface ThamSoGhepChinh {
  /** Tệp hình chính (màn hình, hoặc camera khi không quay màn hình). */
  hinh: string;
  mimeHinh: string;
  /** Kích thước hình (để đổi vùng sang px) — thiếu thì không cắt. */
  rong: number | null;
  cao: number | null;
  mic: string | null;
  /** Giây tiếng mic phải lùi lại so với hình (lechMic − lechHinh)/1000; âm = mic chạy trước. */
  lechMic: number;
  /** Độ dài hình (giây) — để cắt rãnh tiếng im khi không có mic. */
  daiIm?: number | null;
  vung: VungQuay | null;
  /** Bộ mã hoá khi phải mã hoá lại (cắt vùng, hoặc hình không phải H.264). */
  maHoa: 'h264_videotoolbox' | 'libx264';
  ra: string;
}

/**
 * Lệnh ffmpeg ghép video CHÍNH của mục: hình chép nguyên (H.264, không cắt) hoặc mã hoá lại; tiếng mic ⇒ AAC, lệch
 * khởi động được bù (mic trễ ⇒ `-itsoffset`, mic sớm ⇒ `-ss`). Không có mic ⇒ rãnh tiếng im (trình dựng luôn có tiếng
 * chính). `saoChep` cho biết hình có được chép nguyên không.
 */
export function lenhGhepChinh(t: ThamSoGhepChinh): { args: string[]; saoChep: boolean } {
  const cat = t.vung && t.rong && t.cao ? vungPx(t.vung, t.rong, t.cao) : null;
  const saoChep = !cat && laH264(t.mimeHinh);
  const a: string[] = ['-hide_banner', '-nostdin', '-y', '-fflags', '+genpts', '-i', t.hinh];
  if (t.mic) {
    if (t.lechMic > 0.001) a.push('-itsoffset', t.lechMic.toFixed(3));
    else if (t.lechMic < -0.001) a.push('-ss', (-t.lechMic).toFixed(3));
    a.push('-i', t.mic);
  } else a.push('-f', 'lavfi', ...(t.daiIm && t.daiIm > 0 ? ['-t', t.daiIm.toFixed(3)] : []), '-i', 'anullsrc=channel_layout=mono:sample_rate=48000');
  a.push('-map', '0:v:0', '-map', '1:a:0');
  if (saoChep) a.push('-c:v', 'copy');
  else {
    // Khung chẵn (yuv420p), 30 khung/giây đều (MediaRecorder cho khung KHÔNG đều — màn hình đứng yên là không có khung).
    const loc = [...(cat ? [`crop=${cat.rong}:${cat.cao}:${cat.x}:${cat.y}`] : []), 'fps=30', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', 'format=yuv420p'];
    a.push('-vf', loc.join(','));
    if (t.maHoa === 'h264_videotoolbox') a.push('-c:v', 'h264_videotoolbox', '-b:v', '12M', '-maxrate', '18M', '-allow_sw', '1');
    else a.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18');
    a.push('-pix_fmt', 'yuv420p');
  }
  a.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000');
  // Không có mic: tiếng im dài đúng `daiIm` (đo trước). KHÔNG dựa vào `-shortest`: với hình chép nguyên nó cho tiếng chạy
  // quá xa (đo: bản quay 30 s ra tệp 7 phút 58 s). Chưa biết độ dài thì mới dùng `-shortest` làm lưới cuối.
  if (!t.mic && !(t.daiIm && t.daiIm > 0)) a.push('-shortest');
  a.push('-movflags', '+faststart', t.ra);
  return { args: a, saoChep };
}

/** Lệnh ffmpeg đổi rãnh camera thành mp4 không tiếng (chép nguyên nếu là H.264). */
export function lenhGhepCamera(vao: string, mime: string, maHoa: ThamSoGhepChinh['maHoa'], ra: string): string[] {
  const a = ['-hide_banner', '-nostdin', '-y', '-fflags', '+genpts', '-i', vao, '-map', '0:v:0', '-an'];
  if (laH264(mime)) a.push('-c:v', 'copy');
  else if (maHoa === 'h264_videotoolbox') a.push('-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p', '-c:v', 'h264_videotoolbox', '-b:v', '6M', '-allow_sw', '1');
  else a.push('-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20');
  a.push('-movflags', '+faststart', ra);
  return a;
}

/** Bố trí camera PiP mặc định: hình TRÒN, góc dưới phải, viền trắng; đường kính = 20 % bề rộng khung. */
export const PIP_RONG = 0.2;
export const PIP_LE = 0.03;
export const PIP_VIEN = { mau: '#ffffff', day: 6 };

export function viTriPip(rongKhung: number, caoKhung: number): { x: number; y: number } {
  const tl = rongKhung > 0 && caoKhung > 0 ? rongKhung / caoKhung : 16 / 9;
  const tron = (n: number) => Math.round(n * 1000) / 1000;
  return { x: tron(1 - PIP_LE - PIP_RONG / 2), y: tron(Math.max(0.2, 1 - (PIP_LE + PIP_RONG / 2) * tl)) };
}

/**
 * Dự án dựng của một bản quay: màn hình là chuỗi chính (tiếng mic đã nằm trong tệp chính), camera là video phủ tròn
 * tắt tiếng. `lechCamera` = (lechCamera − lechHinh)/1000 giây: dương ⇒ camera vào muộn hơn, âm ⇒ bỏ đầu camera.
 */
export function duAnBanQuay(o: { dai: number; rong: number; cao: number; camera: { mucId: string; dai: number; lech: number } | null }): DuAn {
  const d = duAnMoi(o.dai);
  if (!o.camera || o.camera.dai < 0.2) return d;
  const a = Math.max(0, -o.camera.lech);
  // Camera vào trễ dưới 2 khung (≤ 66 ms) ⇒ coi như cùng lúc: dự án mở ra ở 0:00 là thấy khung tròn ngay.
  const batDau = o.camera.lech > 0.066 ? o.camera.lech : 0;
  const b = Math.min(o.camera.dai, a + Math.max(0.1, o.dai - batDau));
  if (b - a < 0.1) return d;
  const tron = (n: number) => Math.round(n * 1000) / 1000;
  const vp: VideoPhu = {
    id: 'camera', ten: 'Camera', nguon: o.camera.mucId, a: tron(a), b: tron(b), batDau: tron(batDau), vua: 'khung',
    ...viTriPip(o.rong, o.cao), rong: PIP_RONG, bo: 0, amLuong: 0, khoaMau: null, an: false, hinh: 'tron', vien: { ...PIP_VIEN },
  };
  return { ...d, videoPhu: [vp] };
}

/** Tên mặc định của bản quay: "Quay 15-12 21h30". */
export function tenBanQuay(luc: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `Quay ${p(luc.getDate())}-${p(luc.getMonth() + 1)} ${p(luc.getHours())}h${p(luc.getMinutes())}`;
}

/** Trạng thái quyền của hệ điều hành cho một loại thiết bị. */
export type QuyenMay = 'duoc' | 'chua-hoi' | 'tu-choi' | 'khong-ro';

export interface TrangThaiQuayMay {
  quyen: { manHinh: QuyenMay; camera: QuyenMay; mic: QuyenMay };
  /** Byte còn trống của ổ chứa thư viện (null = không đo được). */
  diaTrong: number | null;
  /** Phiên đang ghi (đã mở, chưa ghép). */
  dangGhi: string | null;
  /** Phiên quay dở của lần chạy trước (app chết giữa chừng) — còn tệp, chưa ghép. */
  doDang: Array<{ phien: string; tieuDe: string; taoLuc: string; dungLuong: number; ranh: RanhQuay[] }>;
  heDieuHanh: string;
}

export interface TienDoQuay {
  phien: string;
  buoc: 'ghep-chinh' | 'ghep-camera' | 'du-an' | 'xong' | 'loi';
  /** 0..100 của bước ghép hiện tại (null = không rõ). */
  phanTram: number | null;
}

export interface KetQuaQuay {
  ok: boolean;
  loi?: string;
  mucId?: string;
  /** Hình chính có phải mã hoá lại không (cắt vùng / không phải H.264). */
  maHoaLai?: boolean;
  canhBao?: string;
}
