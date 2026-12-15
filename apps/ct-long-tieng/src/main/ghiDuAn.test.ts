import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ghiTepNguyenTu } from './ghiDuAn';

const thuMuc: string[] = [];
afterEach(() => { for (const d of thuMuc.splice(0)) fs.rmSync(d, { recursive: true, force: true }); });

describe('ghi dự án nguyên tử (CHEO)', () => {
  it('nhiều lần lưu CÙNG một mục chồng nhau: không lỗi, tệp cuối = lần gọi sau cùng, không sót tệp tạm', async () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cheo-ghi-'));
    thuMuc.push(d);
    const dich = path.join(d, 'du-an-chinh-sua.json');
    const lon = (i: number) => JSON.stringify({ lan: i, dem: 'x'.repeat(400_000 + i) });
    const kq = await Promise.allSettled(Array.from({ length: 8 }, (_, i) => ghiTepNguyenTu(dich, lon(i))));
    expect(kq.filter((r) => r.status === 'rejected')).toEqual([]);
    expect(JSON.parse(fs.readFileSync(dich, 'utf8')).lan).toBe(7);
    expect(fs.readdirSync(d)).toEqual(['du-an-chinh-sua.json']);
  });
  it('hai mục khác nhau ghi song song không chặn nhau và không lẫn nội dung', async () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cheo-ghi-'));
    thuMuc.push(d);
    fs.mkdirSync(path.join(d, 'A'));
    fs.mkdirSync(path.join(d, 'B'));
    await Promise.all([ghiTepNguyenTu(path.join(d, 'A', 'x.json'), '"A"'), ghiTepNguyenTu(path.join(d, 'B', 'x.json'), '"B"')]);
    expect(fs.readFileSync(path.join(d, 'A', 'x.json'), 'utf8')).toBe('"A"');
    expect(fs.readFileSync(path.join(d, 'B', 'x.json'), 'utf8')).toBe('"B"');
  });
});
