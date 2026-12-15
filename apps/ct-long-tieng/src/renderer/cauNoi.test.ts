/** Giữ luật của lớp cầu (`cauNoi.ts`): renderer không chạm Electron/Node, giao thức tệp chỉ khai một chỗ. */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cau, urlKho } from './cauNoi';

const GOC = __dirname;
function tepMa(thu: string): string[] {
  return readdirSync(thu, { withFileTypes: true }).flatMap((e) => {
    const p = join(thu, e.name);
    if (e.isDirectory()) return tepMa(p);
    return /\.(ts|tsx)$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [p] : [];
  });
}
/** Bỏ dòng chú thích — chỉ xét mã chạy. */
const dongMa = (s: string) => s.split('\n').filter((d) => !/^\s*(\/\/|\*|\/\*)/.test(d));

describe('lớp cầu native của renderer', () => {
  const tep = tepMa(GOC).map((p) => ({ ten: relative(GOC, p), ma: dongMa(readFileSync(p, 'utf8')) }));

  it('không tệp renderer nào import Electron / module Node / require', () => {
    const cam = /from ['"](electron|node:[\w/]+|fs|path|os|child_process|crypto|url)['"]|\brequire\(|\bprocess\.(env|platform|versions)/;
    const vi = tep.flatMap((t) => t.ma.filter((d) => cam.test(d)).map((d) => `${t.ten}: ${d.trim()}`));
    expect(vi).toEqual([]);
  });

  it('giao thức ctlt-media:// chỉ khai ở cauNoi.ts', () => {
    const vi = tep.filter((t) => t.ten !== 'cauNoi.ts' && t.ma.some((d) => d.includes('ctlt-media://'))).map((t) => t.ten);
    expect(vi).toEqual([]);
  });

  it('không ai gán đè window.ctlt trong renderer', () => {
    const vi = tep.flatMap((t) => t.ma.filter((d) => /window\.ctlt\s*=[^=]/.test(d)).map((d) => `${t.ten}: ${d.trim()}`));
    expect(vi).toEqual([]);
  });

  it('urlKho mã hoá từng đoạn; cau() báo rõ khi thiếu cầu', () => {
    expect(urlKho('nhạc nền/a b.mp3')).toBe('ctlt-media://kho/nh%E1%BA%A1c%20n%E1%BB%81n/a%20b.mp3');
    expect(() => cau()).toThrow(/cầu native/);
  });
});
