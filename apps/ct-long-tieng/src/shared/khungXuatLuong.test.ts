/**
 * KHUNG047 — khung bản xuất của clip ĐƯỜNG CONG tốc độ / có CHUYỂN CẢNH vào (và clip ngược sau khi đổi sang tệp J7 — cũng là
 * clip phát xuôi): mô hình `khungChuoi.ts › khungXuatO + luongKhungXuat + tuyLuong` (khung xem khi dừng, khung màu thật)
 * phải chọn ĐÚNG khung nguồn mà bản xuất THẬT hiện, ở MỌI ô khung (trừ ô đang trộn xfade — ở đó khung xuất là hình trộn).
 * Đo thật: nguồn thử 30 khung/s mang số khung (sọc nhị phân 10 bit), xuất bằng chính `dungLenhXuat` + ffmpeg-static.
 * Trước 0.4.7: các clip này đi đường cũ (giây nguồn của T) ⇒ lệch một khung ở phần lớn các ô; đường cong dài (bước ≥ 0,2 s)
 * còn bị concat làm hụt/thừa khung ở mỗi chỗ đổi tốc độ.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chayFf, chayLenhXuat } from '../main/doAm';
import type { Clip } from './duAn';
import { khungXuatO, luongKhungXuat, oDauXfade, tuyLuong } from './khungChuoi';
import { luongHinh, mepKhungXuat, mepLuong, oDauClip, uLuong, tLuong } from './khungXuat';
import { boTriClip, dungLenhXuat, type ClipXuat } from './lenhXuat';
import { buocToc, coDoiToc, daiDung, nguonTai } from './toc';
import { yeuCauTuKhoa, khoaJ7 } from './tepJ7';

const W = 320;
const H = 180;
const FPS = 30;
const DAI = 14;
let tm = '';
let nguon = '';

beforeAll(() => {
  tm = fs.mkdtempSync(path.join(os.tmpdir(), 'ctlt-khung047-'));
  nguon = path.join(tm, 'so.mp4');
  // Khung N mang số N: 10 dải dọc, dải b trắng khi bit b của N bằng 1.
  const r = chayFf(['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=black:s=${W}x${H}:r=${FPS}:d=${DAI}`,
    '-vf', "geq=lum='255*mod(floor(N/pow(2\\,floor(X*10/W)))\\,2)':cb=128:cr=128",
    '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv420p', '-g', '15', nguon]);
  if (r.ma !== 0) throw new Error(r.err);
}, 120_000);
afterAll(() => { if (tm) fs.rmSync(tm, { recursive: true, force: true }); });

function docSo(tep: string): number[] {
  const r = chayFf(['-v', 'error', '-i', tep, '-vf', 'format=gray', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], true);
  if (r.ma !== 0) throw new Error(r.err);
  const n = r.out.length / (W * H);
  const ra: number[] = [];
  for (let f = 0; f < n; f += 1) { let v = 0; for (let b = 0; b < 10; b += 1) { const x = Math.floor(((b + 0.5) * W) / 10); if (r.out[f * W * H + 90 * W + x] > 128) v |= 1 << b; } ra.push(v); }
  return ra;
}

/** Clip của dự án ⇒ ClipXuat (y như main › trinhDung). */
const cx = (c: Clip): ClipXuat => ({ tep: nguon, a: c.a, b: c.b, coAm: false, amLuong: 1, vua: { kieu: 'gian' }, thoiLuongNguon: DAI, ...(coDoiToc(c) ? { buoc: buocToc(c) } : {}), ...(c.chuyen ? { chuyen: c.chuyen } : {}) });
const clip = (a: number, b: number, them: Partial<Clip> = {}): Clip => ({ id: `c${a}`, nguon: '', a, b, amLuong: 1, tat: false, ...them }) as Clip;

function xuat(ten: string, ch: Clip[]): number[] {
  const ra = path.join(tm, `${ten}.mp4`);
  chayLenhXuat(dungLenhXuat({ clip: ch.map(cx), amPhu: [], rong: W, cao: H, fps: FPS, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra } as never));
  return docSo(ra);
}

