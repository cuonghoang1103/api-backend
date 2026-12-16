/**
 * "Tư liệu" phụ của một tệp video cho trình dựng — hàm THUẦN (có test `tuLieu.test.ts`), main dùng để tạo:
 *  - PROXY 720p H.264 cho nguồn nặng (4K, HEVC, ProRes…): xem trước / tua mượt; bản xuất vẫn đọc tệp GỐC.
 *  - SÓNG ÂM: đỉnh |biên độ| theo từng khoảng 20 ms, nén 0..255.
 *  - DẢI ẢNH: ảnh thu nhỏ đều nhau ghép thành một lưới JPG (một tệp, một lần tải) để vẽ trên rãnh video.
 */

import { THE_MAU_709, TU_601 } from './mau709';

export interface DacTinhNguon { rong: number | null; cao: number | null; codec?: string | null; thoiLuong: number | null }

/** Codec Chromium giải mã chậm/không được hoặc tốn máy khi tua ⇒ cần proxy. */
const CODEC_NANG = new Set(['hevc', 'h265', 'prores', 'dnxhd', 'mjpeg', 'vp9', 'av1', 'mpeg2video', 'dvvideo']);

/** Nguồn có cần proxy không: cạnh dài > 2200 px (4K/2.7K) hoặc codec nặng. */
export function canProxy(d: DacTinhNguon): boolean {
  const dai = Math.max(d.rong ?? 0, d.cao ?? 0);
  return dai > 2200 || (!!d.codec && CODEC_NANG.has(d.codec));
}

/**
 * Đối số ffmpeg tạo proxy 720p (cạnh ngắn 720), GOP ngắn để tua nhanh, âm AAC giữ nguyên thời gian.
 * LECHKHUNG — GIỮ NGUYÊN pts từng khung của nguồn (`-fps_mode passthrough` + time base của nguồn — `-1`, ffmpeg-static 6.0 chưa hiểu `demux`): mặc định mp4 ép CFR
 * đặt lại khung lên lưới k/fps từ 0 ⇒ Pocket 3 (khung đầu ở 0,033 s) xem trước sớm hơn bản xuất (đọc tệp GỐC) đúng một khung,
 * iPhone VFR lệch theo từng khung. Proxy cũ (lưới CFR) đổi tên khoá ở `main/tuLieu.ts` để dựng lại.
 */
export function lenhProxy(vao: string, ra: string, maHoa: 'h264_videotoolbox' | 'libx264', rong: number, cao: number, ma601 = false): string[] {
  // MAU043 — nguồn khung xem đọc theo 601 (SD thiếu thẻ ⇒ proxy 720 dòng mà không thẻ thì Chromium lại đoán 709) ⇒ đổi
  // sang 709 + gắn thẻ 709 đủ ba, proxy hiện đúng màu nguồn. HDR giữ nguyên thẻ của nguồn (Chromium tự đổi như với tệp gốc).
  const vf = `${rong >= cao ? 'scale=-2:720:flags=bicubic' : 'scale=720:-2:flags=bicubic'},${ma601 ? TU_601 : 'format=yuv420p'}`;
  const args = ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-progress', 'pipe:1', '-nostats'];
  if (maHoa === 'h264_videotoolbox') args.push('-hwaccel', 'videotoolbox');
  args.push('-i', vao, '-map', '0:v:0', '-map', '0:a:0?', '-vf', vf, '-fps_mode', 'passthrough', '-enc_time_base:v', '-1');
  if (maHoa === 'h264_videotoolbox') args.push('-c:v', 'h264_videotoolbox', '-b:v', '3M', '-g', '15', '-profile:v', 'main');
  else args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-g', '15');
  if (ma601) args.push(...THE_MAU_709);
  args.push('-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-f', 'mp4', ra);
  return args;
}

/** Số mẫu/giây của sóng âm lưu lại (50 = một cột mỗi 20 ms). */
export const SONG_AM_TOC_DO = 50;
/** Tần số lấy mẫu khi rút âm (mono) để tính sóng âm. */
export const SONG_AM_TAN_SO = 8000;

/** PCM s16le mono ⇒ đỉnh mỗi khoảng `SONG_AM_TAN_SO / SONG_AM_TOC_DO` mẫu, căn bậc hai cho dễ nhìn, 0..255. */
export function tinhSongAm(pcm: Int16Array, tanSo = SONG_AM_TAN_SO, tocDo = SONG_AM_TOC_DO): Uint8Array {
  const buoc = Math.max(1, Math.round(tanSo / tocDo));
  const n = Math.ceil(pcm.length / buoc);
  const ra = new Uint8Array(n);
  for (let i = 0; i < n; i += 1) {
    let dinh = 0;
    const het = Math.min(pcm.length, (i + 1) * buoc);
    for (let j = i * buoc; j < het; j += 1) {
      const v = pcm[j] < 0 ? -pcm[j] : pcm[j];
      if (v > dinh) dinh = v;
    }
    ra[i] = Math.min(255, Math.round(Math.sqrt(dinh / 32768) * 255));
  }
  return ra;
}

export interface DaiAnh {
  /** Số ảnh trong lưới. */
  soAnh: number;
  cot: number;
  hang: number;
  /** Cỡ một ô (px). */
  rongO: number;
  caoO: number;
  /** Ảnh thứ i lấy ở giây i × buoc. */
  buoc: number;
}

/** Bố cục dải ảnh: tối đa `toiDa` ảnh, cách nhau ≥ 1 s; ô cao 90 px, rộng theo tỉ lệ nguồn (chẵn). */
export function boCucDaiAnh(thoiLuong: number, rong: number, cao: number, toiDa = 240): DaiAnh {
  const buoc = Math.max(1, thoiLuong / toiDa);
  const soAnh = Math.max(1, Math.min(toiDa, Math.ceil(thoiLuong / buoc)));
  const caoO = 90;
  const rongO = Math.max(2, Math.round(((rong > 0 && cao > 0 ? rong / cao : 16 / 9) * caoO) / 2) * 2);
  const cot = Math.min(soAnh, 20);
  return { soAnh, cot, hang: Math.ceil(soAnh / cot), rongO, caoO, buoc };
}

/**
 * Đối số ffmpeg tạo lưới dải ảnh. Video dài (`chiKhungKhoa`) chỉ giải mã KHUNG KHOÁ (`-skip_frame nokey`) — nhanh
 * gấp nhiều lần, đổi lại ảnh lệch tối đa một nhóm khung (vài giây), không đáng kể khi mỗi ô cách nhau ≥ 7 s.
 */
export function lenhDaiAnh(vao: string, ra: string, b: DaiAnh, chiKhungKhoa: boolean): string[] {
  return [
    '-hide_banner', '-nostdin', '-y', '-v', 'error', ...(chiKhungKhoa ? ['-skip_frame', 'nokey'] : []), '-i', vao,
    '-vf', `fps=1/${Math.round(b.buoc * 1000) / 1000},scale=${b.rongO}:${b.caoO}:force_original_aspect_ratio=increase,crop=${b.rongO}:${b.caoO},tile=${b.cot}x${b.hang}`,
    '-frames:v', '1', '-q:v', '5', ra,
  ];
}
