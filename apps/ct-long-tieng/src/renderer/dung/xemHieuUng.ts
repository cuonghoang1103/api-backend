/**
 * Xem trước GẦN ĐÚNG các hiệu ứng hình chỉ có ở bản xuất (ffmpeg): hiệu ứng nhịp, chuyển cảnh.
 * Trả `filter` + `transform` CSS cho lớp video ở giây dựng t. MÀU TOÀN BÀI không còn ở đây (CSS sepia/saturate lệch bản
 * xuất ΔE00 4–10): nó đi đường WebGL bằng LUT nướng từ chính chuỗi ffmpeg của bản xuất — xemMauDuAn.ts + LookXem.tsx.
 */
import type { DuAn } from '../../shared/duAn';
import { batDauClip, daiClip, tongDaiChuoi } from '../../shared/chuoi';
import { cuCuaDuAn, khoangNhoe, mocNhipCua } from '../../shared/creator';
import { CHUYEN_SAN, kenBurnsTai, coHieuUngNhip, coXung, DAI_XUNG, giaiChuyen, gopXung, xungTai, type XungHu } from '../../shared/hieuUng';

/** Bảng xung + khoảng motion blur của dự án, nhớ theo đối tượng dự án (khung nào cũng hỏi). */
const nhoXung = new WeakMap<DuAn, { xung: XungHu; nhoe: number; khoang: Array<[number, number]> | null } | null>();
function bangXung(d: DuAn) {
  let v = nhoXung.get(d);
  if (v === undefined) {
    const xung = gopXung(coHieuUngNhip(d.hieuUngNhip) ? d.hieuUngNhip : null, mocNhipCua(d, tongDaiChuoi(d.chuoi)), cuCuaDuAn(d));
    const nhoe = d.hieuUngNhip.nhoe ?? 0;
    v = coXung(xung) || nhoe ? { xung, nhoe, khoang: nhoe && !d.hieuUngNhip.nhoeTatCa ? khoangNhoe(d) : null } : null;
    nhoXung.set(d, v);
  }
  return v;
}

export function cssXemTruoc(d: DuAn, t: number, dauClip: number[]): { filter?: string; transform?: string } {
  const loc: string[] = [];
  let scale = 1;
  let dx = 0;
  let dy = 0;
  let quay = 0;
  // Hiệu ứng nhịp + hiệu ứng tại mốc (K2): CÙNG bảng xung với bản xuất (`gopXung`), chỉ khác cách vẽ (CSS thay ffmpeg).
  const x = bangXung(d);
  if (x) {
    const pp = xungTai(x.xung.punch, t, DAI_XUNG.punch);
    if (pp) scale *= 1 + 0.16 * pp;
    const pr = xungTai(x.xung.rung, t, DAI_XUNG.rung);
    if (pr) { dx += 1.4 * Math.sin(t * 83) * pr; dy += 1.1 * Math.cos(t * 71) * pr; }
    const pc = xungTai(x.xung.chop, t, DAI_XUNG.chop);
    if (pc > 0) loc.push(`brightness(${1 + 0.9 * pc})`);
    // Tách màu / glitch: CSS không tách kênh được ⇒ bóng đỏ–lam lệch hai bên cho dễ hình dung (khung thật: "Xem khung màu thật").
    const pk = Math.max(xungTai(x.xung.rgb, t, DAI_XUNG.rgb), xungTai(x.xung.glitch, t, DAI_XUNG.glitch));
    if (pk > 0) loc.push(`drop-shadow(${4 * pk}px 0 0 rgba(255,0,60,0.55)) drop-shadow(${-4 * pk}px 0 0 rgba(0,200,255,0.55))`);
    if (xungTai(x.xung.glitch, t, DAI_XUNG.glitch) > 0) { dx += (Math.random() - 0.5) * 3; loc.push('contrast(1.4)'); }
    // Motion blur: bản xuất trộn khung (tmix); xem trước nhoè nhẹ ở đúng các khoảng đó.
    if (x.nhoe && (!x.khoang || x.khoang.some(([a, b]) => t >= a && t <= b))) loc.push(`blur(${(0.6 + 1.8 * x.nhoe).toFixed(2)}px)`);
  }
  // Chuyển cảnh: quanh chỗ nối (±d/2) làm mờ / phóng / xoay / lệch cho dễ hình dung.
  for (let i = 1; i < d.chuoi.length; i += 1) {
    const ch = d.chuoi[i].chuyen;
    if (!ch) continue;
    const T = dauClip[i];
    const k = Math.abs(t - T) / (ch.dai / 2);
    if (k >= 1) continue;
    const p = 1 - k;
    const g = giaiChuyen(ch.kieu);
    const kieu = CHUYEN_SAN[ch.kieu] ? ch.kieu : g?.xfade ?? '';
    if (/whip|slide|smooth|wind/.test(kieu)) { loc.push(`blur(${6 * p}px)`); dx += (t < T ? -1 : 1) * 12 * p * (kieu.includes('right') || kieu.includes('phai') ? -1 : 1); }
    else if (/zoom/.test(kieu)) { scale *= 1 + 0.35 * p; loc.push(`blur(${3 * p}px)`); }
    else if (/spin/.test(kieu)) { quay += (t < T ? -1 : 1) * 180 * (1 - k); scale *= 1 + 0.2 * p; }
    else if (/glitch|pixel/.test(kieu)) { dx += (Math.random() - 0.5) * 6 * p; loc.push(`hue-rotate(${90 * p}deg) contrast(${1 + p})`); }
    else if (/flash|white|den|black/.test(kieu)) {
      // CHUYENXEM (21/12): đúng đường cong xfade fadeblack/fadewhite của bản xuất (đo: tối hẳn ở 20 % đầu cửa rồi sáng dần,
      // KHÔNG đối xứng quanh chỗ nối như hình chữ V cũ). Khung = (1 − w)·hình + w·màu.
      const w = trongSuotChuyenMau(1 - (t - (T - ch.dai / 2)) / ch.dai);
      loc.push(/flash|white/.test(kieu) ? `invert(1) brightness(${(1 - w).toFixed(4)}) invert(1)` : `brightness(${(1 - w).toFixed(4)})`);
    }
    else loc.push(`blur(${4 * p}px)`);
  }
  const tf: string[] = [];
  if (dx || dy) tf.push(`translate(${dx}%, ${dy}%)`);
  if (scale !== 1) tf.push(`scale(${scale})`);
  if (quay) tf.push(`rotate(${quay}deg)`);
  return { ...(loc.length ? { filter: loc.join(' ') } : {}), ...(tf.length ? { transform: tf.join(' ') } : {}) };
}

