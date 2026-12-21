import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const css = fs.readFileSync(fileURLToPath(new URL('./ui048.css', import.meta.url)), 'utf8');
const styles = fs.readFileSync(fileURLToPath(new URL('./styles.css', import.meta.url)), 'utf8');

/** Bỏ chú thích, trả danh sách bộ chọn của mọi khối rule (kể cả trong @media). */
function boChon(nguon: string): string[] {
  const s = nguon.replace(/\/\*[\s\S]*?\*\//g, '');
  const ra: string[] = [];
  const re = /([^{}]+)\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const sel = m[1].trim();
    if (!sel || sel.startsWith('@')) continue;
    ra.push(...sel.split(',').map((x) => x.trim()));
  }
  return ra;
}

function doSang(hex: string): number {
  const v = hex.replace('#', '').match(/../g)!.map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
const tuongPhan = (a: string, b: string) => { const [x, y] = [doSang(a), doSang(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const bien = (nguon: string, ten: string) => nguon.match(new RegExp(`${ten}:\\s*(#[0-9a-fA-F]{6})`))?.[1];

describe('ui048.css — lớp giao diện 0.4.8', () => {
  it('UIDOC2112: hai bậc chữ nhỏ nhất ≥ 11 px trong lớp 0.4 (chữ phụ đọc được), styles.css gốc giữ nguyên', () => {
    const px = (ten: string) => Number(css.match(new RegExp(`html\\.ui-04 \\{[^}]*${ten}:\\s*([\\d.]+)px`))?.[1]);
    expect(px('--co-10')).toBeGreaterThanOrEqual(11);
    expect(px('--co-11')).toBeGreaterThanOrEqual(11.5);
    expect(styles).toMatch(/--co-10: 10\.5px/);
  });

  it('mọi rule nằm dưới html.ui-04 ⇒ tắt "Giao diện 0.4" là về y nguyên 0.3.1', () => {
    const ds = boChon(css);
    expect(ds.length).toBeGreaterThan(20);
    for (const s of ds) expect(s.startsWith('html.ui-04'), s).toBe(true);
  });

  it('nút chính: chữ trắng trên nền nhấn đạt AA (≥ 4,5:1) cả lúc thường, rê, bấm', () => {
    for (const t of ['--nut-chinh', '--nut-chinh-re', '--nut-chinh-bam']) {
      const mau = bien(css, t)!;
      expect(tuongPhan('#ffffff', mau), t).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('chữ mờ giao diện sáng đạt AA trên panel và giếng', () => {
    const chuMo = css.match(/data-theme='sang'\]\s*\{\s*--chu-mo:\s*(#[0-9a-fA-F]{6})/)![1];
    const sang = styles.slice(styles.indexOf(":root[data-theme='sang']"));
    for (const nen of [bien(sang, '--mat')!, bien(sang, '--nen-sau')!]) expect(tuongPhan(chuMo, nen)).toBeGreaterThanOrEqual(4.5);
  });
});
