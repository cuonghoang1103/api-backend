/**
 * Engine "Xoá & tái tạo nền" — phần thuần JS (không ffmpeg). Tái hiện lỗi đo 21/12 (script `thu-tai-tao-nen`, ca "lia"):
 * máy lia 2 px/khung, logo cố định ⇒ nửa vùng logo bị sọc + bậc gãy vì độ dời cộng dồn trôi vài px qua hàng chục khung
 * và `lapKhung` tin tuyệt đối vào độ dời đó.
 */
import { describe, expect, it } from 'vitest';
import { hopBao, lapKhung, tichLuyDich, uocLuongDich, type KhungXoa, type MatHop } from './taiTaoNen';

/** Nền vân liên tục (đánh giá được ở toạ độ lẻ) — giống ảnh nền của script thử. */
const nen = (x: number, y: number, c: number): number => {
  if (c === 0) return 128 + 60 * Math.sin(x / 9) * Math.cos(y / 13);
  if (c === 1) return 120 + 50 * Math.sin((x + y) / 17);
  return 110 + 45 * Math.cos(x / 7) * Math.sin(y / 11);
};
const xam = (x: number, y: number) => Math.round(0.3 * nen(x, y, 0) + 0.59 * nen(x, y, 1) + 0.11 * nen(x, y, 2));

describe('ước lượng dời + cộng dồn', () => {
  it('dời lẻ 1,42 px/khung trong 45 khung: sai số cộng dồn < 1 px (không trôi theo số khung)', () => {
    const w = 228; const h = 128; const buocDoi = 1.4222;
    const khung = (i: number) => { const a = new Uint8Array(w * h); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) a[y * w + x] = xam(x + i * buocDoi, y); return a; };
    const dich = [{ dx: 0, dy: 0, sai: 0 }];
    let truoc = khung(0);
    for (let i = 1; i < 45; i += 1) { const k = khung(i); dich.push(uocLuongDich(truoc, k, w, h)); truoc = k; }
    const { off } = tichLuyDich(dich);
    // Nội dung dời sang TRÁI (máy lia phải) ⇒ off âm.
    const sai = Math.abs(off[44][0] - -44 * buocDoi);
    console.log('[taiTaoNen] trôi cộng dồn sau 44 khung (px ảnh nhỏ):', sai.toFixed(3));
    expect(sai).toBeLessThan(1);
    expect(Math.abs(off[44][1])).toBeLessThan(0.5);
  });
});

describe('lapKhung — mượn nền từ khung khác', () => {
  const W = 200; const H = 100;
  const lap: MatHop = (() => { const m: MatHop = { x: 80, y: 40, w: 44, h: 24, m: new Uint8Array(44 * 24).fill(1) }; return m; })();
  const dung = (i: number, saiOff: number): KhungXoa => {
    const rgb = new Uint8Array(W * H * 3);
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) for (let c = 0; c < 3; c += 1) {
      const trong = x >= lap.x && x < lap.x + lap.w && y >= lap.y && y < lap.y + lap.h;
      rgb[(y * W + x) * 3 + c] = trong ? (c === 0 ? 230 : c === 1 ? 160 : 30) : Math.round(nen(x + 2 * i, y, c));
    }
    return { cua: { x: 0, y: 0, w: W, h: H }, rgb, lap, off: [-2 * i + saiOff * i, 0], canh: 0, bam: 'logo' };
  };
  const saiTB = (ds: KhungXoa[], iT: number, i: number) => {
    const r = lapKhung(ds, iT, W, H, 2);
    const hop = r.hop!;
    let s = 0; let n = 0;
    for (let y = lap.y; y < lap.y + lap.h; y += 1) for (let x = lap.x; x < lap.x + lap.w; x += 1) for (let c = 0; c < 3; c += 1) {
      s += Math.abs(r.rgba![((y - hop.y) * hop.w + (x - hop.x)) * 4 + c] - nen(x + 2 * i, y, c)); n += 1;
    }
    return { sai: s / n, tg: r.thoiGian, kg: r.khongGian };
  };
  it('độ dời đúng ⇒ lõi gần như khớp nền thật', () => {
    const ds = Array.from({ length: 41 }, (_, i) => dung(i, 0));
    expect(hopBao(lap)).toBeTruthy();
    const r = saiTB(ds, 20, 20);
    console.log('[taiTaoNen] độ dời đúng: sai TB lõi', r.sai.toFixed(2));
    expect(r.kg).toBe(0);
    expect(r.sai).toBeLessThan(2);
  });
  it('TÁI HIỆN: độ dời cộng dồn trôi 0,3 px/khung ⇒ vẫn phải khớp (tự khớp lại theo dải viền)', () => {
    const ds = Array.from({ length: 41 }, (_, i) => dung(i, 0.3));
    const r = saiTB(ds, 20, 20);
    console.log('[taiTaoNen] trôi 0,3 px/khung: sai TB lõi', r.sai.toFixed(2));
    expect(r.sai).toBeLessThan(2);
  });
});
