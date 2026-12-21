/**
 * Dựng đối số ffmpeg cho bản xuất — hàm thuần, có test. Main chỉ việc chạy.
 *
 * Mỗi clip của rãnh video chính là MỘT đầu vào `-ss a -t dài -i tệp` (tua nhanh, chỉ giải mã phần dùng):
 *   [i:v] đưa vào khung (giãn / cắt vùng / nền mờ) → fps chung → yuv420p          ⇒ [v_i]
 *   [i:a] 48 kHz stereo → âm lượng clip → đệm/xén đúng độ dài   (không tiếng ⇒ im lặng) ⇒ [a_i]
 *   concat n clip ⇒ [vc][ac] → overlay luồng ảnh phủ (thời gian DỰNG, concat demuxer) → yuv420p
 */
import { bieuThucTheo, rutGon } from './reframe';
import { locTuZoom } from './tuZoom';
import { DINH_DANG_TIENG, type DinhDangTieng } from './xuatTieng';
import { BLEND_FFMPEG, coXung, giaiChuyen, gopXung, laMauMacDinh, locChuyenDong, locMau, locNhoeDoThi, locThemChuyen, locXung, type HieuUngNhip, type MauToanBai, type MocHu } from './hieuUng';
import { chuoiLamSach, type LamSachThu } from './lamSachThu';
import { chanFfmpeg, chuoiKenhFfmpeg, gatMaster, kenhCua, locKf, MASTER_MAC_DINH, type DiemAm, type KenhId, type Mixer } from './mixer';
import { gopDoanLook, locLookDoan, type Look } from './look';
import { locMauLop, type MatNaMau } from './mauLop';
import { noiLocMau, sangRgb, sangYuv, THE_MAU_709, hdrTuLog, locVaoNguon, maTranXem, theMauTuLog, type KieuHdr, type MaTranNguon } from './mau709';
import { locTangMatNa, type HieuUngVung } from './matNaClip';
import { luongHinh, oDauClip, offsetXfade } from './khungXuat';

/** `theo`: vùng cắt chạy theo thời gian (giây NGUỒN, toạ độ px góc trên-trái vùng cắt) — reframe theo người. */
export type VuaKhung = { kieu: 'gian' } | { kieu: 'cat'; x: number; y: number; rong: number; cao: number; theo?: Array<{ t: number; x: number; y: number }> } | { kieu: 'nen-mo' };

export interface ClipXuat {
  tep: string;
  /** Nguồn HDR (HLG/PQ, BT.2020) ⇒ đổi sang SDR 709 ngay đầu vào (`mau709.ts › tuHdr`). */
  hdr?: KieuHdr | null;
  /** Ma trận khung xem dùng cho nguồn này (`mau709.ts › maTranXem`); '601' ⇒ đổi sang 709 ngay đầu vào. Thiếu = 709. */
  maTran?: MaTranNguon | null;
  /** Khúc dùng (giây nguồn). */
  a: number;
  b: number;
  /** Nguồn có luồng tiếng không. */
  coAm: boolean;
  /** Âm lượng cuối cùng của clip (chung × riêng), 0 = tắt. */
  amLuong: number;
  /** Keyframe âm lượng (J5): [giây kể từ đầu clip trên timeline, dB]. */
  kfAm?: DiemAm[];
  /** Cách đưa nguồn này vào khung ra (mỗi clip có thể khác tỉ lệ). */
  vua: VuaKhung;
  /** Tiếng lấy từ tệp khác cùng mốc thời gian (giọng/nhạc đã tách) thay cho tiếng của video. */
  tepAm?: string;
  /** Tiếng thay (mic rời, đồng bộ theo sóng âm): giây t của nguồn ⇒ giây amLech + amToc · t của `tepAm` (thiếu = 0 / 1). */
  amLech?: number;
  amToc?: number;
  /** Đoạn tốc độ (giây nguồn, tuyệt đối) — thiếu = tốc độ 1. `cam` = đoạn tắt tiếng (J7 — tắt tiếng khi đổi tốc độ nhanh). */
  buoc?: Array<{ a: number; b: number; v: number; cam?: boolean }>;
  /** Chuyển cảnh VÀO clip này. */
  chuyen?: { kieu: string; dai: number };
  /** Máy quay ảo (Ken Burns). */
  chuyenDong?: string;
  /** Độ dài tệp nguồn (để biết còn "tay cầm" cho chuyển cảnh không); null = không rõ ⇒ coi như hết. */
  thoiLuongNguon?: number | null;
  /** Chống rung (deshake). */
  onDinh?: boolean;
  /** Nội suy khung (minterpolate) — slow-mo mượt. */
  noiSuy?: boolean;
  /** Tự zoom theo con trỏ (I6b): khoá {giây NGUỒN, z, tâm x/y chuẩn 0..1 của KHUNG RA} — chỉ với vua 'gian' / 'cat'. */
  zoom?: Array<{ t: number; z: number; x: number; y: number }>;
  /** K3 — chuỗi lọc làm nét / khử nhiễu ở CỠ NGUỒN (`locNet` của shared/netClip.ts), áp ngay sau giải mã. */
  net?: string;
}

/** Âm thanh phụ (nhạc nền / hiệu ứng từ kho) trộn lên tiếng của bản dựng. */
export interface AmPhuXuat {
  tep: string;
  /** Bắt đầu từ giây này của tệp. */
  a: number;
  /** Đặt tại giây dựng. */
  batDau: number;
  dai: number;
  lapLai: boolean;
  /** Hệ số tuyến tính cuối cùng (chuẩn hoá LUFS × âm lượng người chỉnh). */
  heSo: number;
  moVao: number;
  moRa: number;
  /** Nhạc nền (bị hạ khi có tiếng nói nếu bật) hay hiệu ứng. Thiếu = nhạc. */
  kieu?: 'nhac' | 'sfx';
  /** Keyframe âm lượng (J5): [giây kể từ đầu khối, dB]. */
  kfAm?: DiemAm[];
}

/** Xử lý tiếng cuối: khử ồn tiếng clip, hạ nhạc nền khi có tiếng nói, chuẩn hoá độ to cả bản. */
export interface XuLyAmXuat {
  khuNhieu: boolean;
  giamNhacKhiNoi: boolean;
  /** Độ to đích (LUFS tích hợp), null = giữ nguyên. */
  lufs: number | null;
  /** Làm rõ tiếng nói: lọc ù dưới 80 Hz, nâng dải hiện diện ~3 kHz, nén nhẹ, cân độ to từng câu (speechnorm). */
  lamRoGiong?: boolean;
  /** "Làm sạch tiếng thu" (I3): có bước nào bật thì THAY khuNhieu + lamRoGiong — đúng chuỗi đã nghe thử A/B. */
  lamSach?: LamSachThu;
  /** Mixer (J5, shared/mixer.ts): dải kênh giọng (sau làm sạch) / nhạc (trước ducking) / hiệu ứng + chặn đỉnh master. Thiếu = như cũ. */
  mixer?: Mixer;
}


/** Bộ mã hoá hình của bản xuất. `*_videotoolbox` = chip mã hoá của máy Mac (nhanh gấp nhiều lần, quạt không rú). */
export type MaHoaXuat = 'h264_videotoolbox' | 'libx264' | 'hevc_videotoolbox';
/** Lựa chọn trong hộp Xuất: tự động (phần cứng nếu có) · phần mềm x264 (tệp nhỏ hơn, chậm hơn) · HEVC phần cứng. */
export type LuaChonMaHoa = 'tu-dong' | 'phan-mem' | 'hevc';
export const TEN_MA_HOA: Record<MaHoaXuat, string> = {
  h264_videotoolbox: 'H.264 · mã hoá phần cứng', libx264: 'H.264 · mã hoá phần mềm', hevc_videotoolbox: 'HEVC · mã hoá phần cứng',
};

/**
 * Thứ tự bộ mã hoá sẽ THỬ cho một lựa chọn, lọc theo những gì ffmpeg trên máy có. Bộ đứng sau là đường lùi: bộ trước
 * hỏng (kể cả hỏng GIỮA CHỪNG — VideoToolbox mất phiên khi máy ngủ / hết bộ nhớ GPU) thì dựng lại từ đầu bằng bộ kế.
 */
export function thuTuMaHoa(chon: LuaChonMaHoa, co: readonly string[]): MaHoaXuat[] {
  const uuTien: MaHoaXuat[] = chon === 'hevc' ? ['hevc_videotoolbox', 'h264_videotoolbox', 'libx264']
    : chon === 'phan-mem' ? ['libx264', 'h264_videotoolbox'] : ['h264_videotoolbox', 'libx264'];
  return uuTien.filter((m) => co.includes(m));
}

/**
 * Đối số mã hoá hình, chọn để chất lượng NGANG libx264 crf 19 (1080p) / 21 (720p). Đo 15/12/2026, 1080p 60 s, SSIM so
 * với nguồn (M-series) — clip tự quay | cảnh tĩnh dễ nén:
 *   libx264 crf 19            3,4 Mbps 0,9962 | 0,56 Mbps 0,9992
 *   h264_videotoolbox -b 10M  6,3 Mbps 0,9955 | 5,8 Mbps 0,9999   ← bitrate đích: cảnh dễ vẫn ngốn gấp 10 lần
 *   h264_videotoolbox -q 68   4,5 Mbps 0,9959 | 0,89 Mbps 0,9990  ← đang dùng trên Apple Silicon
 *   hevc_videotoolbox -q 68   3,9 Mbps 0,9956 | 0,79 Mbps 0,9989
 * Thời gian mã hoá ngang nhau (~5 s) nhưng VideoToolbox tốn 4,7 giây-CPU so với 31,9 của x264 ⇒ máy không nóng.
 * `vtQ` (chất lượng cố định `-q:v`) chỉ có trên Apple Silicon; máy Intel dùng bitrate đích như trước.
 * `hvc1` để QuickTime / iPhone / TikTok nhận tệp HEVC.
 */
export function doiSoMaHoa(maHoa: MaHoaXuat, chatLuong: '720p' | '1080p', vtQ = false): string[] {
  const nho = chatLuong === '720p';
  const muc = vtQ ? ['-q:v', nho ? '65' : '68'] : null;
  if (maHoa === 'h264_videotoolbox') return ['-c:v', 'h264_videotoolbox', ...(muc ?? ['-b:v', nho ? '5M' : '10M']), '-profile:v', 'high'];
  if (maHoa === 'hevc_videotoolbox') return ['-c:v', 'hevc_videotoolbox', ...(muc ?? ['-b:v', nho ? '4M' : '8M']), '-tag:v', 'hvc1'];
  return ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', nho ? '21' : '19'];
}

