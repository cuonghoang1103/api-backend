/**
 * Sticker ĐỘNG (webp/gif nhiều khung — Noto Animated, GIF người dùng chèn): giải mã đủ khung bằng ImageDecoder
 * (WebCodecs, có sẵn trong Chromium của Electron) để canvas vẽ ĐÚNG khung theo thời gian. `drawImage` một ảnh động
 * chỉ cho khung đầu ⇒ trước đây bản xuất đứng hình. Khung xem và bản xuất dùng chung `khungDong`.
 */

interface Dong { khung: ImageBitmap[]; het: number[]; tong: number }

const bo = new Map<string, Dong | null>();
const dangNap = new Map<string, Promise<Dong | null>>();
const TRAN_KHUNG = 360;

type BoGiai = {
  tracks: { ready: Promise<void>; selectedTrack: { frameCount: number; animated: boolean } | null };
  decode: (o: { frameIndex: number }) => Promise<{ image: VideoFrame }>;
  close: () => void;
};

function loaiAnh(b: Uint8Array): string | null {
  const s = (i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n));
  if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') return 'image/webp';
  if (s(0, 4) === 'GIF8') return 'image/gif';
  if (b[0] === 0x89 && s(1, 3) === 'PNG') return 'image/png'; // APNG
  return null;
}

function tuDataUrl(u: string): ArrayBuffer {
  const s = atob(u.slice(u.indexOf(',') + 1));
  const b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i += 1) b[i] = s.charCodeAt(i);
  return b.buffer;
}

/** Giải mã (một lần) ảnh `tep` ở `url`; trả null nếu ảnh tĩnh / không giải được. */
export function napAnhDong(tep: string, url: string): Promise<Dong | null> {
  if (bo.has(tep)) return Promise.resolve(bo.get(tep)!);
  let p = dangNap.get(tep);
  if (p) return p;
  p = (async () => {
    const G = (window as unknown as { ImageDecoder?: new (o: { data: ArrayBuffer; type: string }) => BoGiai }).ImageDecoder;
    if (!G) return null;
    // Ảnh lớp đến dạng data: URL (CSP không cho fetch data:) ⇒ tự giải base64; tệp kho ⇒ fetch qua giao thức media.
    const buf = url.startsWith('data:') ? tuDataUrl(url) : await (await fetch(url)).arrayBuffer();
    const type = loaiAnh(new Uint8Array(buf));
    if (!type) return null;
    const g = new G({ data: buf, type });
    try {
      await g.tracks.ready;
      const tr = g.tracks.selectedTrack;
      if (!tr || tr.frameCount <= 1) return null;
      const khung: ImageBitmap[] = [];
      const het: number[] = [];
      let t = 0;
      for (let i = 0; i < Math.min(tr.frameCount, TRAN_KHUNG); i += 1) {
        const r = await g.decode({ frameIndex: i });
        khung.push(await createImageBitmap(r.image));
        t += Math.max(0.02, (r.image.duration ?? 100_000) / 1e6);
        het.push(t);
        r.image.close();
      }
      return { khung, het, tong: t };
    } finally {
      g.close();
    }
  })().catch(() => null).then((d) => { bo.set(tep, d); dangNap.delete(tep); return d; });
  dangNap.set(tep, p);
  return p;
}

/** Ảnh đã giải mã là ảnh động? (chỉ biết sau `napAnhDong`). */
export const laAnhDong = (tep: string): boolean => !!bo.get(tep);

/** Khung của ảnh động ở giây r (tính từ đầu lớp, lặp vòng); null = ảnh tĩnh / chưa nạp. */
export function khungDong(tep: string, r: number): ImageBitmap | null {
  const d = bo.get(tep);
  if (!d) return null;
  const x = ((r % d.tong) + d.tong) % d.tong;
  let lo = 0;
  let hi = d.het.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (d.het[m] > x) hi = m; else lo = m + 1; }
  return d.khung[lo];
}