/** Ô khung đang trộn xfade (khung xuất là hình trộn, không đọc được số). */
function oTron(ch: Clip[]): Set<number> {
  const bt = boTriClip(ch.map(cx));
  const s = new Set<number>();
  let dau = 0;
  bt.forEach((b, i) => {
    if (i > 0 && b.d > 0) for (let k = oDauXfade(dau - b.d / 2); k < oDauXfade(dau - b.d / 2) + Math.round(b.d * FPS); k += 1) s.add(k);
    dau += b.dai;
  });
  return s;
}

/** Khung nguồn mô hình chọn ở ô k (nguồn CFR 30: pts = n/30). */
function moHinh(ch: Clip[], k: number): number | null {
  const kx = khungXuatO(ch, (k + 0.5) / FPS);
  if (!kx) return null;
  const lk = luongKhungXuat(ch, kx, DAI);
  if (!lk) return null;
  const moc = Math.round(lk.goc * 1000) / 1000;
  const d0 = Math.ceil(moc * FPS - 1e-9) / FPS - moc;
  const tuy = tuyLuong(lk, d0);
  const mep = mepKhungXuat(lk.goc, 0, tuy);
  return Math.ceil(mep * FPS - 1e-6) - 1; // khung cuối có pts < mép
}
/** Cách cũ (trước 0.4.7) cho các clip này: giây nguồn của T, khung có pts ≤ giây đó. */
function cachCu(ch: Clip[], k: number): number {
  const T = (k + 0.5) / FPS;
  let s = 0;
  let i = 0;
  while (i + 1 < ch.length && T >= s + daiDung(ch[i])) { s += daiDung(ch[i]); i += 1; }
  return Math.floor(nguonTai(ch[i], T - s) * FPS + 1e-6);
}

const CA: Array<{ ten: string; ch: Clip[] }> = [
  { ten: 'đường cong hero 3 s (bước 0,25 s — trước đây concat)', ch: [clip(2, 5, { duongCong: 'hero' }), clip(7, 8.01)] },
  { ten: 'đường cong tự chỉnh 1,5 s (24 bước ngắn)', ch: [clip(0.5, 1.2), clip(1, 2.5, { diemToc: [[0, 0.5], [0.5, 2], [1, 0.7]] }), clip(9, 9.77)] },
  { ten: 'đường cong mốc lệch lưới (khung đầu sau mốc tua cách 0,02 s)', ch: [clip(0.3, 1.31), clip(2.017, 4.9, { duongCong: 'tang' }), clip(6.04, 6.9, { toc: 1.5, duongCong: 'nhay-ra' })] },
  { ten: 'chuyển cảnh vào clip tốc độ 1', ch: [clip(1, 3.01), clip(5.02, 7, { chuyen: { kieu: 'xfade:fade', dai: 0.4 } }), clip(8, 9.01)] },
  { ten: 'chuyển cảnh vào clip 2× rồi ra clip 0,5×', ch: [clip(1, 2.5), clip(4, 7.03, { toc: 2, chuyen: { kieu: 'xfade:wipeleft', dai: 0.5 } }), clip(9, 10.2, { toc: 0.5, chuyen: { kieu: 'xfade:fade', dai: 0.3 } })] },
  { ten: 'đường cong có chuyển cảnh vào + ra', ch: [clip(1, 2.27), clip(3, 6.1, { duongCong: 'montage', chuyen: { kieu: 'xfade:fade', dai: 0.6 } }), clip(8, 9, { chuyen: { kieu: 'xfade:fade', dai: 0.3 } })] },
];

describe('KHUNG047 — khung bản xuất THẬT của clip đường cong / có chuyển cảnh = mô hình', () => {
  for (const ca of CA) {
    it(ca.ten, () => {
      const so = xuat(ca.ten.replace(/[^a-z0-9]/gi, '_'), ca.ch);
      const tron = oTron(ca.ch);
      const tong = ca.ch.reduce((s, c) => s + daiDung(c), 0);
      expect(so.length).toBe(oDauClip(tong));
      let lechMoi = 0;
      let lechCu = 0;
      const sai: string[] = [];
      for (let k = 0; k < so.length; k += 1) {
        if (tron.has(k)) continue;
        const m = moHinh(ca.ch, k);
        expect(m, `ô ${k}: mô hình không áp được`).not.toBeNull();
        if (m !== so[k]) { lechMoi += 1; if (sai.length < 12) sai.push(`ô ${k}: xuất ${so[k]}, mô hình ${m}`); }
        if (cachCu(ca.ch, k) !== so[k]) lechCu += 1;
      }
      expect(lechMoi, sai.join(' · ')).toBe(0);
      // Cách cũ (giây nguồn của T) lệch ở clip có chuyển cảnh vào (luồng clip gồm tay cầm); với đường cong trên nguồn 30 fps đều
      // mốc tròn thì tình cờ trùng — lệch thật ở nguồn mà khung đầu sau mốc tua không nằm sát mốc (d0 ≠ 0, VFR).
      if (ca.ch.some((c, i) => i > 0 && c.chuyen)) expect(lechCu).toBeGreaterThan(0);
    }, 120_000);
  }
});