export interface ThamSoXuat {
  clip: ClipXuat[];
  /** Nhạc nền / hiệu ứng âm thanh; bản dựng không tiếng vẫn có nhạc. */
  amPhu: AmPhuXuat[];
  rong: number;
  cao: number;
  fps: number;
  /** false = bản xuất không tiếng. */
  coTieng: boolean;
  /** Danh sách concat của luồng ảnh phủ (bắt đầu tại T = 0); null = không phủ gì. */
  dsPhu: string | null;
  /** Phụ đề mềm kèm theo (thời gian dựng). */
  phuDeMem: Array<{ duongDan: string; ngonNgu: string; ten: string }>;
  maHoa: MaHoaXuat;
  /** VideoToolbox mã hoá theo CHẤT LƯỢNG cố định (`-q:v`, chỉ Apple Silicon) thay cho bitrate đích. */
  vtQ?: boolean;
  /** J7 — ffmpeg có bộ lọc rubberband ⇒ đổi tốc độ tiếng bằng rubberband (giữ cao độ, ít "ọc ạch" hơn atempo nối tiếp). */
  rubberband?: boolean;
  chatLuong: '720p' | '1080p';
  ra: string;
  xuLyAm?: XuLyAmXuat;
  /** J5 — tách thêm từng kênh SAU dải kênh (và bản trộn cuối) ra tệp WAV float để đo ebur128; kênh không có tiếng thì không có tệp. */
  tachKenh?: Partial<Record<KenhId | 'master', string>>;
  /** Màu toàn bài (lut/lớp phủ đã là đường dẫn tuyệt đối). */
  mau?: { m: MauToanBai; lut: string | null; lopPhu: string | null };
  /** Look hiệu lực của TỪNG clip (cùng chỉ số `clip`; null = không look), `lut` = đường dẫn tuyệt đối .cube — K1, shared/look.ts. */
  look?: Array<{ look: Look; lut: string | null } | null>;
  /** Chỉnh màu nhiều lớp (J6, shared/mauLop.ts) của TỪNG clip: khâu đã nướng (.cube tuyệt đối + mặt nạ hình) — áp ngay trên luồng clip đã vừa khung. */
  mauLop?: Array<Array<{ cube: string; matNa: MatNaMau | null }> | null>;
  /** Hiệu ứng theo nhịp + mốc (giây dựng). */
  nhip?: { n: HieuUngNhip; moc: number[] };
  /** K2 — hiệu ứng đặt tại mốc riêng (punch / rung / chớp / tách màu / glitch), giây dựng. */
  cu?: MocHu[];
  /** K2 — motion blur trộn khung: `khoang` = các khoảng giây dựng được nhoè (null = cả bài). */
  nhoe?: { manh: number; khoang: Array<[number, number]> | null };
  /** Lượt 1 của bản xuất có tách người: chỉ dựng hình nền đã chỉnh màu (không tiếng, không phủ) ra `ra`. */
  chiHinh?: boolean;
  /** Xuất CHỈ TIẾNG (I6b, shared/xuatTieng.ts): bỏ mọi phần hình, cùng chuỗi trộn tiếng / LUFS / chặn đỉnh. */
  chiTieng?: DinhDangTieng;
  /** Lượt 2: hình nền đã dựng sẵn ở lượt 1 — thay cả chuỗi hình (tiếng vẫn dựng từ clip). */
  nenSan?: string;
  /** Mặt nạ người (video xám, cùng thời gian với hình nền) + lớp phủ đặt SAU người + đoạn xoá phông. */
  tachNguoi?: { mat: string; dsPhuSau: string | null; xoaPhong: Array<{ a: number; b: number; kieu: XoaPhong }> };
  /** Tầng ảnh phủ có chế độ hoà trộn (mỗi chế độ một danh sách concat; `che` = blend all_mode của ffmpeg). */
  tangHoa?: Array<{ ds: string; che: string }>;
  /**
   * Chỉ LẤY KHUNG cho chuyển cảnh GL: khung cuối của clip i−1 (raA) và khung đầu của clip i (raB) đúng như khi vào xfade
   * (đã đổi tốc độ, reframe, Ken Burns) — mẫu tên ảnh kiểu `…/a%04d.png`. Không mã hoá video.
   */
  layCanh?: Array<{ i: number; raA: string; raB: string }>;
  /** Khung GL đã vẽ (mẫu tên ảnh, đánh số từ 0) phủ lên chỗ nối trước clip i. */
  chuyenGL?: Array<{ i: number; mau: string }>;
  /** Video phủ (B-roll / PiP / phông xanh) — chồng lên hình chính trước màu toàn bài. */
  videoPhu?: Array<{ tep: string; a: number; b: number; batDau: number; vua: 'phu' | 'khung'; x: number; y: number; rong: number; bo: number; khoaMau: { mau: string; nguong: number; mem: number } | null; hinh?: 'tron'; vien?: { mau: string; day: number }; /** J3 — danh sách concat PNG mặt nạ (alpha): chỉ giữ phần video phủ trong mặt nạ. */ matNa?: string; /** Nguồn HDR / ma trận 601 ⇒ đổi về 709 ngay đầu vào như clip chính (`locVaoNguon`). */ hdr?: KieuHdr | null; maTran?: MaTranNguon | null; /** KBMC — góc multicam thay hình clip `clip` (chỉ số trong `clip`) có Ken Burns `kieu` ⇒ áp cùng chuyển động, cùng tiến độ. */ kb?: { kieu: string; clip: number }; /** Góc multicam (2..4) — chuyển cảnh màu ở chỗ nối phủ lên nó (CHUYENGOC). */ goc?: boolean; /** MCVUA — "Góc phụ: giống góc 1": vừa khung như góc 1 (cắt theo reX/reY / nền mờ) thay vì cắt phủ giữa. */ vuaGoc?: VuaKhung }>;
  /** J3 — tầng mặt nạ của clip rãnh chính: mỗi tầng một hiệu ứng + danh sách concat PNG (mặt nạ ở kênh alpha, thời gian dựng). Áp TRƯỚC video phủ. */
  tangMatNa?: Array<{ ds: string; hu: HieuUngVung }>;
  /** J3 — vật roto đứng TRƯỚC lớp "sau người": mặt nạ (concat PNG alpha) + tầng ảnh phủ sau + các khoảng (giây dựng) có vật. */
  truoc?: { ds: string; dsPhuSau: string; khoang: Array<{ a: number; b: number }> };
}

export type XoaPhong = 'mo' | 'den' | 'trang' | 'xanh';

/** Thông tin dựng của từng clip: độ dài trên timeline, tay cầm trước/sau cho chuyển cảnh, chỗ thiếu phải giữ khung. */
export function boTriClip(ds: ClipXuat[]): Array<{ dai: number; d: number; tT: number; tS: number; padT: number; padS: number; vT: number; vS: number }> {
  const buocCua = (c: ClipXuat) => c.buoc?.length ? c.buoc : [{ a: c.a, b: c.b, v: 1 }];
  const dai = ds.map((c) => buocCua(c).reduce((x, y) => x + (y.b - y.a) / y.v, 0));
  const d = ds.map((c, i) => (i > 0 && c.chuyen && giaiChuyen(c.chuyen.kieu) ? Math.max(0.1, Math.min(c.chuyen.dai, 0.8 * dai[i - 1], 0.8 * dai[i])) : 0));
  return ds.map((c, i) => {
    const b = buocCua(c);
    const vT = b[0].v;
    const vS = b[b.length - 1].v;
    const canT = (d[i] / 2) * vT;
    const canS = ((d[i + 1] ?? 0) / 2) * vS;
    const tT = Math.min(canT, c.a);
    const tS = Math.min(canS, c.thoiLuongNguon ? Math.max(0, c.thoiLuongNguon - c.b - 0.05) : 0);
    return { dai: dai[i], d: d[i], tT, tS, padT: (canT - tT) / vT, padS: (canS - tS) / vS, vT, vS };
  });
}

const s3 = (n: number) => String(Math.round(n * 1000) / 1000);

/** K2 — bước tốc độ (giây nguồn) ngắn hơn ngần này thì không cắt–nối từng bước được (xem `nhanh` trong dungLenhXuat). */
export const NGAN_BUOC = 0.2;
/** Gộp các bước liền nhau thành đoạn ≥ 0,25 s nguồn, tốc độ = quãng nguồn / tổng thời lượng ra (giữ đúng độ dài); tắt tiếng nếu quá nửa đoạn bị tắt. */
export function gopBuocNgan<T extends { tu: number; den: number; v: number; cam?: boolean }>(ph: T[]): Array<{ tu: number; den: number; v: number; cam?: boolean }> {
  const ra: Array<{ tu: number; den: number; ra: number; cam: number }> = [];
  for (const p of ph) {
    const c = ra[ra.length - 1];
    const dai = p.den - p.tu;
    if (c && c.den - c.tu < 0.25 && Math.abs(c.den - p.tu) < 1e-6) { c.den = p.den; c.ra += dai / p.v; if (p.cam) c.cam += dai; }
    else ra.push({ tu: p.tu, den: p.den, ra: dai / p.v, cam: p.cam ? dai : 0 });
  }
  // Đoạn cuối còn ngắn ⇒ nhập vào đoạn trước.
  if (ra.length > 1 && ra[ra.length - 1].den - ra[ra.length - 1].tu < 0.12 && Math.abs(ra[ra.length - 2].den - ra[ra.length - 1].tu) < 1e-6) {
    const x = ra.pop()!; const c = ra[ra.length - 1]; c.den = x.den; c.ra += x.ra; c.cam += x.cam;
  }
  return ra.map((c) => ({ tu: c.tu, den: c.den, v: Math.max(0.1, Math.min(8, (c.den - c.tu) / c.ra)), ...(c.cam > (c.den - c.tu) / 2 ? { cam: true } : {}) }));
}

/** Độ trễ (mẫu, ở 48 kHz) mà afftdn thêm vào luồng tiếng. */
export const TRE_KHU_NHIEU = 1200;

/** Bộ chặn đỉnh cuối chuỗi tiếng: trần −2 dBFS theo mẫu (≈ −1 dBTP sau AAC), nhìn trước 5 ms, có bù trễ. */
export const CHAN_DINH = 'alimiter=limit=0.794:attack=5:release=50:level=false:latency=true';

