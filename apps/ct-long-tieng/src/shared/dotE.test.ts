import { describe, expect, it } from 'vitest';
import { dungLenhXuat, type ThamSoXuat } from './lenhXuat';
import { locMau, laMauMacDinh, MAU_MAC_DINH } from './hieuUng';
import { chuanHoaMau, duAnMoi } from './duAn';
import { apDung } from './lenh';
import { canhBaoDoDai, laNhanXuat, PRESET_XUAT } from './presetXuat';

const goc: ThamSoXuat = {
  clip: [{ tep: '/v/a.mp4', a: 0, b: 10, coAm: true, amLuong: 1, vua: { kieu: 'gian' } }],
  amPhu: [], rong: 1280, cao: 720, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: '/v/x.mp4.part',
};
const loc = (a: string[]) => a[a.indexOf('-filter_complex') + 1];

describe('đợt E — tiếng nói, chống rung, slow-mo', () => {
  it('làm rõ giọng nối sau khử ồn', () => {
    const l = loc(dungLenhXuat({ ...goc, xuLyAm: { khuNhieu: true, giamNhacKhiNoi: false, lufs: null, lamRoGiong: true } }));
    expect(l).toContain('[acn]highpass=f=80');
    expect(l).toContain('speechnorm');
  });
  it('chống rung + nội suy chỉ khi chậm', () => {
    const l = loc(dungLenhXuat({ ...goc, clip: [{ ...goc.clip[0], onDinh: true, noiSuy: true, buoc: [{ a: 0, b: 10, v: 0.5 }] }] }));
    expect(l).toContain('deshake');
    // ffmpeg từ chối rx/ry không chia hết cho 16 ("rx must be a multiple of 16") ⇒ cả bản xuất thất bại.
    const m = /deshake=rx=(\d+):ry=(\d+)/.exec(l);
    expect(m).not.toBeNull();
    expect(Number(m![1]) % 16).toBe(0);
    expect(Number(m![2]) % 16).toBe(0);
    expect(l).toContain('minterpolate=fps=30');
    const l2 = loc(dungLenhXuat({ ...goc, clip: [{ ...goc.clip[0], noiSuy: true }] }));
    expect(l2).not.toContain('minterpolate');
  });
  it('lệnh suaClip bật/tắt onDinh, datAmThanh lamRoGiong', () => {
    let d = duAnMoi(10);
    d = apDung(d, { loai: 'suaClip', id: 'c1', onDinh: true, noiSuy: true }, 10).duAn;
    expect(d.chuoi[0].onDinh).toBe(true);
    d = apDung(d, { loai: 'suaClip', id: 'c1', onDinh: false }, 10).duAn;
    expect(d.chuoi[0].onDinh).toBeUndefined();
    d = apDung(d, { loai: 'datAmThanh', lamRoGiong: true }, 10).duAn;
    expect(d.amThanh.lamRoGiong).toBe(true);
  });
});

describe('màu nâng cao', () => {
  it('chuẩn hoá + bộ lọc', () => {
    const m = chuanHoaMau({ ...MAU_MAC_DINH, banhXe: { toi: [-0.2, 0, 0.4], trung: [0, 0, 0], sang: [9, 0, 0] }, duongCong: [[1, 1], [0, 0], [0.5, 0.6]], hsl: { do: { sac: 5, bao: -0.2, sang: 0 }, la: { sac: 1 } }, lamMin: 0.5 });
    expect(m.banhXe?.sang).toEqual([1, 0, 0]);
    expect(m.duongCong).toEqual([[0, 0], [0.5, 0.6], [1, 1]]);
    expect(Object.keys(m.hsl ?? {})).toEqual(['do']);
    expect(laMauMacDinh(m)).toBe(false);
    const l = locMau(m, null, '[a]', '[b]').join(';');
    expect(l).toContain('colorbalance=rs=-0.1');
    expect(l).toContain("curves=master='0/0 0.5/0.6 1/1'");
    expect(l).toContain('huesaturation=hue=5');
    expect(l).toContain('bilateral');
  });
  it('mặc định không ghi trường mới', () => {
    const m = chuanHoaMau({ ...MAU_MAC_DINH, duongCong: [[0, 0], [1, 1]], lamMin: 0 });
    expect(m.duongCong).toBeUndefined();
    expect(laMauMacDinh(m)).toBe(true);
  });
});

describe('preset xuất', () => {
  it('nhãn hợp lệ + cảnh báo độ dài', () => {
    for (const p of Object.values(PRESET_XUAT)) expect(laNhanXuat(p.nhan)).toBe(true);
    expect(laNhanXuat('../x')).toBe(false);
    expect(canhBaoDoDai('reels', 200)).toMatch(/180/);
    expect(canhBaoDoDai('youtube', 200)).toBeNull();
  });
});