const ss = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/**
 * Trọng số màu (đen / trắng) của xfade `fadeblack` / `fadewhite` (ffmpeg, phase 0,2) theo tiến độ P (1 → 0 trong cửa):
 * khung = mix(mix(B, màu, ss(0,2;1;P)), mix(màu, A, ss(0,8;1;P)), P) ⇒ với A ≈ B: (1 − w)·hình + w·màu,
 * w = (1 − P)·ss(0,2;1;P) + P·(1 − ss(0,8;1;P)). Đo khớp ffmpeg-static trên nền xám (chuyenXem.test.ts).
 */
export function trongSuotChuyenMau(P: number): number {
  const q = Math.min(1, Math.max(0, P));
  return (1 - q) * ss(0.2, 1, q) + q * (1 - ss(0.8, 1, q));
}

/**
 * KBMC (21/12) — Ken Burns của clip đang phát ở giây dựng t: transform CSS (gốc trên-trái) cho lớp hình của clip (video chính,
 * nền mờ, góc multicam) — KHÔNG cho video phủ người dùng/lớp phủ (bản xuất áp Ken Burns trước khi đè chúng). Tiến độ = phần đã
 * qua của clip trên timeline, như `on/N` của zoompan (clip có tay cầm chuyển cảnh: bản xuất tính cả tay cầm ⇒ lệch ≤ tay cầm/độ dài).
 * Trước đây khung xem bỏ qua Ken Burns hoàn toàn (bật/tắt không thấy gì đổi).
 */
export function kenBurnsXem(d: Pick<DuAn, 'chuoi'>, t: number): string | undefined {
  if (!d.chuoi.some((c) => c.chuyenDong)) return undefined;
  const dau = batDauClip(d.chuoi);
  let i = dau.length - 1;
  while (i > 0 && dau[i] > t + 1e-6) i -= 1;
  const c = d.chuoi[i];
  if (!c?.chuyenDong) return undefined;
  const dai = daiClip(c);
  const { z, fx, fy } = kenBurnsTai(c.chuyenDong, dai > 0 ? (t - dau[i]) / dai : 0);
  return `scale(${z.toFixed(5)}) translate(${(-fx * 100).toFixed(4)}%, ${(-fy * 100).toFixed(4)}%)`;
}

/** Tối viền + hạt phim xem trước bằng lớp CSS phủ. */
export function lopMauXem(d: DuAn): { toiVien: number; hat: number } {
  return { toiVien: d.mau.toiVien, hat: d.mau.hat };
}

/**
 * MCVUA — cách khung xem đặt <video> của góc multicam 2..4: mặc định (thiếu / 'cat-phu') cắt phủ giữa = `object-fit: cover`
 * như bản xuất (`scale…increase,crop`). 'giong-goc-1' theo `xuat.cachVua` như bản xuất (`locVua`): 'cat' = cover dời theo
 * reX/reY (vùng cắt `vungCat` bắt đầu ở (nguồn − vùng)·re), 'nen-mo' = vừa khung (contain) trên nền mờ của chính góc đó.
 */
export function kieuVuaGocXem(d: Pick<DuAn, 'multicam' | 'xuat'>): { objectFit: 'cover' | 'contain'; objectPosition: string; nenMo: boolean } {
  if (d.multicam?.vuaGoc !== 'giong-goc-1') return { objectFit: 'cover', objectPosition: '50% 50%', nenMo: false };
  if (d.xuat.cachVua === 'nen-mo') return { objectFit: 'contain', objectPosition: '50% 50%', nenMo: true };
  return { objectFit: 'cover', objectPosition: `${Math.round(d.xuat.reX * 1000) / 10}% ${Math.round(d.xuat.reY * 1000) / 10}%`, nenMo: false };
}
