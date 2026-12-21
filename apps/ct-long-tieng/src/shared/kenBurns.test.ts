/** KBMC — Ken Burns: công thức xem trước (`kenBurnsTai`) = zoompan của bản xuất; lệnh xuất áp lên góc multicam đúng ô. */
import { describe, expect, it } from 'vitest';
import { kenBurnsTai, locChuyenDong } from './hieuUng';
import { dungLenhXuat, type ThamSoXuat } from './lenhXuat';
import { kenBurnsXem } from '../renderer/dung/xemHieuUng';

/** Tính z/x/y của zoompan bằng chính biểu thức trong chuỗi lọc (thay on, iw, ih, zoom). */
function zoompanTai(loc: string, on: number, W: number, H: number) {
  const lay = (k: string) => new RegExp(`${k}='([^']+)'`).exec(loc)![1];
  const iw = W * 2; const ih = H * 2;
  const tinh = (e: string, zoom = 1) => Function('on', 'iw', 'ih', 'zoom', `return ${e};`)(on, iw, ih, zoom) as number;
  const z = tinh(lay('z'));
  return { z, fx: tinh(lay('x'), z) / iw, fy: tinh(lay('y'), z) / ih };
}

describe('Ken Burns — xem trước = bản xuất', () => {
  it.each(['zoom-vao', 'zoom-ra', 'lia-trai', 'lia-phai', 'lia-len', 'lia-xuong'])('%s: kenBurnsTai khớp biểu thức zoompan tại 4 mốc', (kieu) => {
    const loc = locChuyenDong(kieu, 1080, 1920, 20, 30);
    for (const on of [0, 150, 375, 599]) {
      const a = zoompanTai(loc, on, 1080, 1920);
      const b = kenBurnsTai(kieu, on / 600);
      expect(b.z).toBeCloseTo(a.z, 6);
      expect(b.fx).toBeCloseTo(a.fx, 6);
      expect(b.fy).toBeCloseTo(a.fy, 6);
    }
  });
  it('lech = 0 giữ nguyên chuỗi cũ; lech > 0 dời tiến độ', () => {
    expect(locChuyenDong('zoom-vao', 64, 64, 4, 30)).toContain("z='1+0.18*(on/120)'");
    expect(locChuyenDong('zoom-vao', 64, 64, 4, 30, 61)).toContain("z='1+0.18*((on+61)/120)'");
  });
  it('kenBurnsXem: theo clip đang phát, không Ken Burns ⇒ không transform', () => {
    const chuoi = [{ id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false }, { id: 'c2', nguon: '', a: 0, b: 10, amLuong: 1, tat: false, chuyenDong: 'zoom-vao' as const }];
    expect(kenBurnsXem({ chuoi }, 5)).toBeUndefined();
    expect(kenBurnsXem({ chuoi }, 15)).toBe('scale(1.09000) translate(-4.1284%, -4.1284%)');
    expect(kenBurnsXem({ chuoi: [chuoi[0]] }, 5)).toBeUndefined();
  });
});

describe('lệnh xuất: Ken Burns lên góc multicam', () => {
  const t: ThamSoXuat = {
    clip: [{ tep: '/a.mp4', a: 0, b: 20, coAm: true, amLuong: 1, vua: { kieu: 'gian' }, chuyenDong: 'zoom-vao' }],
    amPhu: [], rong: 1080, cao: 1920, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '1080p', ra: '/ra.mp4',
    videoPhu: [{ tep: '/b.mp4', a: 9.147, b: 11.63, batDau: 10.517, vua: 'phu', x: 0.5, y: 0.5, rong: 1, bo: 0, khoaMau: null, kb: { kieu: 'zoom-vao', clip: 0 } }],
  };
  it('ghim ô đầu (316) bằng fps:start_time, zoompan lệch 316 khung, cộng lại giờ', () => {
    const fc = dungLenhXuat(t).find((x) => x.includes('[vp0]'))!;
    const vp = fc.split(';').find((x) => x.endsWith('[vp0]'))!;
    expect(vp).toContain('fps=30:start_time=316/30');
    expect(vp).toContain("zoompan=z='1+0.18*((on+316)/600)'");
    expect(vp).toMatch(/,setpts=PTS\+316,format=yuva420p,tpad=stop_mode=clone:stop=2\[vp0\]$/);
  });
  it('video phủ thường (không kb) không đổi', () => {
    const fc = dungLenhXuat({ ...t, videoPhu: [{ ...t.videoPhu![0], kb: undefined }] }).find((x) => x.includes('[vp0]'))!;
    expect(fc).not.toContain('start_time');
    expect(fc.split(';').find((x) => x.endsWith('[vp0]'))).not.toContain('zoompan');
  });
});
