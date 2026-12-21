import { describe, expect, it } from 'vitest';
import { BoBamVat, NGUONG_DO } from './bamVat';

// Tái hiện bam.mp4 (bước C 21/12): 640×360, nền vân (công thức geq), ô đỏ 60×60 tâm (90+70t, 180+50·sin1.7t),
// cột xám che x 300–340 — dựng ở cỡ phân tích của app (cạnh dài 512 ⇒ ×0,8), 15 khung/s.
const S = 0.8; const W = 512; const H = 288; const FPS = 15;
const that = (t: number) => ({ x: 90 + 70 * t, y: 180 + 50 * Math.sin(1.7 * t) });

function khung(t: number, o: { cot?: boolean; vat?: 'do' | 'van'; sang?: number } = {}): Uint8Array {
  const k = new Uint8Array(W * H * 3);
  const p = that(t);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const X = (x + 0.5) / S; const Y = (y + 0.5) / S;
      let r = 128 + 60 * Math.sin(X / 9) * Math.cos(Y / 13);
      let g = 120 + 50 * Math.sin((X + Y) / 17);
      let b = 110 + 45 * Math.cos(X / 7) * Math.sin(Y / 11);
      if (Math.abs(X - p.x) < 30 && Math.abs(Y - p.y) < 30) {
        if ((o.vat ?? 'do') === 'do') { r = 208; g = 32; b = 32; } else {
          // Vật có vân riêng (ô cờ 10 px) trên nền vân — vật thường gặp hơn ô một màu.
          const c = (Math.floor((X - p.x + 30) / 10) + Math.floor((Y - p.y + 30) / 10)) % 2;
          r = c ? 240 : 30; g = c ? 220 : 40; b = c ? 60 : 160;
        }
        const s = o.sang ?? 1; r *= s; g *= s; b *= s;
      }
      if (o.cot !== false && X >= 300 && X < 340) { r = 128; g = 128; b = 128; }
      const i = (y * W + x) * 3; k[i] = Math.max(0, Math.min(255, r)); k[i + 1] = Math.max(0, Math.min(255, g)); k[i + 2] = Math.max(0, Math.min(255, b));
    }
  }
  return k;
}

/** Bám từ t0 tới t1; trả sai số (px nguồn 640×360) từng khung + có khung nào "đo được" khi bị cột che không. */
function chay(t0: number, t1: number, o: Parameters<typeof khung>[1] = {}, sangTheoT?: (t: number) => number) {
  const p0 = that(t0);
  const hop = { x: (p0.x - 38) * S, y: (p0.y - 38) * S, w: 76 * S, h: 76 * S };
  const bo = new BoBamVat(khung(t0, { ...o, ...(sangTheoT ? { sang: sangTheoT(t0) } : {}) }), W, H, hop);
  const c0 = bo.viTri;
  const sai: Array<{ t: number; px: number; tin: number; che: boolean; doDuoc: boolean }> = [];
  for (let i = 1; t0 + i / FPS <= t1 + 1e-9; i += 1) {
    const t = t0 + i / FPS;
    const m = bo.buoc(khung(t, { ...o, ...(sangTheoT ? { sang: sangTheoT(t) } : {}) }));
    const th = that(t);
    // So chuyển động TƯƠNG ĐỐI so với khung đầu — đúng cách nơi gọi dùng (khoá đầu = chỗ người đặt mặt nạ).
    sai.push({ t, px: Math.hypot((m.cx - c0.cx) / S - (th.x - p0.x), (m.cy - c0.cy) / S - (th.y - p0.y)), tin: m.tin, che: o.cot !== false && th.x + 30 > 300 && th.x - 30 < 340, doDuoc: m.doDuoc });
  }
  return { bo, sai };
}

describe('BoBamVat — bám vật (thay Vision, lỗi 21/12 "khung bám đứng yên")', () => {
  it('ô đỏ một màu trên nền vân, đi qua cột che: sai ≤ 3 px suốt đường đi (Vision: đứng yên, sai tới 42 px)', () => {
    const { bo, sai } = chay(0.5, 5.5);
    expect(bo.tachDuoc).toBe(true);
    const lon = Math.max(...sai.map((s) => s.px));
    const lucChe = sai.filter((s) => s.che);
    expect(lucChe.length).toBeGreaterThan(15);
    expect(lucChe.every((s) => s.doDuoc)).toBe(true);
    expect(Math.max(...lucChe.map((s) => s.px))).toBeLessThanOrEqual(3);
    expect(lon).toBeLessThanOrEqual(3);
  });

  it('bắt đầu ngay trước cột che (2,2 s — lượt Vision thứ hai cũng đứng yên): sai ≤ 3 px', () => {
    const { sai } = chay(2.2, 5.0);
    expect(Math.max(...sai.map((s) => s.px))).toBeLessThanOrEqual(3);
  });

  it('vật có vân riêng + sáng dần 30 %: sai ≤ 3 px', () => {
    const { sai } = chay(0.3, 4.5, { vat: 'van' }, (t) => 1 + 0.3 * Math.min(1, t / 4.5) - 0.15);
    expect(Math.max(...sai.map((s) => s.px))).toBeLessThanOrEqual(3);
  });

  it('vật biến mất hẳn ⇒ độ tin thấp, không bịa phép đo', () => {
    const p0 = that(1);
    const bo = new BoBamVat(khung(1), W, H, { x: (p0.x - 38) * S, y: (p0.y - 38) * S, w: 76 * S, h: 76 * S });
    bo.buoc(khung(1 + 1 / FPS));
    // Vật biến mất: dựng khung với vật nằm ngoài khung hình (chỉ còn nền + cột).
    const k = khung(-20);
    for (let i = 0; i < 6; i += 1) {
      const m = bo.buoc(k);
      expect(m.doDuoc).toBe(false);
      expect(m.tin).toBeLessThan(NGUONG_DO);
    }
  });

  it('hộp ngoài khung ⇒ báo lỗi rõ ràng', () => {
    expect(() => new BoBamVat(khung(1), W, H, { x: W + 5, y: 0, w: 20, h: 20 })).toThrow(/Hộp bám/);
  });
});
