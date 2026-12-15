/** Đo âm thanh cho test + báo cáo của trạm: đọc PCM, đếm LỖ IM do ghép, mức RMS. */
import { execFileSync } from 'node:child_process';

/** Giải mã luồng tiếng đầu tiên ra mono float. */
export function docMono(tep: string, sr = 44100): Float32Array {
  const b = execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-i', tep, '-map', '0:a:0', '-ac', '1', '-ar', String(sr), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.byteLength & ~3)));
}

export function mucDb(x: Float32Array, i0: number, n: number): number {
  let s = 0, c = 0;
  for (let i = Math.max(0, i0); i < Math.min(x.length, i0 + n); i++) { s += x[i]! * x[i]!; c++; }
  return c ? 10 * Math.log10(s / c + 1e-12) : -120;
}

/**
 * LỖ IM do ghép: chuỗi mẫu gần 0 (|x| < `nguong`) dài từ `toiThieu` giây tới 0,4 s mà 20 ms hai bên đều có tiếng (> −50 dB).
 * Nhạc tự lặng (hết bài, nghỉ dài) không tính. Trả [giây bắt đầu, độ dài giây].
 */
export function demLoIm(x: Float32Array, sr: number, toiThieu = 0.002, nguong = 3e-4): Array<[number, number]> {
  const ra: Array<[number, number]> = [];
  const le = Math.round(0.02 * sr);
  let a = -1;
  for (let i = 0; i <= x.length; i++) {
    const im = i < x.length && Math.abs(x[i]!) < nguong;
    if (im && a < 0) a = i;
    if (!im && a >= 0) {
      const d = (i - a) / sr;
      if (d >= toiThieu && d <= 0.4 && mucDb(x, a - le, le) > -50 && mucDb(x, i, le) > -50) ra.push([+(a / sr).toFixed(4), +d.toFixed(4)]);
      a = -1;
    }
  }
  return ra;
}
