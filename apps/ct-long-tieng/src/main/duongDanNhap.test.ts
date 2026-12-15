import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { kiemDuongDanNhap, kiemDuongDanTho } from './duongDanNhap';

const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'l4a-ddn-'));
fs.writeFileSync(path.join(goc, 'logo.png'), 'x');
fs.mkdirSync(path.join(goc, '.an'));
fs.writeFileSync(path.join(goc, '.an', 'bi-mat.png'), 'x');
fs.symlinkSync(path.join(goc, '.an', 'bi-mat.png'), path.join(goc, 'loi-tat.png'));
afterAll(() => fs.rmSync(goc, { recursive: true, force: true }));

describe('kiemDuongDanTho', () => {
  it('nhận đường dẫn tuyệt đối, ~/ và file://', () => {
    expect(kiemDuongDanTho('/Users/a/Desktop/logo.png', '/Users/a')).toEqual({ p: '/Users/a/Desktop/logo.png' });
    expect(kiemDuongDanTho('~/Desktop/logo.png', '/Users/a')).toEqual({ p: '/Users/a/Desktop/logo.png' });
    expect(kiemDuongDanTho('file:///Users/a/Desktop/l%C3%B4g%C3%B4.png', '/Users/a')).toEqual({ p: '/Users/a/Desktop/lôgô.png' });
  });
  it('chặn tương đối, rỗng, ký tự điều khiển, thư mục ẩn (kể cả lách bằng ..)', () => {
    for (const x of ['logo.png', './logo.png', '', null, 3, '/a/b\n.png', '~/.ssh/id_rsa', '/Users/a/.config/x.png', '/Users/a/Desktop/../.claude/x.png']) {
      expect('loi' in kiemDuongDanTho(x, '/Users/a'), String(x)).toBe(true);
    }
  });
});

describe('kiemDuongDanNhap', () => {
  it('tệp thật ⇒ trả đường dẫn đã giải symlink', async () => {
    const r = await kiemDuongDanNhap(path.join(goc, 'logo.png'));
    expect('p' in r && r.p.endsWith('logo.png')).toBe(true);
  });
  it('không có tệp / là thư mục / symlink trỏ vào thư mục ẩn ⇒ lỗi', async () => {
    expect('loi' in (await kiemDuongDanNhap(path.join(goc, 'khong-co.png')))).toBe(true);
    expect('loi' in (await kiemDuongDanNhap(goc))).toBe(true);
    expect('loi' in (await kiemDuongDanNhap(path.join(goc, 'loi-tat.png')))).toBe(true);
  });
});