/**
 * Khung TRÒN cho video phủ (đã cắt vuông cạnh `w`): mặt nạ tròn + vành viền là ẢNH TĨNH một khung (nguồn `color` dài
 * 1 khung, framesync lặp khung cuối) ⇒ không tốn gì theo thời lượng. (Đo: `geq` trên từng khung 384² chỉ 80 khung/giây —
 * bản quay 30 phút mất thêm 11 phút; ảnh tĩnh: không đo được chênh lệch.) Mép khử răng cưa 1 px; viền dày `day` px nằm
 * TRONG hình tròn — khớp `border` + `box-sizing: border-box` + `border-radius: 50%` của khung xem.
 */
const KC_TAM = 'hypot(X-(W-1)/2,Y-(H-1)/2)';
export function locMatNaTron(w: number, ra: string): string {
  return `color=c=white:s=${w}x${w}:r=1:d=1,format=gray,geq=lum='clip((W/2-${KC_TAM})*255+128,0,255)'${ra}`;
}
export function locVanhTron(w: number, mau: string, day: number, ra: string): string {
  return `color=c=0x${mau.slice(1)}:s=${w}x${w}:r=1:d=1,format=rgb24,${sangYuv('yuva420p')},geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='clip((${KC_TAM}-(W/2-${s3(day)}))*255+128,0,255)*clip((W/2-${KC_TAM})*255+128,0,255)/255'${ra}`;
}

/** Chuỗi lọc đưa một luồng hình `vao` vào khung W×H theo `vua`, kết thúc ở nhãn `ra`. */
export function locVua(vao: string, vua: VuaKhung, W: number, H: number, ra: string, hau: string): string[] {
  if (vua.kieu === 'cat') {
    const th = vua.theo?.length ? rutGon(vua.theo, 60) : null;
    const x = th ? bieuThucTheo(th.map((p) => ({ t: p.t, v: p.x }))) : String(vua.x);
    const y = th ? bieuThucTheo(th.map((p) => ({ t: p.t, v: p.y }))) : String(vua.y);
    return [`${vao}crop=${vua.rong}:${vua.cao}:${x}:${y},scale=${W}:${H}:flags=lanczos,setsar=1,${hau}${ra}`];
  }
  if (vua.kieu === 'nen-mo') {
    const k = ra.slice(1, -1);
    return [
      `${vao}split=2[${k}m0][${k}r0]`,
      `[${k}m0]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=24:2,eq=brightness=-0.08[${k}m]`,
      `[${k}r0]scale=${W}:${H}:force_original_aspect_ratio=decrease:flags=lanczos[${k}r]`,
      `[${k}m][${k}r]overlay=(W-w)/2:(H-h)/2,setsar=1,${hau}${ra}`,
    ];
  }
  return [`${vao}scale=${W}:${H}:flags=lanczos,setsar=1,${hau}${ra}`];
}

/**
 * Video phủ (B-roll phủ kín / khung nhỏ PiP có bo góc / khung tròn + viền / phông xanh / mặt nạ J3) chồng lên luồng `nhanG`
 * — MỘT chỗ cho bản xuất (`dungLenhXuat`) và khung nháp của tự kiểm (`main/khungNhap.ts`). `vao` = nhãn luồng video phủ
 * (vd `[7:v]`), `kMat` = chỉ số đầu vào mặt nạ PNG (nếu có). Trả các bộ lọc + nhãn luồng sau khi chồng.
 */
/**
 * CHUYENGOC — lớp màu (đen/trắng) dài `d` giây từ `o`, alpha = 255·w(P) với P = 1 − t/d: CÙNG công thức trọng số màu của xfade
 * fadeblack/fadewhite (`renderer/dung/xemHieuUng.ts › trongSuotChuyenMau`). Vẽ alpha trên 2×2 rồi phóng (geq rẻ).
 */
export function locLopChuyenMau(mau: string, d: number, W: number, H: number, fps: number, o: number, ra: string): string {
  const P = `(1-T/${s3(d)})`;
  const ss = (a: number, b: number) => `(clip((${P}-${a})/${b - a},0,1)*clip((${P}-${a})/${b - a},0,1)*(3-2*clip((${P}-${a})/${b - a},0,1)))`;
  const w = `((1-${P})*${ss(0.2, 1)}+${P}*(1-${ss(0.8, 1)}))`;
  // Màu nền của xfade là Y = 0 (đen) / 255 (trắng), Cb = Cr = 128 — KHÔNG phải đen/trắng "hợp lệ" 16/235 của `color=c=black`
  // (xfade.c: black[0] = 0, white[0] = max) ⇒ ghi thẳng giá trị để lớp phủ ra đúng khung xfade sẽ ra nếu không có góc.
  return `color=c=${mau}:s=2x2:r=${fps}:d=${s3(d)},format=yuva444p,geq=lum='${mau === 'white' ? 255 : 0}':cb='128':cr='128':a='255*${w}',scale=${W}:${H},format=yuva420p,setpts=PTS+${s3(o)}/TB${ra}`;
}

/** Biểu thức enable cho khoảng NỬA MỞ [a, b) giây dựng (lề 0,5 ms chống sai số dấu phẩy động của t ở ô rơi đúng mép). */
export const cuaNuaMo = (a: number, b: number): string => `gte(t,${s4(a - 0.0005)})*lt(t,${s4(b - 0.0005)})`;
const s4 = (n: number) => String(Math.round(n * 10000) / 10000);

export function locVideoPhu(v: NonNullable<ThamSoXuat['videoPhu']>[number], j: number, vao: string, nhanVao: string, W: number, H: number, fps: number, kMat?: number,
  /** KBMC — Ken Burns của clip góc 1: ô lưới khung đầu của luồng clip (`o0`) + độ dài luồng (giây, như `locChuyenDong`). */
  kbClip?: { kieu: string; o0: number; daiTong: number }): { loc: string[]; ra: string } {
  const loc: string[] = [];
  let nhanG = nhanVao;
  const dai = v.b - v.a;
  const vaoMau = locVaoNguon(v);
  // KHUNGVP (21/12): đặt giờ TRƯỚC `fps`, giữ phần lẻ δ của khung đầu sau `-ss a` (khung đầu nằm ở a + δ, δ < 1 khung) ⇒
  // `fps` xếp mỗi khung nguồn vào ô lưới GẦN NHẤT với giờ dựng thật của nó. Trước đây STARTPTS bỏ δ rồi `setpts=+batDau`
  // SAU `fps` (gốc thời gian 1/fps ⇒ CẮT phần lẻ): batDau lệch lưới (10,517 s = ô 315,5) ⇒ khung đầu bị kéo sớm về ô 315
  // (cửa enable chưa mở) ⇒ cả đoạn hiện khung nguồn SỚM một khung (hình đi trước tiếng ~37 ms) và ô cuối hết khung ⇒
  // eof_action=pass lộ hình nền một khung (góc 1 loé giữa góc 2 → góc 3). Đo trên nguồn tổng hợp: ctlt-multicam-thu.
  const chuoi: string[] = [...(vaoMau ? [vaoMau] : []), `setpts='PTS-STARTPTS+clip(STARTPTS,0,0.1/TB)+${s3(v.batDau)}/TB'`, `fps=${fps}`];
  let x = '0';
  let y = '0';
  // KBMC (21/12): góc multicam phủ kín khung mà clip góc 1 có Ken Burns ⇒ áp CÙNG chuyển động (trước đây góc 2..4 đứng yên, về
  // góc 1 thì hình nhảy tới mức phóng của thời điểm đó). zoompan đánh lại giờ từ 0 ⇒ ghim khung đầu vào ô s0 (ô đầu tiên trong
  // cửa hiện) bằng `fps:start_time`, rồi cộng lại s0; tiến độ = (on + s0 − o0)/N như luồng clip góc 1 ở cùng ô.
  const kb = kbClip && v.vua === 'phu' ? kbClip : null;
  const s0 = kb ? Math.ceil((v.batDau - 0.0005) * fps - 1e-9) : 0;
  if (kb) chuoi[chuoi.length - 1] = `fps=${fps}:start_time=${s0}/${fps}`;
  if (v.vua === 'phu' && v.vuaGoc) {
    // MCVUA (21/12): góc phụ vừa khung GIỐNG góc 1 (cùng `locVua`: cắt theo reX/reY, nền mờ, giãn) — chỉ khi người dùng chọn.
    const hau = [...(kb ? [locChuyenDong(kb.kieu, W, H, kb.daiTong, fps, s0 - kb.o0), `setpts=PTS+${s0}`] : []), 'format=yuva420p', 'tpad=stop_mode=clone:stop=2'];
    loc.push(`${vao}${chuoi.join(',')}[vpg${j}]`, ...locVua(`[vpg${j}]`, v.vuaGoc, W, H, `[vp${j}]`, hau.join(',')));
    loc.push(`${nhanG}[vp${j}]overlay=x=0:y=0:eof_action=pass:format=auto:enable='${cuaNuaMo(v.batDau, v.batDau + dai)}'[vpo${j}]`);
    return { loc, ra: `[vpo${j}]` };
  }
  if (v.vua === 'phu') {
    chuoi.push(`scale=${W}:${H}:force_original_aspect_ratio=increase`, `crop=${W}:${H}`, 'setsar=1');
    if (kb) chuoi.push(locChuyenDong(kb.kieu, W, H, kb.daiTong, fps, s0 - kb.o0), `setpts=PTS+${s0}`);
  } else {
    const w = Math.max(2, Math.round((v.rong * W) / 2) * 2);
    // Khung TRÒN (camera PiP): cắt vuông ở giữa trước khi thu nhỏ — khớp `object-fit: cover` của khung xem.
    if (v.hinh === 'tron') chuoi.push("crop='min(iw,ih)':'min(iw,ih)'", `scale=${w}:${w}`, 'setsar=1');
    else chuoi.push(`scale=${w}:-2`, 'setsar=1');
    x = `${s3(v.x * W)}-overlay_w/2`;
    y = `${s3(v.y * H)}-overlay_h/2`;
  }
  const tron = v.vua === 'khung' && v.hinh === 'tron';
  const wTron = Math.max(2, Math.round((v.rong * W) / 2) * 2);
  // Tròn không phông xanh: alpha lấy thẳng từ mặt nạ tĩnh (alphamerge); có phông xanh: nhân mặt nạ vào alpha của chromakey.
  chuoi.push(tron && !v.khoaMau ? 'format=yuv420p' : 'format=yuva420p');
  if (v.khoaMau) chuoi.push(`chromakey=color=0x${v.khoaMau.mau.slice(1)}:similarity=${s3(Math.max(0.01, v.khoaMau.nguong))}:blend=${s3(v.khoaMau.mem)}`);
  if (tron && v.khoaMau) chuoi.push(`geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='clip((W/2-${KC_TAM})*255+128,0,255)*alpha(X,Y)/255'`);
  else if (v.vua === 'khung' && v.bo > 0 && !tron) {
    const r = Math.round((v.bo * Math.min(W, H)) / 1080);
    const dx = `max(max(${r}-X,X-(W-1-${r})),0)`;
    const dy = `max(max(${r}-Y,Y-(H-1-${r})),0)`;
    chuoi.push(`geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='if(lte(${dx}*${dx}+${dy}*${dy},${r * r}),alpha(X,Y),0)'`);
  }
  const dayVien = tron && v.vien ? (v.vien.day * Math.min(W, H)) / 1080 : 0;
  if (tron) {
    let nhan = `[vpc${j}]`;
    loc.push(`${vao}${chuoi.join(',')}${nhan}`);
    if (!v.khoaMau) { loc.push(locMatNaTron(wTron, `[vpm${j}]`), `${nhan}[vpm${j}]alphamerge[vpa${j}]`); nhan = `[vpa${j}]`; }
    if (dayVien >= 0.5) { loc.push(locVanhTron(wTron, v.vien!.mau, dayVien, `[vpr${j}]`), `${nhan}[vpr${j}]overlay=format=auto[vpb${j}]`); nhan = `[vpb${j}]`; }
    loc.push(`${nhan}tpad=stop_mode=clone:stop=2[vp${j}]`);
  } else {
    // Giữ khung cuối thêm 2 ô: ô cuối của cửa [batDau, batDau + dài) luôn có khung (cửa enable tự cắt phần thừa).
    chuoi.push('tpad=stop_mode=clone:stop=2');
    loc.push(`${vao}${chuoi.join(',')}[vp${j}]`);
  }
  if (kMat !== undefined) { loc.push(`${nhanG}split=2[vpn${j}][vpq${j}]`); nhanG = `[vpn${j}]`; }
  // Cửa NỬA MỞ [batDau, batDau + dài) như khung xem (`hetVideoPhu`): ô rơi đúng mép cuối (cắt góc ở 9,000 s) thuộc đoạn SAU.
  loc.push(`${nhanG}[vp${j}]overlay=x=${x}:y=${y}:eof_action=pass:format=auto:enable='${cuaNuaMo(v.batDau, v.batDau + dai)}'[vpo${j}]`);
  nhanG = `[vpo${j}]`;
  if (kMat !== undefined) {
    // J3 — mặt nạ video phủ: ghép (nền + video phủ) lên nền qua mặt nạ ⇒ chỉ phần trong mặt nạ còn thấy video phủ.
    loc.push(`[${kMat}:v]format=rgba,alphaextract,scale=${W}:${H}:flags=bilinear[vpk${j}]`, `[vpo${j}]format=yuv444p[vpy${j}]`, `[vpy${j}][vpk${j}]alphamerge[vpl${j}]`, `[vpq${j}][vpl${j}]overlay=0:0:format=auto:eof_action=pass,format=yuv420p[vpz${j}]`);
    nhanG = `[vpz${j}]`;
  }
  return { loc, ra: nhanG };
}

