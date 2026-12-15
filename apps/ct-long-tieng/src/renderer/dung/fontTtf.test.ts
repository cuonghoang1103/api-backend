import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ttfSangTypeface } from './fontTtf';

describe('TTF ⇒ đường viền chữ cho chữ 3D', () => {
  const b = fs.readFileSync(path.join(__dirname, '../fonts/BeVietnamPro-Bold.ttf'));
  const f = ttfSangTypeface(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
  it('có glyph dựng sẵn cho chữ Việt có dấu (NFC), kèm đường viền', () => {
    for (const ch of 'ẾỆạữơđĐÂ'.normalize('NFC')) {
      expect(f.glyphs[ch], ch).toBeDefined();
      expect(f.glyphs[ch].o.startsWith('m ')).toBe(true);
      expect(f.glyphs[ch].ha).toBeGreaterThan(0);
    }
  });
  it('em = 100000/72 đơn vị ⇒ bề ngang chữ hợp lý', () => {
    expect(f.resolution).toBe(1000);
    expect(f.glyphs.A.ha).toBeGreaterThan(600);
    expect(f.glyphs.A.ha).toBeLessThan(1400);
  });
});