describe('KHUNG047 — luồng hình (hàm thuần)', () => {
  it('một đoạn / cả đầu vào / nhiều khúc: u ↔ T nghịch đảo nhau; mép khớp công thức KHUNG043 cho tốc độ không đổi', () => {
    const k = luongHinh([{ tu: 0, den: 1, v: 0.5 }, { tu: 1, den: 2.5, v: 2 }, { tu: 2.5, den: 3, v: 1 }], 3);
    expect(k.kieu).toBe('khuc');
    for (const T of [0, 0.3, 1, 1.7, 2.6, 2.99]) expect(tLuong(k, uLuong(k, T, 0), 0)).toBeCloseTo(T, 9);
    expect(luongHinh([{ tu: 0, den: 2, v: 1 }], 2)).toEqual({ kieu: 'tron' });
    const mot = luongHinh([{ tu: 0, den: 2, v: 2 }], 2);
    // KHUNG043: tốc độ v ⇒ mép = d0 + v(m + ½)/30; tốc độ 1 ⇒ (m + n0 + ½)/30.
    expect(mepLuong(mot, 7, 0.012)).toBeCloseTo(0.012 + (2 * 7.5) / 30, 9);
    expect(mepLuong({ kieu: 'tron' }, 7, 0.02)).toBeCloseTo((7 + 1 + 0.5) / 30, 9);
    // Đoạn rỗng (tay cầm 0) bị bỏ; tay cầm cùng tốc độ ⇒ nhiều khúc liền mạch.
    expect(luongHinh([{ tu: 0, den: 0, v: 2 }, { tu: 0, den: 2, v: 2 }], 2).kieu).toBe('mot');
  });

  it('khoá J7 ⇒ yêu cầu (ngược của khoaJ7, tên mục có "|")', () => {
    for (const y of [{ loai: 'nguoc' as const, nguon: '', ban: 'vi' as const, a: 1.5, b: 4.25 }, { loai: 'dong' as const, nguon: 'muc|la', ban: 'viGoc' as const, t: 2.033 }, { loai: 'nguoc' as const, nguon: 'abc', ban: 'viGoc' as const, a: 0, b: 12 }]) {
      expect(yeuCauTuKhoa(khoaJ7(y))).toEqual(y);
    }
    expect(yeuCauTuKhoa('xyz|vi|a|1')).toBeNull();
    expect(yeuCauTuKhoa('nguoc|vi|../x|1|2')).toBeNull();
  });

  it('clip ngược / đóng băng THÔ ⇒ null (phải đổi sang tệp J7 trước); lệnh xuất đường cong dài không còn concat hình', () => {
    expect(khungXuatO([clip(0, 2, { nguoc: { a: 0, b: 2 } })], 0.5)).toBeNull();
    expect(khungXuatO([clip(0, 0.1, { dongBang: 1 })], 0.5)).toBeNull();
    expect(khungXuatO([clip(2, 5, { duongCong: 'hero' })], 1)).toMatchObject({ i: 0, v: null });
    const lenh = dungLenhXuat({ clip: [cx(clip(2, 5, { duongCong: 'hero' }))], amPhu: [], rong: W, cao: H, fps: FPS, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: '/r.mp4' } as never).join(' ');
    expect(lenh).not.toMatch(/concat=n=\d+:v=1:a=0\[vt0\]/);
    expect(lenh).toMatch(/setpts='\(if\(lt\(T,/);
  });
});