/**
 * Đầu vào tiếng thay của clip (I4): tua tới `amLech + amToc·a` của tệp mic, đọc `amToc·(b−a)` giây; `loc` (kết thúc bằng
 * dấu phẩy, rỗng nếu không cần) = atempo đưa độ dài về đúng (b−a) + adelay khi mic bắt đầu ghi SAU đầu clip (phần đó im).
 * Không ánh xạ (tiếng tách giọng/nhạc) ⇒ y như cũ: tua tới a, đọc b−a.
 */
export function anhXaTiengThay(c: Pick<ClipXuat, 'a' | 'b' | 'amLech' | 'amToc'>): { ss: number; t: number; loc: string } {
  const lech = c.amLech ?? 0;
  const toc = c.amToc && c.amToc > 0.5 && c.amToc < 2 ? c.amToc : 1;
  const dau = lech + toc * c.a;
  const tre = Math.max(0, -dau);
  const loc: string[] = [];
  if (Math.abs(toc - 1) > 1e-7) loc.push(`atempo=${toc.toFixed(7)}`);
  if (tre > 0.0005) loc.push(`adelay=${Math.round((tre / toc) * 1000)}:all=1`);
  if (c.amLech === undefined && c.amToc === undefined) return { ss: c.a, t: c.b - c.a, loc: '' };
  return { ss: Math.max(0, dau), t: Math.max(0.05, toc * (c.b - c.a) - tre + 0.05), loc: loc.length ? `${loc.join(',')},` : '' };
}

/** J5 — đầu ra phụ của các kênh tách để đo (WAV float 48 kHz: tín hiệu trước master có thể vượt 0 dBFS). */
export const doiSoTach = (tach: Array<[string, string]>): string[] => tach.flatMap(([nhan, tep]) => ['-map', nhan, '-vn', '-c:a', 'pcm_f32le', '-f', 'wav', tep]);

/** J3 — dán lại vật roto (lấy từ `goc` qua mặt nạ ở đầu vào `iMat`) lên `nen` ⇒ [vst]. */
function locDanTruoc(iMat: number, nen: string, goc: string, W: number, H: number): string[] {
  return [
    `[${iMat}:v]format=rgba,alphaextract,scale=${W}:${H}:flags=bilinear[trm]`,
    `${goc}format=yuv444p[trq]`, `[trq][trm]alphamerge[trg]`,
    `${nen}[trg]overlay=0:0:format=auto:eof_action=pass,format=yuv420p[vst]`,
  ];
}

