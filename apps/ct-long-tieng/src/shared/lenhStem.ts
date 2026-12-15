/**
 * Stems (J2): biến lệnh xuất video của trình dựng (`dungLenhXuat`) thành lệnh chỉ ghi luồng TIẾNG đã trộn ra WAV 48 kHz —
 * giữ nguyên mọi đầu vào + đồ thị lọc (nên mốc tiếng khớp từng mẫu với bản xuất), nhánh hình đổ vào `nullsink`.
 * Thuần (không đụng node) để test được bằng ffmpeg thật (`main/xuatVai.test.ts`).
 */
export function lenhChiTiengWav(args: string[], ra: string): string[] {
  const iFc = args.lastIndexOf('-filter_complex');
  if (iFc < 0) throw new Error('Lệnh xuất không có -filter_complex.');
  const loc = args[iFc + 1];
  if (!/\[vra\]$/.test(loc)) throw new Error('Lệnh xuất không kết thúc bằng nhãn hình [vra].');
  const sau = args.slice(iFc + 2);
  const iMapHinh = sau.findIndex((x, i) => x === '-map' && sau[i + 1] === '[vra]');
  const iMapTieng = sau.findIndex((x, i) => i > iMapHinh && x === '-map' && /^\[/.test(sau[i + 1] ?? ''));
  if (iMapHinh < 0 || iMapTieng < 0) throw new Error('Bản dựng không có luồng tiếng.');
  const truoc = args.slice(0, iFc).filter((x, i, a) => !(x === '-progress' || (i > 0 && a[i - 1] === '-progress')) && x !== '-nostats');
  return [...truoc, '-filter_complex', loc.replace(/\[vra\]$/, ',nullsink'), '-map', sau[iMapTieng + 1], '-c:a', 'pcm_s16le', '-ar', '48000', '-f', 'wav', ra];
}

