import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GOI_AI, type GoiAi } from './congCu';
import { lenhCaiKhoa, loiPipDeHieu, moiTruongPip, tenTrongKhoa, TEP_PIP } from './khoaPip';

const GOC = path.join(__dirname, '../../resources/python-khoa');
const doc = (ten: string) => (fs.existsSync(path.join(GOC, ten)) ? fs.readFileSync(path.join(GOC, ten), 'utf8') : null);
const chuan = (x: string) => x.toLowerCase().replace(/_/g, '-');

describe('khoá gói Python (ghim phiên bản + sha256)', () => {
  it('mọi GoiAi có tệp khoá, chứa đủ gói khai trong GOI_AI (thêm gói mới ⇒ chạy scripts/khoa-pip.py)', () => {
    expect(doc(TEP_PIP)).toMatch(/^pip==/m);
    for (const goi of Object.keys(GOI_AI) as GoiAi[]) {
      const van = doc(`${goi}.txt`);
      expect(van, `thiếu resources/python-khoa/${goi}.txt`).not.toBeNull();
      const co = new Set([...tenTrongKhoa(van!), ...tenTrongKhoa(doc(`${goi}.nguon.txt`) ?? '')]);
      for (const p of GOI_AI[goi].pip) expect(co.has(chuan(p)), `${goi}: thiếu ${p}`).toBe(true);
    }
  });

  it('mỗi mục: tên==bản chính xác + ít nhất một --hash=sha256 64 hex; không có URL / git / -e', () => {
    for (const f of fs.readdirSync(GOC).filter((x) => x.endsWith('.txt'))) {
      const khoi = fs.readFileSync(path.join(GOC, f), 'utf8').split(/\n(?=\S)/).filter((k) => k.trim() && !k.startsWith('#'));
      expect(khoi.length, f).toBeGreaterThan(0);
      for (const k of khoi) {
        expect(k, f).toMatch(/^[A-Za-z0-9._-]+==[0-9][^\s;]*/);
        expect(k, f).toMatch(/--hash=sha256:[0-9a-f]{64}/);
        expect(k, f).not.toMatch(/git\+|https?:\/\/|^-e /);
      }
    }
  });

  it('roto: sam2 nằm ở phần mã nguồn, torch + setuptools ở phần wheel (dựng không cô lập)', () => {
    expect(tenTrongKhoa(doc('roto.nguon.txt')!)).toContain('sam2');
    const wheel = tenTrongKhoa(doc('roto.txt')!);
    for (const x of ['torch', 'setuptools', 'wheel', 'torchvision']) expect(wheel).toContain(x);
    expect(wheel).not.toContain('sam2');
  });

  it('lệnh cài: mọi bước --require-hashes --no-deps; wheel --only-binary; mã nguồn --no-build-isolation', () => {
    const l = lenhCaiKhoa({ pip: '/k/pip.txt', banDung: '/k/roto.txt', nguon: '/k/roto.nguon.txt' });
    expect(l).toHaveLength(3);
    for (const x of l) expect(x.slice(0, 3)).toEqual(['install', '--require-hashes', '--no-deps']);
    expect(l[1]).toContain(':all:');
    expect(l[2]).toContain('--no-build-isolation');
    expect(lenhCaiKhoa({ pip: 'a', banDung: 'b' })).toHaveLength(2);
  });

  it('log pip ⇒ câu tiếng Việt', () => {
    const sai = `ERROR: THESE PACKAGES DO NOT MATCH THE HASHES FROM THE REQUIREMENTS FILE. If you have updated the package versions, please update the hashes. Otherwise, examine the package contents carefully; someone may have tampered with them.
    pillow==12.0.0 from https://files.pythonhosted.org/packages/x/pillow-12.0.0-cp313-cp313-macosx_11_0_arm64.whl:
        Expected sha256 0000000000000000000000000000000000000000000000000000000000000000
             Got        1111111111111111111111111111111111111111111111111111111111111111`;
    expect(loiPipDeHieu(sai)).toMatch(/^Gói Python pillow tải về KHÔNG khớp mã sha256/);
    expect(loiPipDeHieu("WARNING: Retrying (Retry(total=4)) after connection broken by 'NewConnectionError(...)'")).toMatch(/Không có mạng/);
    expect(loiPipDeHieu('ERROR: Hashes are required in --require-hashes mode, but they are missing from some requirements.')).toMatch(/thiếu mã sha256/);
    expect(loiPipDeHieu('ERROR: Could not install packages due to an OSError: [Errno 28] No space left on device')).toMatch(/Ổ đĩa đầy/);
    expect(loiPipDeHieu('lỗi lạ')).toBeNull();
  });

  it('pip chạy trong userData: cwd, cache, pycache dưới userData; bỏ PIP_* / PYTHONPATH lạc từ môi trường ngoài', () => {
    const ud = '/Users/x/Library/Application Support/ct-long-tieng';
    const m = moiTruongPip(ud, `${ud}/python-ai`, { HOME: '/Users/x', PIP_TARGET: '/Applications/Foo.app/Contents', PIP_CACHE_DIR: '/Applications/X.app', PYTHONPATH: '/Applications/Y.app' });
    for (const p of [m.cwd, m.env.PIP_CACHE_DIR!]) {
      expect(p.startsWith(`${ud}/`)).toBe(true);
      expect(p).not.toMatch(/\.app(\/|$)|^\/Applications/);
    }
    expect(m.env.PIP_TARGET).toBeUndefined();
    expect(m.env.PYTHONPATH).toBeUndefined();
    expect(m.env.HOME).toBe('/Users/x');
    expect(m.env.PYTHONNOUSERSITE).toBe('1');
  });
});