export function dungLenhXuat(t: ThamSoXuat): string[] {
  if (!t.clip.length) throw new Error('Không còn đoạn nào để xuất — rãnh video chính đang trống.');
  // Chỉ tiếng: bỏ mọi đầu vào chỉ phục vụ hình (ảnh phủ, phụ đề mềm, video phủ, tách người, GL…) — tiếng giữ nguyên.
  if (t.chiTieng) t = { clip: t.clip, amPhu: t.amPhu, rong: 2, cao: 2, fps: t.fps, coTieng: t.coTieng, dsPhu: null, phuDeMem: [], maHoa: t.maHoa, chatLuong: t.chatLuong, ra: t.ra, chiTieng: t.chiTieng, ...(t.xuLyAm ? { xuLyAm: t.xuLyAm } : {}) };
  const args: string[] = ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-progress', 'pipe:1', '-nostats'];
  const bt = boTriClip(t.clip);
  t.clip.forEach((c, i) => args.push('-ss', s3(c.a - bt[i].tT), '-t', s3(c.b - c.a + bt[i].tT + bt[i].tS), '-i', c.tep));
  const n = t.clip.length;
  const iPhu = t.dsPhu ? n : -1;
  if (t.dsPhu) args.push('-f', 'concat', '-safe', '0', '-i', t.dsPhu);
  const iSrt0 = n + (t.dsPhu ? 1 : 0);
  for (const p of t.phuDeMem) args.push('-i', p.duongDan);
  const iAm0 = iSrt0 + t.phuDeMem.length;
  for (const m of t.amPhu) {
    if (m.lapLai) args.push('-stream_loop', '-1');
    args.push('-i', m.tep);
  }
  // Tiếng tách riêng của từng clip (nếu có) là đầu vào thêm, tua cùng khúc.
  const iTach = new Map<number, number>();
  let iSau = iAm0 + t.amPhu.length;
  t.clip.forEach((c, i) => {
    if (!c.tepAm) return;
    const ax = anhXaTiengThay(c);
    args.push('-ss', s3(ax.ss), '-t', s3(ax.t), '-i', c.tepAm);
    iTach.set(i, iSau);
    iSau += 1;
  });
  const iLopPhu = t.mau?.lopPhu ? iSau : -1;
  if (t.mau?.lopPhu && !t.nenSan) { args.push('-stream_loop', '-1', '-i', t.mau.lopPhu); iSau += 1; }
  const iNen = t.nenSan ? iSau : -1;
  if (t.nenSan) { args.push('-i', t.nenSan); iSau += 1; }
  const iMat = t.tachNguoi ? iSau : -1;
  if (t.tachNguoi) { args.push('-i', t.tachNguoi.mat); iSau += 1; }
  const coTruoc = !!t.truoc && !t.chiHinh && !t.layCanh;
  const dsPhuSau = t.tachNguoi?.dsPhuSau ?? (coTruoc ? t.truoc!.dsPhuSau : null);
  const iPhuSau = dsPhuSau ? iSau : -1;
  if (dsPhuSau) { args.push('-f', 'concat', '-safe', '0', '-i', dsPhuSau); iSau += 1; }
  const iTruoc = coTruoc && dsPhuSau ? iSau : -1;
  if (iTruoc >= 0) { args.push('-f', 'concat', '-safe', '0', '-i', t.truoc!.ds); iSau += 1; }
  const tangHoa = (t.tangHoa ?? []).filter((x) => /^[a-z]+$/.test(x.che));
  const iHoa0 = iSau;
  for (const h of tangHoa) { args.push('-f', 'concat', '-safe', '0', '-i', h.ds); iSau += 1; }
  const gl = t.nenSan || t.layCanh ? [] : (t.chuyenGL ?? []).filter((g) => g.i > 0 && g.i < t.clip.length);
  const iGL = new Map<number, number>();
  for (const g of gl) { args.push('-framerate', String(t.fps), '-start_number', '0', '-i', g.mau); iGL.set(g.i, iSau); iSau += 1; }
  const vp = t.nenSan || t.layCanh ? [] : (t.videoPhu ?? []).filter((v) => v.b - v.a > 0.05);
  const iVp0 = iSau;
  for (const v of vp) { args.push('-ss', s3(v.a), '-t', s3(v.b - v.a), '-i', v.tep); iSau += 1; }
  // J3 — mặt nạ clip: mỗi tầng hiệu ứng + mỗi video phủ có mặt nạ là một luồng PNG (concat).
  const tangMn = t.nenSan || t.layCanh ? [] : (t.tangMatNa ?? []);
  const iMn0 = iSau;
  for (const m of tangMn) { args.push('-f', 'concat', '-safe', '0', '-i', m.ds); iSau += 1; }
  const iVpMat = new Map<number, number>();
  vp.forEach((v, j) => { if (v.matNa) { args.push('-f', 'concat', '-safe', '0', '-i', v.matNa); iVpMat.set(j, iSau); iSau += 1; } });
  const tong = bt.reduce((s, x) => s + x.dai, 0);
  const coAmRa = t.coTieng || t.amPhu.length > 0;

  const W = t.rong;
  const H = t.cao;
  const loc: string[] = [];
  const nhanh = (vao: string, len: number, phan: Array<{ tu: number; den: number; v: number; cam?: boolean }>, la: string, laAm: boolean, ra: string): string => {
    // Chia một luồng (giây đầu vào) thành các đoạn tốc độ không đổi rồi nối lại; một đoạn tốc độ 1 ⇒ chỉ trim.
    const tr = laAm ? 'atrim' : 'trim';
    const pts = laAm ? 'asetpts' : 'setpts';
    const tempo = (v: number, cam?: boolean) => {
      if (!laAm) return `${pts}=(PTS-STARTPTS)/${s3(v)}`;
      const ds: string[] = [];
      let x = v;
      if (t.rubberband && Math.abs(v - 1) > 1e-4) ds.push(`rubberband=tempo=${s3(v)}:pitchq=quality`);
      else {
        while (x < 0.5) { ds.push('atempo=0.5'); x /= 0.5; }
        while (x > 2) { ds.push('atempo=2'); x /= 2; }
        if (Math.abs(x - 1) > 1e-4) ds.push(`atempo=${s3(x)}`);
      }
      if (cam) ds.push('volume=0');
      return [`${pts}=PTS-STARTPTS`, ...ds].join(',');
    };
    // KHUNG047 — HÌNH đi theo `luongHinh` (dùng chung với mô hình khung xem / khung màu thật / khung nháp): nhiều đoạn ⇒
    // LUÔN một setpts tuyến tính từng khúc (trước 0.4.7 chỉ khi có bước < 0,2 s; đoạn dài thì cắt–nối concat ⇒ mỗi chỗ đổi tốc
    // độ hụt/thừa tới một khung, khung xem không thể khớp).
    if (!laAm) {
      const lh = luongHinh(phan, len);
      if (lh.kieu === 'tron') return vao;
      if (lh.kieu === 'mot') { loc.push(`${vao}trim=start=${s3(lh.tu)}:end=${s3(lh.den)},${tempo(lh.v)}${ra}`); return ra; }
      const k = lh.khuc;
      const cuoi = k[k.length - 1];
      const bt = k.slice(0, -1).reduceRight((sau, x) => `if(lt(T,${s3(x.den)}),${s3(x.o)}+(T-${s3(x.tu)})/${s3(x.v)},${sau})`, `${s3(cuoi.o)}+(T-${s3(cuoi.tu)})/${s3(cuoi.v)}`);
      // Khung cuối giữ thêm (tpad): đuôi khúc chạy chậm, một khung nguồn phải phủ vài khung ra — thiếu thì mỗi khúc hụt 1–2 khung và hình lệch dần khỏi tiếng. Phần thừa bị trim=end_frame ở sau cắt đúng số khung.
      // +1 µs: setpts CẮT phần lẻ (D2TS) ⇒ khung rơi ĐÚNG mép nửa ô (nguồn 30 fps đều, mốc tròn) bị đẩy về ô trước hay ô sau
      // tuỳ sai số dấu phẩy động; đẩy nhẹ lên ⇒ luôn thuộc ô SAU, như `fps` làm với luồng không qua setpts (đo: 2 ô lệch ⇒ 0).
      loc.push(`${vao}trim=start=${s3(k[0].tu)}:end=${s3(cuoi.den)},setpts='(${bt}+0.000001)/TB',tpad=stop_mode=clone:stop_duration=0.5${ra}`);
      return ra;
    }
    let ph = phan.filter((p) => p.den - p.tu > 1e-4);
    // K2 — bước tốc độ NGẮN (velocity theo nhịp: khúc ~1 s chia 24 bước ⇒ mỗi bước chỉ 1–2 khung). Cắt–nối từng bước làm mất
    // thời lượng (concat tính độ dài đoạn theo khung cuối, khung chậm bị cụt) ⇒ tiếng: gộp các bước liền nhau thành đoạn
    // ≥ 0,25 s giữ nguyên tổng thời lượng (hình đã rẽ ở trên: setpts từng khúc).
    if (ph.length > 1 && ph.some((p) => p.den - p.tu < NGAN_BUOC)) {
      ph = gopBuocNgan(ph);
    }
    if (ph.length <= 1) {
      const p = ph[0] ?? { tu: 0, den: len, v: 1 };
      if (p.tu < 1e-4 && p.v === 1 && !p.cam) return vao; // cả đầu vào, tốc độ 1 ⇒ khỏi lọc
      loc.push(`${vao}${tr}=start=${s3(p.tu)}:end=${s3(p.den)},${tempo(p.v, p.cam)}${ra}`);
      return ra;
    }
    loc.push(`${vao}${laAm ? 'asplit' : 'split'}=${ph.length}${ph.map((_, k) => `[${la}s${k}]`).join('')}`);
    ph.forEach((p, k) => loc.push(`[${la}s${k}]${tr}=start=${s3(p.tu)}:end=${s3(p.den)},${tempo(p.v, p.cam)}[${la}p${k}]`));
    loc.push(`${ph.map((_, k) => `[${la}p${k}]`).join('')}concat=n=${ph.length}:v=${laAm ? 0 : 1}:a=${laAm ? 1 : 0}${ra}`);
    return ra;
  };
  // Lấy khung cho chuyển cảnh GL: chỉ dựng clip kề một chỗ nối GL — clip khác để đầu ra bỏ lửng thì ffmpeg từ chối cả lệnh.
  const canhDung = t.layCanh ? new Set(t.layCanh.flatMap((x) => (x.i > 0 && x.i < t.clip.length && bt[x.i].d > 0 ? [x.i - 1, x.i] : []))) : null;
  // KHUNG043 — giây dựng đầu mỗi clip (cộng dồn độ dài): luồng hình của clip cắt đúng số khung giữa hai mốc trên LƯỚI KHUNG
  // CỦA CẢ BÀI (oDauClip). Trước đây `trim=duration` để `fps` tự làm tròn số khung TỪNG clip ⇒ 4 clip 1,01 s ra hình 4,00 s,
  // tiếng 4,04 s: từ clip thứ 2 hình trôi dần khỏi tiếng (cắt khoảng lặng trăm clip ⇒ trôi cả giây) và khỏi khung xem.
  const dauT = bt.map((_, i) => bt.slice(0, i).reduce((s, x) => s + x.dai, 0));
  t.clip.forEach((c, i) => {
    if (canhDung && !canhDung.has(i)) return;
    const b = bt[i];
    const buoc = c.buoc?.length ? c.buoc : [{ a: c.a, b: c.b, v: 1 }];
    const goc = c.a - b.tT; // giây nguồn ứng với giây 0 của đầu vào
    const phan = [
      { tu: 0, den: b.tT, v: b.vT },
      ...buoc.map((x) => ({ tu: x.a - goc, den: x.b - goc, v: x.v })),
      { tu: c.b - goc, den: c.b - goc + b.tS, v: b.vS },
    ];
    const daiTong = b.padT + b.tT / b.vT + b.dai + b.tS / b.vS + b.padS;
    if (!t.nenSan && !t.chiTieng) {
      // Vệt reframe: giây nguồn ⇒ giây của luồng sau khi đổi tốc độ (vùng cắt nằm sau bước tốc độ).
      const raTai = (u: number) => { let o = 0; for (const p of phan) { if (u <= p.tu) break; o += (Math.min(u, p.den) - p.tu) / p.v; } return o; };
      const vua: VuaKhung = c.vua.kieu === 'cat' && c.vua.theo?.length ? { ...c.vua, theo: c.vua.theo.map((p) => ({ ...p, t: raTai(p.t - goc) })) } : c.vua;
      // HDR / ma trận 601 (nguồn SD thiếu thẻ…) ⇒ YUV 709 tv ngay đầu vào — đúng giả định khung xem (`mau709.ts › maTranXem`).
      const vaoMau = locVaoNguon(c);
      if (vaoMau) loc.push(`[${i}:v]${vaoMau}[vhdr${i}]`);
      // K3 — làm nét / khử nhiễu ở cỡ nguồn, trước tốc độ + vừa khung (khung màu thật của xem trước đặt cùng chỗ).
      if (c.net) loc.push(`${vaoMau ? `[vhdr${i}]` : `[${i}:v]`}${c.net}[vnet${i}]`);
      const vVao = nhanh(c.net ? `[vnet${i}]` : vaoMau ? `[vhdr${i}]` : `[${i}:v]`, c.b - goc + b.tS, phan, `v${i}`, false, `[vt${i}]`);
      const cham = (c.buoc ?? []).some((x) => x.v < 0.99);
      const hau = [
        // rx/ry của deshake PHẢI là bội số của 16 (ffmpeg 6.0 + 8.1 từ chối 24 ⇒ cả bản xuất hỏng) — 32 ≈ biên độ cũ, rộng hơn chút.
        ...(c.onDinh ? ['deshake=rx=32:ry=32:edge=mirror'] : []),
        c.noiSuy && cham ? `minterpolate=fps=${t.fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` : `fps=${t.fps}`,
        'format=yuv420p',
      ];
      // Tự zoom (I6b): SAU fps (khung đều — bản quay VFR đứng yên lâu vẫn có khung để zoom chạy), giờ của luồng như vệt reframe.
      const zm = c.zoom?.length && c.vua.kieu !== 'nen-mo' ? locTuZoom(c.zoom.map((p) => ({ ...p, t: raTai(p.t - goc) })), W, H) : '';
      if (zm) hau.splice(hau.length - 1, 0, zm);
      if (b.padT > 0.001 || b.padS > 0.001) hau.push(`tpad=start_mode=clone:start_duration=${s3(b.padT)}:stop_mode=clone:stop_duration=${s3(b.padS)}`);
      const kb = c.chuyenDong ? `,${locChuyenDong(c.chuyenDong, W, H, daiTong, t.fps)},format=yuv420p` : '';
      const ml = t.mauLop?.[i];
      // Số khung = ô lưới cuối − ô lưới đầu của luồng (tính cả tay cầm/đệm của chuyển cảnh); `fps` có thể ra thiếu một khung
      // (nó làm tròn theo độ dài riêng của clip) ⇒ lặp khung cuối rồi cắt đúng số khung.
      const soKhung = Math.max(1, oDauClip(dauT[i] + b.dai + b.tS / b.vS + b.padS, t.fps) - oDauClip(dauT[i] - b.padT - b.tT / b.vT, t.fps));
      loc.push(...locVua(vVao, vua, W, H, ml?.length ? `[vq${i}]` : `[v${i}]`, `${hau.join(',')}${kb},tpad=stop_mode=clone:stop=2,trim=end_frame=${soKhung},setpts=PTS-STARTPTS,settb=AVTB`));
      if (ml?.length) loc.push(...locMauLop(ml, W, H, t.fps, `[vq${i}]`, `[v${i}]`, `${i}_`, Number(s3(daiTong))));
    }
    if (t.coTieng && !t.chiHinh) {
      const kf = locKf(c.kfAm);
      const tail = `volume=${s3(c.amLuong)},apad,atrim=duration=${s3(b.dai)},asetpts=PTS-STARTPTS${kf ? `,${kf}` : ''}[a${i}]`;
      const pAm = buoc.map((x) => ({ tu: x.a - c.a, den: x.b - c.a, v: x.v, ...(x.cam ? { cam: true } : {}) }));
      if ((iTach.has(i) || c.coAm) && c.amLuong > 0) {
        const vao = iTach.has(i) ? `[${iTach.get(i)}:a]` : `[${i}:a]`;
        const ax = iTach.has(i) ? anhXaTiengThay(c).loc : '';
        const lech = iTach.has(i) ? 0 : b.tT;
        const ph = pAm.map((p) => ({ ...p, tu: p.tu + lech, den: p.den + lech }));
        if (ph.length === 1 && ph[0].v === 1 && !ph[0].cam) {
          const cat = lech > 1e-4 ? `atrim=start=${s3(lech)},asetpts=PTS-STARTPTS,` : '';
          loc.push(`${vao}aresample=48000,aformat=channel_layouts=stereo,${ax}${cat}${tail}`);
        } else {
          loc.push(`${vao}aresample=48000,aformat=channel_layouts=stereo${ax ? `,${ax.slice(0, -1)}` : ''}[ar${i}]`);
          loc.push(`${nhanh(`[ar${i}]`, c.b - c.a, ph, `a${i}`, true, `[aq${i}]`)}${tail}`);
        }
      } else loc.push(`anullsrc=r=48000:cl=stereo,atrim=duration=${s3(b.dai)}[a${i}]`);
    }
  });
  if (t.layCanh) {
    // Mỗi luồng clip dùng bao nhiêu lần (một chỗ nối GL lấy đuôi clip trước + đầu clip sau) ⇒ tách luồng cho đủ.
    const dung = new Map<number, string[]>();
    const lay = (i: number) => { const ds = dung.get(i) ?? []; const nhan = `[cv${i}_${ds.length}]`; ds.push(nhan); dung.set(i, ds); return nhan; };
    const ra: Array<[string, string]> = [];
    for (const c of t.layCanh) {
      if (c.i <= 0 || c.i >= n || bt[c.i].d <= 0) continue;
      const d = bt[c.i].d;
      const truoc = bt[c.i - 1];
      const daiTruoc = truoc.padT + truoc.tT / truoc.vT + truoc.dai + truoc.tS / truoc.vS + truoc.padS;
      const a = lay(c.i - 1);
      const b = lay(c.i);
      loc.push(`${a}trim=start=${s3(daiTruoc - d)},setpts=PTS-STARTPTS,${sangRgb('rgb24')}[ga${c.i}]`, `${b}trim=duration=${s3(d)},setpts=PTS-STARTPTS,${sangRgb('rgb24')}[gb${c.i}]`);
      ra.push([`[ga${c.i}]`, c.raA], [`[gb${c.i}]`, c.raB]);
    }
    for (const [i, ds] of dung) loc.push(ds.length > 1 ? `[v${i}]split=${ds.length}${ds.join('')}` : `[v${i}]null${ds[0]}`);
    args.push('-filter_complex', loc.join(';'));
    for (const [nhan, tep] of ra) args.push('-map', nhan, '-an', '-f', 'image2', '-start_number', '0', '-pix_fmt', 'rgb24', tep);
    return args;
  }
  if (t.nenSan) loc.push(`[${iNen}:v]setpts=PTS-STARTPTS,fps=${t.fps},format=yuv420p,trim=duration=${s3(tong)}[vc]`);
  else if (!t.chiTieng) {
    // Ghép hình: nối thẳng, hoặc xfade ở chỗ có chuyển cảnh (tay cầm hai bên ⇒ thời lượng không đổi).
    let cur = '[v0]';
    let T = 0;
    const them: string[] = [];
    for (let i = 1; i < n; i += 1) {
      T += bt[i - 1].dai;
      const o = i === n - 1 ? '[vg]' : `[vx${i}]`;
      const g = t.clip[i].chuyen ? giaiChuyen(t.clip[i].chuyen!.kieu) : null;
      if (g && bt[i].d > 0) {
        // KHUNG047 — offset ĐÚNG MÉP Ô của lưới cả bài (ô oDauClip(nối − d/2), nơi luồng clip bắt đầu — số khung của luồng tính
        // từ ô đó). xfade bắt đầu trộn ở khung đầu tiên có pts ≥ offset ⇒ offset lệch lưới (vd 54,3 ô) làm luồng clip vào trễ
        // MỘT ô và mọi clip sau nó trễ theo, khung cuối bài bị trim cắt mất (đo: clip sau chuyển cảnh 1,81 s lệch +1 khung).
        loc.push(`${cur}[v${i}]xfade=transition=${g.xfade}:duration=${s3(bt[i].d)}:offset=${offsetXfade(T - bt[i].d / 2, t.fps)}${o}`);
        if (g.them) them.push(...locThemChuyen(g.them, T, bt[i].d));
      } else loc.push(`${cur}[v${i}]concat=n=2:v=1:a=0${o}`);
      cur = o;
    }
    if (n === 1) loc.push('[v0]null[vg]');
    // Chuyển cảnh GL: khung đã vẽ sẵn phủ kín đúng khoảng xfade (xfade "fade" bên dưới chỉ để giữ thời gian).
    let lech = 0;
    let nhanG = '[vg]';
    for (let i = 1; i < n; i += 1) {
      lech += bt[i - 1].dai;
      const k = iGL.get(i);
      if (k === undefined || bt[i].d <= 0) continue;
      const o = offsetXfade(lech - bt[i].d / 2, t.fps); // cùng mốc với offset của xfade (KHUNG047)
      loc.push(`[${k}:v]scale=${W}:${H},${sangYuv()},setpts=PTS-STARTPTS+${s3(o)}/TB[gl${i}]`);
      loc.push(`${nhanG}[gl${i}]overlay=0:0:eof_action=pass:enable='between(t,${s3(o)},${s3(o + bt[i].d - 0.5 / t.fps)})'[vgl${i}]`);
      nhanG = `[vgl${i}]`;
    }
    const xungHu = gopXung(t.nhip?.n ?? null, t.nhip?.moc ?? [], t.cu ?? []);
    const sau = [...them, ...(coXung(xungHu) ? locXung(xungHu, W, H, t.fps) : [])];
    // J3 — hiệu ứng trong vùng mặt nạ của clip (làm mờ mặt, tô, chỉnh màu…): trước video phủ ⇒ B-roll / góc máy đè lên không dính.
    tangMn.forEach((m, j) => { loc.push(...locTangMatNa(m.hu, iMn0 + j, nhanG, `[mno${j}]`, `mn${j}`, W, H, t.fps, tong)); nhanG = `[mno${j}]`; });
    // Video phủ: B-roll phủ kín khung, hoặc khung nhỏ (PiP) có bo góc; phông xanh ⇒ chromakey.
    // CHUYENGOC (21/12): chuyển cảnh nằm trong xfade của luồng clip ⇒ góc multicam (video phủ đè SAU) che mất nó. "Qua đen" /
    // "Chớp trắng" phủ lại bằng lớp màu có độ trong suốt đúng đường cong fadeblack/fadewhite, CHỈ ở phần cửa mà góc 2..4 đang
    // hiện (phần góc 1 đã mờ trong xfade), ngay sau các góc và trước video phủ / lớp chữ. Kiểu khác: chưa có tương đương.
    const lopMau = (() => {
      const ds: Array<{ mau: string; o: number; d: number; cua: string }> = [];
      const goc = vp.filter((v) => v.goc).map((v) => [v.batDau, v.batDau + (v.b - v.a)] as const);
      if (!goc.length) return ds;
      let lech0 = 0;
      for (let i = 1; i < t.clip.length; i += 1) {
        lech0 += bt[i - 1].dai;
        const ch = t.clip[i].chuyen;
        const g = ch ? giaiChuyen(ch.kieu) : null;
        if (!g || bt[i].d <= 0 || (g.xfade !== 'fadeblack' && g.xfade !== 'fadewhite')) continue;
        const o = offsetXfade(lech0 - bt[i].d / 2, t.fps);
        const d = bt[i].d;
        const cua = goc.flatMap(([a, b]) => (Math.min(b, o + d) - Math.max(a, o) > 0.5 / t.fps ? [cuaNuaMo(Math.max(a, o), Math.min(b, o + d))] : []));
        if (cua.length) ds.push({ mau: g.xfade === 'fadeblack' ? 'black' : 'white', o, d, cua: cua.join('+') });
      }
      return ds;
    })();
    let daPhuMau = false;
    const phuMau = () => {
      daPhuMau = true;
      lopMau.forEach((m, k) => {
        loc.push(locLopChuyenMau(m.mau, m.d, W, H, t.fps, m.o, `[cgm${k}]`), `${nhanG}[cgm${k}]overlay=0:0:eof_action=pass:format=auto:enable='${m.cua}'[cgo${k}]`);
        nhanG = `[cgo${k}]`;
      });
    };
    vp.forEach((v, j) => {
      if (!daPhuMau && !v.goc) phuMau(); // các góc multicam đứng đầu danh sách (trinhDung.ts) ⇒ lớp màu nằm ngay sau chúng
      const bk = v.kb && bt[v.kb.clip] ? bt[v.kb.clip] : null;
      const kbClip = bk && v.kb ? { kieu: v.kb.kieu, o0: oDauClip(dauT[v.kb.clip] - bk.padT - bk.tT / bk.vT, t.fps), daiTong: bk.padT + bk.tT / bk.vT + bk.dai + bk.tS / bk.vS + bk.padS } : undefined;
      const r = locVideoPhu(v, j, `[${iVp0 + j}:v]`, nhanG, W, H, t.fps, iVpMat.get(j), kbClip);
      loc.push(...r.loc);
      nhanG = r.ra;
    });
    if (!daPhuMau) phuMau();
    // Motion blur (K2) sau xung + video phủ, như trước; đồ thị riêng (nhánh tmix chồng theo khoảng) — xem `locNhoeDoThi`.
    const nhoe = t.nhoe ? locNhoeDoThi(t.nhoe.manh, t.nhoe.khoang, '[vhx]', '[vh]') : [];
    loc.push(`${nhanG}${sau.length ? `${noiLocMau(sau)},` : ''}format=yuv420p,trim=duration=${s3(tong)}${nhoe.length ? '[vhx]' : '[vh]'}`, ...nhoe);
    // Look (K1) nằm SAU màu toàn bài: theo từng đoạn clip (look riêng của clip ghi đè look dự án).
    const doanLk = t.look?.some((x) => x) ? gopDoanLook(t.clip.map((_, i) => ({ dai: bt[i].dai, look: t.look![i]?.look ?? null }))) : [];
    const raMau = doanLk.some((x) => x.look) ? '[vmk]' : '[vc]';
    if (t.mau && (!laMauMacDinh(t.mau.m) || t.mau.lut)) {
      const m = t.mau.m;
      if (iLopPhu >= 0 && m.lopPhu) {
        loc.push(...locMau(m, t.mau.lut, '[vh]', '[vm0]'));
        loc.push(`[${iLopPhu}:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${t.fps},format=gbrp[lp]`);
        loc.push(`[vm0]${sangRgb('gbrp')}[vm1]`, `[vm1][lp]blend=all_mode=${BLEND_FFMPEG[m.lopPhu.cheDo]}:all_opacity=${s3(m.lopPhu.doMo)}:shortest=1,${sangYuv()}${raMau}`);
      } else loc.push(...locMau(m, t.mau.lut, '[vh]', raMau));
    } else loc.push(`[vh]null${raMau}`);
    if (raMau !== '[vc]') {
      const lutCua = (l: Look | null) => t.look!.find((x) => x && JSON.stringify(x.look) === JSON.stringify(l))?.lut ?? null;
      loc.push(...locLookDoan(doanLk.map((x) => ({ ...x, lut: lutCua(x.look) })), W, H, t.fps, raMau, '[vc]'));
    }
  }
  if (t.chiHinh) {
    args.push('-filter_complex', loc.join(';'), '-map', '[vc]', '-an');
    // Lượt trung gian luôn H.264 (kể cả khi bản cuối là HEVC): chỉ để lượt 2 đọc lại, không tới tay người dùng.
    if (t.maHoa !== 'libx264') args.push('-c:v', 'h264_videotoolbox', '-b:v', '40M');
    else args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12');
    args.push('-pix_fmt', 'yuv420p', ...THE_MAU_709, '-f', 'mp4', t.ra);
    return args;
  }
  let nhanHinh = '[vc]';
  if (t.tachNguoi) {
    // Mặt nạ người dùng nhiều chỗ ⇒ tách luồng; cỡ mặt nạ (nhỏ, cho nhanh) phóng về đúng khung ra.
    const xp = t.tachNguoi.xoaPhong.filter((x) => x.b - x.a > 0.01);
    const kieu = [...new Set(xp.map((x) => x.kieu))];
    const soMat = kieu.length + (iPhuSau >= 0 ? 1 : 0);
    if (soMat > 0) {
      loc.push(`[${iMat}:v]setpts=PTS-STARTPTS,fps=${t.fps},scale=${W}:${H},format=gray,gblur=sigma=1.2${soMat > 1 ? `,split=${soMat}${Array.from({ length: soMat }, (_, k) => `[mk${k}]`).join('')}` : '[mk0]'}`);
      let k = 0;
      kieu.forEach((kp, j) => {
        const nen = kp === 'mo' ? `[xb${j}]boxblur=luma_radius=${Math.round(Math.min(W, H) / 30)}:luma_power=2[xn${j}]`
          : `color=c=${kp === 'den' ? 'black' : kp === 'trang' ? 'white' : '0x00b140'}:s=${W}x${H}:r=${t.fps},format=rgb24,${sangYuv()},trim=duration=${s3(tong)}[xn${j}]`;
        loc.push(`${nhanHinh}split=${kp === 'mo' ? 3 : 2}[xg${j}][xq${j}]${kp === 'mo' ? `[xb${j}]` : ''}`);
        loc.push(nen);
        loc.push(`[xq${j}][mk${k}]alphamerge[xng${j}]`, `[xn${j}][xng${j}]overlay=format=auto[xr${j}]`);
        const en = xp.filter((x) => x.kieu === kp).map((x) => `between(t,${s3(x.a)},${s3(x.b)})`).join('+');
        loc.push(`[xg${j}][xr${j}]overlay=enable='${en}':format=auto,format=yuv420p[xo${j}]`);
        nhanHinh = `[xo${j}]`;
        k += 1;
      });
      if (iPhuSau >= 0) {
        // Chữ SAU người: phủ lên nền, rồi dán lại người (lấy từ chính khung đó qua mặt nạ) lên trên.
        loc.push(`[${iPhuSau}:v]format=rgba,scale=${W}:${H},${sangYuv('yuva420p')}[phus]`);
        // J3 — trong khoảng có vật roto "trước" thì KHÔNG dán người của Vision (vật roto dán ở khâu sau).
        const tatVision = iTruoc >= 0 && t.truoc!.khoang.length ? `:enable='not(${t.truoc!.khoang.map((x) => `between(t,${s3(x.a)},${s3(x.b)})`).join('+')})'` : '';
        loc.push(`${nhanHinh}split=${iTruoc >= 0 ? 3 : 2}[sn0][sn1]${iTruoc >= 0 ? '[sn2]' : ''}`, `[sn0][phus]overlay=0:0:eof_action=pass:format=auto[snp]`, `[sn1][mk${k}]alphamerge[sng]`, `[snp][sng]overlay=format=auto${tatVision},format=yuv420p[vsn]`);
        nhanHinh = '[vsn]';
        if (iTruoc >= 0) { loc.push(...locDanTruoc(iTruoc, '[vsn]', '[sn2]', W, H)); nhanHinh = '[vst]'; }
      }
    }
  }
  if (iTruoc >= 0 && nhanHinh !== '[vst]') {
    // J3 — chữ SAU vật roto, không cần Apple Vision: phủ tầng "sau" lên hình rồi dán lại vật (lấy từ chính khung đó qua mặt nạ roto).
    loc.push(`[${iPhuSau}:v]format=rgba,scale=${W}:${H},${sangYuv('yuva420p')}[phus]`);
    loc.push(`${nhanHinh}split=2[sn0][sn2]`, `[sn0][phus]overlay=0:0:eof_action=pass:format=auto,format=yuv420p[vsn]`, ...locDanTruoc(iTruoc, '[vsn]', '[sn2]', W, H));
    nhanHinh = '[vst]';
  }
  if (t.coTieng) loc.push(`${t.clip.map((_, i) => `[a${i}]`).join('')}concat=n=${n}:v=0:a=1[ac]`);
  if (!t.coTieng && t.amPhu.length) loc.push(`anullsrc=r=48000:cl=stereo,atrim=duration=${s3(tong)}[ac]`);
  const xl = t.xuLyAm ?? { khuNhieu: false, giamNhacKhiNoi: false, lufs: null };
  /** J5 — [nhãn, tệp WAV] của các kênh tách ra để đo. */
  const tach: Array<[string, string]> = [];
  let nhanAm = '[ac]';
  if (coAmRa) {
    // Tiếng clip (giọng): khử ồn băng rộng, bám ồn nền thích nghi.
    // afftdn trả tiếng TRỄ đúng 1200 mẫu (25 ms ở 48 kHz, đo được ở cả ffmpeg 6.0 lẫn 8.1) ⇒ xén bù, rồi đệm lại cho đủ dài.
    const sach = t.coTieng && xl.lamSach ? chuoiLamSach(xl.lamSach, tong) : null;
    if (sach) { loc.push(`[ac]${sach}[acs]`); nhanAm = '[acs]'; }
    if (!sach && t.coTieng && xl.khuNhieu) { loc.push(`[ac]afftdn=nr=12:nf=-40:tn=1,atrim=start_sample=${TRE_KHU_NHIEU},asetpts=PTS-STARTPTS,apad=whole_dur=${s3(tong)}[acn]`); nhanAm = '[acn]'; }
    if (!sach && t.coTieng && xl.lamRoGiong) {
      loc.push(`${nhanAm}highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,speechnorm=e=4:r=0.0005:l=1[acr]`);
      nhanAm = '[acr]';
    }
    t.amPhu.forEach((m, j) => {
      const dai = s3(m.dai);
      const ms = Math.round(m.batDau * 1000);
      let f = `[${iAm0 + j}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start=${s3(m.a)},asetpts=PTS-STARTPTS,atrim=duration=${dai},volume=${s3(m.heSo)}`;
      if (locKf(m.kfAm)) f += `,${locKf(m.kfAm)}`;
      if (m.moVao > 0) f += `,afade=t=in:d=${s3(Math.min(m.moVao, m.dai))}`;
      if (m.moRa > 0) f += `,afade=t=out:st=${s3(Math.max(0, m.dai - m.moRa))}:d=${s3(Math.min(m.moRa, m.dai))}`;
      loc.push(`${f},adelay=${ms}:all=1[m${j}]`);
    });
    const nhac = t.amPhu.map((m, j) => ({ m, j })).filter((x) => x.m.kieu !== 'sfx');
    const conLai = t.amPhu.map((m, j) => ({ m, j })).filter((x) => x.m.kieu === 'sfx');
    const vao: string[] = [];
    // J5 — MIXER: mỗi bus (giọng sau làm sạch · nhạc TRƯỚC khi lùi theo lời · hiệu ứng) qua dải kênh của nó; `tachKenh` thì rẽ
    // thêm một nhánh ra tệp để đo. Kênh không có dải + không tách ⇒ nhãn giữ nguyên, bộ lọc y như trước J5.
    const mx = xl.mixer;
    const tk = t.tachKenh ?? {};
    const quaDai = (ds: string[], id: KenhId, ten: string): string[] => {
      const k = chuoiKenhFfmpeg(kenhCua(mx, id));
      if (!ds.length || (!k && !tk[id])) return ds;
      let nh = ds[0];
      if (ds.length > 1) { loc.push(`${ds.join('')}amix=inputs=${ds.length}:duration=longest:normalize=0[${ten}b]`); nh = `[${ten}b]`; }
      if (k) { loc.push(`${nh}${k}[${ten}k]`); nh = `[${ten}k]`; }
      // K5 — afifo trên nhánh đi tiếp: không có nó, nhánh tách ra tệp (đọc nhanh) + amix + loudnorm (đệm 3 s) + mp4 làm bộ lập
      // lịch ffmpeg kẹt cứng (0 % CPU, mãi không xong) ngay khi nhạc nền KHÔNG qua sidechain — tức mọi dự án đã ducking keyframe.
      if (tk[id]) { loc.push(`${nh}asplit=2[${ten}x][${ten}t]`, `[${ten}x]afifo[${ten}f]`); nh = `[${ten}f]`; tach.push([`[${ten}t]`, tk[id]!]); }
      return [nh];
    };
    if (t.coTieng) nhanAm = quaDai([nhanAm], 'giong', 'kg')[0];
    const nhanNhac = quaDai(nhac.map((x) => `[m${x.j}]`), 'nhac', 'kn');
    const nhanSfx = quaDai(conLai.map((x) => `[m${x.j}]`), 'sfx', 'ks');
    const doiBus = nhanNhac.length !== nhac.length || nhanSfx.length !== conLai.length || nhanNhac.some((x, i) => x !== `[m${nhac[i].j}]`) || nhanSfx.some((x, i) => x !== `[m${conLai[i].j}]`);
    if (t.coTieng && xl.giamNhacKhiNoi && nhac.length) {
      // Ducking: nhạc nền đi qua máy nén có khoá bằng tiếng nói (sidechain) — nói thì nhạc lùi xuống, ngừng nói thì lên lại.
      loc.push(`${nhanAm}asplit=2[gn][gk]`);
      if (nhanNhac.length > 1) loc.push(`${nhanNhac.join('')}amix=inputs=${nhanNhac.length}:duration=longest:normalize=0[mn]`);
      loc.push(`${nhanNhac.length > 1 ? '[mn]' : nhanNhac[0]}[gk]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400:makeup=1[mnd]`);
      vao.push('[gn]', '[mnd]', ...nhanSfx);
    } else if (doiBus) vao.push(nhanAm, ...nhanNhac, ...nhanSfx);
    else vao.push(nhanAm, ...t.amPhu.map((_, j) => `[m${j}]`));
    let ra = nhanAm;
    if (vao.length > 1) { loc.push(`${vao.join('')}amix=inputs=${vao.length}:duration=first:normalize=0:dropout_transition=0[am]`); ra = '[am]'; }
    // MIXER-PSM — cần gạt master đứng TRƯỚC chuẩn hoá LUFS + chặn đỉnh (xem trước: `ngheNhuXuat › nhip`, cùng vị trí).
    const gm = gatMaster(mx);
    if (Math.abs(gm) >= 0.05) { loc.push(`${ra}volume=${Math.round(gm * 100) / 100}dB[amg]`); ra = '[amg]'; }
    if (xl.lufs !== null) { loc.push(`${ra}loudnorm=I=${xl.lufs}:TP=-1.5:LRA=11,aresample=48000[aln]`); ra = '[aln]'; }
    // Chặn đỉnh LUÔN có: amix cộng thẳng (normalize=0) nên giọng + nhạc + SFX, hoặc clip tăng âm lượng > 100 %, vượt 0 dBFS
    // ⇒ AAC cắt cụt đỉnh (rè, vỡ). Dưới ngưỡng thì bộ chặn không đụng tới tiếng; latency=1 để mốc tiếng không dời.
    // J5 — master của mixer: trần khác mặc định ⇒ alimiter theo trần đó; tắt hẳn ⇒ bỏ bộ chặn. Không có mixer ⇒ CHAN_DINH như cũ.
    const mt = mx?.master ?? MASTER_MAC_DINH;
    const chan = mt.chan.bat === MASTER_MAC_DINH.chan.bat && mt.chan.tran === MASTER_MAC_DINH.chan.tran ? CHAN_DINH : mt.chan.bat ? chanFfmpeg(mt.chan.tran) : null;
    if (chan) { loc.push(`${ra}${chan}[alm]`); ra = '[alm]'; }
    if (tk.master) { loc.push(`${ra}asplit=2[almx][almt]`); ra = '[almx]'; tach.push(['[almt]', tk.master]); }
    nhanAm = ra;
  }
  if (t.chiTieng) {
    if (!coAmRa) throw new Error('Bản dựng không có tiếng (rãnh âm thanh đang tắt, không nhạc nền) — không có gì để xuất.');
    args.push('-filter_complex', loc.join(';'), '-map', nhanAm, '-vn', ...DINH_DANG_TIENG[t.chiTieng].doiSo, t.ra);
    return args;
  }
  tangHoa.forEach((h, j) => {
    // Hoà trộn: trộn cả khung (RGB phẳng) theo chế độ, rồi chỉ giữ chỗ lớp có hình (alpha của tầng).
    loc.push(`[${iHoa0 + j}:v]format=rgba,scale=${W}:${H},split=2[hc${j}][ha${j}]`, `[ha${j}]alphaextract[hm${j}]`, `[hc${j}]format=gbrp[hr${j}]`);
    loc.push(`${nhanHinh}split=2[hv${j}][hb${j}]`, `[hb${j}]${sangRgb('gbrp')}[hg${j}]`, `[hg${j}][hr${j}]blend=all_mode=${h.che}[hx${j}]`);
    loc.push(`[hx${j}][hm${j}]alphamerge,${sangYuv('yuva420p')}[hy${j}]`, `[hv${j}][hy${j}]overlay=format=auto,format=yuv420p[ho${j}]`);
    nhanHinh = `[ho${j}]`;
  });
  if (iPhu >= 0) {
    loc.push(`[${iPhu}:v]format=rgba,scale=${W}:${H},${sangYuv('yuva420p')}[phu]`);
    loc.push(`${nhanHinh}[phu]overlay=0:0:eof_action=pass:format=auto,format=yuv420p[vra]`);
  } else loc.push(`${nhanHinh}format=yuv420p[vra]`);
  args.push('-filter_complex', loc.join(';'));
  args.push('-map', '[vra]');
  if (coAmRa) args.push('-map', nhanAm);
  t.phuDeMem.forEach((_, i) => args.push('-map', `${iSrt0 + i}:s`));

  args.push(...doiSoMaHoa(t.maHoa, t.chatLuong, !!t.vtQ), ...THE_MAU_709);
  if (coAmRa) args.push('-c:a', 'aac', '-b:a', '192k');
  if (t.phuDeMem.length) {
    args.push('-c:s', 'mov_text');
    t.phuDeMem.forEach((p, i) => args.push(`-metadata:s:s:${i}`, `language=${p.ngonNgu}`, `-metadata:s:s:${i}`, `title=${p.ten}`));
  }
  args.push('-movflags', '+faststart', '-f', 'mp4', t.ra);
  args.push(...doiSoTach(tach));
  return args;
}

