/**
 * MNBAMDUNG2112 — "Bám theo vật" của mặt nạ chạy bộ bám TS (`bamVatChay.ts`) thay Vision. Phần thuần: cỡ hiển thị (xoay
 * metadata như đường Vision cũ) và cỡ khung phân tích (cạnh dài 512). Độ chính xác bám: `src/shared/bamVat.test.ts`.
 */
import os from 'node:os';
import { describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({ app: { getAppPath: () => '', getPath: () => os.tmpdir(), isPackaged: false } }));

describe('bamVatChay — cỡ khung', async () => {
  const { coHienThi, coPhanTich, NGUONG_TIN_BAM } = await import('./bamVatChay');
  it('video quay dọc có rotation 90 ⇒ đổi rộng/cao như Vision cũ', () => {
    const log = 'Stream #0:0[0x1](und): Video: h264 (High), yuv420p, 1920x1080, 30 fps\n    displaymatrix: rotation of -90.00 degrees';
    expect(coHienThi(log)).toEqual({ rN: 1080, cN: 1920 });
    expect(coHienThi('Stream #0:0: Video: h264, yuv420p, 640x360 [SAR 1:1 DAR 16:9], 30 fps')).toEqual({ rN: 640, cN: 360 });
  });
  it('cạnh dài 512, số chẵn', () => {
    expect(coPhanTich(640, 360)).toEqual({ w: 512, h: 288 });
    expect(coPhanTich(1080, 1920)).toEqual({ w: 288, h: 512 });
  });
  it('ngưỡng mất dấu nơi gọi = ngưỡng tin phép đo của bộ bám', () => {
    expect(NGUONG_TIN_BAM).toBeGreaterThan(0);
    expect(NGUONG_TIN_BAM).toBeLessThan(0.3);
  });
});
