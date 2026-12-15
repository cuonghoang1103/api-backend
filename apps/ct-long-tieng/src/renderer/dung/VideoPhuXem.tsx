/**
 * Khung xem cho rãnh VIDEO PHỦ (B-roll / PiP / phông xanh): mỗi video phủ đang hiện là một <video> đặt đúng chỗ,
 * chạy theo đầu phát. Phông xanh xem trước bằng canvas với CÙNG công thức của ffmpeg `chromakey` (khoảng cách sắc độ
 * UV, similarity / blend) ⇒ cái thấy khớp bản xuất.
 */
import { apBam } from './amXemTruoc';
import { DAN_PHAT } from '../../shared/bamAm';
import { useEffect, useRef } from 'react';
import { hetVideoPhu, type KhoaMau, type VideoPhu } from '../../shared/duAn';

/** Độ trong suốt theo ffmpeg chromakey: diff = |UV − UVkhoá| / (255·√2); alpha = (diff − similarity) / blend. */
export function alphaKhoa(r: number, g: number, b: number, ku: number, kv: number, k: KhoaMau): number {
  const u = -0.169 * r - 0.331 * g + 0.5 * b + 128;
  const v = 0.5 * r - 0.419 * g - 0.081 * b + 128;
  const diff = Math.sqrt(((u - ku) ** 2 + (v - kv) ** 2) / (255 * 255 * 2));
  if (k.mem > 0.0001) return Math.max(0, Math.min(1, (diff - k.nguong) / k.mem));
  return diff > k.nguong ? 1 : 0;
}

export function uvCua(hex: string): [number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return [-0.169 * r - 0.331 * g + 0.5 * b + 128, 0.5 * r - 0.419 * g - 0.081 * b + 128];
}

/** Hút màu phông: trung bình 4 góc khung đang hiện của video phủ (phông xanh thường kín góc). */
export function hutMauPhong(id: string): string | null {
  const el = document.querySelector<HTMLVideoElement>(`video[data-vp="${CSS.escape(id)}"]`);
  if (!el?.videoWidth) return null;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(el, 0, 0, 64, 64);
  let r = 0, gg = 0, b = 0, n = 0;
  for (const [x, y] of [[1, 1], [56, 1], [1, 56], [56, 56]]) {
    const d = g.getImageData(x, y, 7, 7).data;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n += 1; }
  }
  const h = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
  return `#${h(r)}${h(gg)}${h(b)}`;
}

function MotVideo({ v, src, fw, fh, t, dangPhat }: { v: VideoPhu; src: string; fw: number; fh: number; t: number; dangPhat: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const muon = v.a + (t - v.batDau);
    el.muted = v.amLuong <= 0;
    el.volume = Math.min(1, v.amLuong);
    // Đang phát: bám đầu phát bằng cách chỉnh tốc độ vài % (đo thật: trước đây hình + tiếng video phủ trễ ~85 ms suốt cả đoạn vì
    // lệch < 0,3 s thì mặc kệ); dừng: đứng đúng khung.
    if (!dangPhat) { if (!el.paused) el.pause(); if (Math.abs(el.currentTime - muon) > 0.03) el.currentTime = muon; if (el.playbackRate !== 1) el.playbackRate = 1; el.dataset.bam = ''; return; }
    if (el.paused) { const dau = Math.max(v.a, muon + DAN_PHAT); if (Math.abs(el.currentTime - dau) > 0.03) el.currentTime = dau; void el.play().catch(() => undefined); }
    else apBam(el, muon);
  }, [t, dangPhat, v.a, v.batDau, v.amLuong]);
  useEffect(() => {
    if (!v.khoaMau) return undefined;
    const k = v.khoaMau;
    const [ku, kv] = uvCua(k.mau);
    let h = 0;
    const ve = () => {
      const el = ref.current;
      const c = cv.current;
      if (el && c && el.videoWidth) {
        const s = Math.min(1, 480 / el.videoWidth);
        const w = Math.round(el.videoWidth * s);
        const hh = Math.round(el.videoHeight * s);
        if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; }
        const g = c.getContext('2d', { willReadFrequently: true })!;
        g.drawImage(el, 0, 0, w, hh);
        const d = g.getImageData(0, 0, w, hh);
        const p = d.data;
        for (let i = 0; i < p.length; i += 4) p[i + 3] = Math.round(255 * alphaKhoa(p[i], p[i + 1], p[i + 2], ku, kv, k));
        g.putImageData(d, 0, 0);
      }
      h = requestAnimationFrame(ve);
    };
    h = requestAnimationFrame(ve);
    return () => cancelAnimationFrame(h);
  }, [v.khoaMau]);
  const kieu: React.CSSProperties = v.vua === 'phu'
    ? { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }
    : {
      position: 'absolute', left: v.x * fw, top: v.y * fh, width: v.rong * fw, transform: 'translate(-50%, -50%)', borderRadius: (v.bo * Math.min(fw, fh)) / 1080,
      // Khung TRÒN (camera PiP của bản quay): vuông, cắt giữa, viền nằm trong khung — cùng hình với bản xuất (locKhungTron).
      ...(v.hinh === 'tron' ? { height: v.rong * fw, objectFit: 'cover' as const, borderRadius: '50%' } : {}),
      ...(v.vien ? { boxSizing: 'border-box' as const, border: `${(v.vien.day * Math.min(fw, fh)) / 1080}px solid ${v.vien.mau}` } : {}),
    };
  return (
    <>
      <video ref={ref} data-vp={v.id} src={src} muted playsInline preload="auto" style={{ ...kieu, ...(v.khoaMau ? { opacity: 0 } : {}) }} />
      {v.khoaMau && <canvas ref={cv} style={kieu} />}
    </>
  );
}

export function VideoPhuXem({ ds, srcCua, fw, fh, t, dangPhat }: { ds: VideoPhu[]; srcCua: (n: string) => string | null; fw: number; fh: number; t: number; dangPhat: boolean }) {
  // Giữ <video> sống từ ~1 s trước khi vào để kịp nạp (không giật khi tới lượt).
  const gan = ds.filter((v) => !v.an && v.batDau - 1 <= t && t < hetVideoPhu(v));
  return (
    <>
      {gan.map((v) => {
        const src = srcCua(v.nguon);
        if (!src) return null;
        const hien = v.batDau <= t;
        return <div key={v.id} data-vp={v.id} style={{ position: 'absolute', inset: 0, visibility: hien ? 'visible' : 'hidden', pointerEvents: 'none' }}><MotVideo v={v} src={src} fw={fw} fh={fh} t={dangPhat ? Math.max(v.batDau - DAN_PHAT, t) : Math.max(v.batDau, t)} dangPhat={dangPhat && t >= v.batDau - DAN_PHAT} /></div>;
      })}
    </>
  );
}