/**
 * Dòng concat cho luồng ảnh phủ. Mục cuối lặp lại (concat demuxer bỏ qua `duration` của tệp cuối).
 *
 * Độ dài ghi tới MICRO giây và tính từ mốc CỘNG DỒN (không làm tròn từng mục): một khung 1/30 s ghi "0.033" là hụt
 * 0,33 ms mỗi khung ⇒ lớp động (sticker động, chữ 3D, Lottie, mô hình 3D) chạy nhanh dần, lệch 1 khung sau ~3 giây.
 * Mọi mốc đổi ảnh đặt SỚM 2 ms: mốc 4,266667 (làm tròn lên của 128/30) mà đúng hẹn thì khung 128 vẫn lấy ảnh cũ.
 * `option framerate 1000`: không có thì mỗi ảnh mở ở 25 khung/giây ⇒ mốc thời gian của cả luồng bị lượng tử 1/25 s —
 * ở bản xuất 30 khung/giây cứ 6 khung thì một ảnh bị bỏ và ảnh trước đứng 2 khung (đo bằng ffmpeg 6.0, 15/12/2026).
 */
export function vietDsPhu(ds: Array<{ tep: string; dai: number }>): string {
  const dong = ['ffconcat version 1.0'];
  const q = (p: string) => `'${p.replace(/'/g, "'\\''")}'`;
  const SOM = 2000;
  let tong = 0;
  let da = 0;
  ds.forEach((d, i) => {
    tong += Math.max(0.001, d.dai);
    const den = Math.max(da + 1000, Math.round(tong * 1e6) - (i < ds.length - 1 ? SOM : 0));
    dong.push(`file ${q(d.tep)}`, 'option framerate 1000', `duration ${String((den - da) / 1e6)}`);
    da = den;
  });
  if (ds.length) dong.push(`file ${q(ds[ds.length - 1].tep)}`, 'option framerate 1000');
  return `${dong.join('\n')}\n`;
}

/** `out_time_us=12345678` (dòng -progress) ⇒ giây; null nếu không phải dòng thời gian. */
export function docTienDo(dong: string): number | null {
  const m = /^out_time_(?:us|ms)=(\d+)/.exec(dong.trim());
  return m ? Number(m[1]) / 1e6 : null;
}

/** Đọc thời lượng, kích thước, codec hình, có luồng tiếng không — từ stderr của `ffmpeg -i <tệp>`. */
export function docDacTinh(stderr: string): { thoiLuong: number | null; rong: number | null; cao: number | null; codec: string | null; coAm: boolean; hdr: KieuHdr | null; maTran: MaTranNguon } {
  const d = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  const k = /Stream #\d+:\d+[^\n]*Video:[^\n]*?\b(\d{2,5})x(\d{2,5})\b/.exec(stderr);
  const c = /Stream #\d+:\d+[^\n]*Video:\s*([a-z0-9_]+)/i.exec(stderr);
  return {
    thoiLuong: d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : null,
    rong: k ? Number(k[1]) : null,
    cao: k ? Number(k[2]) : null,
    codec: c ? c[1].toLowerCase() : null,
    coAm: /Stream #\d+:\d+[^\n]*Audio:/.test(stderr),
    hdr: hdrTuLog(stderr),
    maTran: maTranXem(theMauTuLog(stderr), k ? Number(k[2]) : null),
  };
}
