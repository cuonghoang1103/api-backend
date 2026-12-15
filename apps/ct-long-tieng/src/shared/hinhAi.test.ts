import { describe, expect, it } from 'vitest';
import { chuanHoaDuAn, duAnMoi } from './duAn';
import { lamMuotVet, rungVet, rutGonVet, vetThanhKhoa, type MauBam } from './hinhAi';
import { apDung } from './lenh';
import { dungLenhXuat } from './lenhXuat';
import { DANH_SACH_MO_HINH } from './moHinh';
import { chuanHoaNet, locNet, mucKhuCuaSieuNet } from './netClip';

/** Vệt mặt đi ngang đều + nhiễu ±0,004 cố định (giả ngẫu nhiên, lặp lại được). */
function vetNhieu(n = 60): MauBam[] {
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  return Array.from({ length: n }, (_, i) => ({ t: i / 15, x: 0.3 + (0.4 * i) / (n - 1) + r() * 0.008, y: 0.4 + r() * 0.008, s: 0.1 * (1 + i / (n - 1)) * (1 + r() * 0.04), g: (20 * i) / (n - 1) + r() * 3 }));
}

describe('K3 — lọc làm nét / khử nhiễu', () => {
  it('chuẩn hoá: kẹp 0..1, bỏ giá trị rỗng, mặc định không có trường net', () => {
    expect(chuanHoaNet(undefined)).toBeUndefined();
    expect(chuanHoaNet({ khuNhieu: 0, lamNet: 0 })).toBeUndefined();
    expect(chuanHoaNet({ khuNhieu: 3, lamNet: -1, sieuNet: 'x' })).toEqual({ khuNhieu: 1 });
    expect(chuanHoaNet({ lamNet: 0.4, sieuNet: true })).toEqual({ lamNet: 0.4, sieuNet: true });
  });
  it('chuỗi lọc: nlmeans thuần không gian + cas; đọc tệp siêu nét thì bỏ nlmeans (mô hình đã khử)', () => {
    expect(locNet(undefined)).toBe('');
    expect(locNet({ khuNhieu: 0.5, lamNet: 0.4 })).toBe('nlmeans=s=4:p=3:r=5,cas=strength=0.4');
    expect(locNet({ khuNhieu: 0.5, lamNet: 0.4, sieuNet: true }, true)).toBe('cas=strength=0.4');
    expect(locNet({ khuNhieu: 0.5, sieuNet: true }, true)).toBe('');
    expect(mucKhuCuaSieuNet({ sieuNet: true })).toBe(0.25);
    expect(mucKhuCuaSieuNet({ sieuNet: true, khuNhieu: 0.6 })).toBe(0.5);
  });
  it('lệnh datNet ghi vào clip, tắt hết thì gỡ trường; dự án cũ không có net vẫn mở được', () => {
    const d = chuanHoaDuAn({ ...duAnMoi(10), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 5 }, { id: 'c2', nguon: '', a: 5, b: 10 }] });
    expect(d.chuoi[0].net).toBeUndefined();
    const r = apDung(d, { loai: 'datNet', id: 'c1', khuNhieu: 0.6, lamNet: 0.4 });
    expect(r.loi).toBeUndefined();
    expect(r.duAn.chuoi[0].net).toEqual({ khuNhieu: 0.6, lamNet: 0.4 });
    expect(r.duAn.chuoi[1].net).toBeUndefined();
    expect(chuanHoaDuAn(JSON.parse(JSON.stringify(r.duAn))).chuoi[0].net).toEqual({ khuNhieu: 0.6, lamNet: 0.4 });
    const tat = apDung(r.duAn, { loai: 'datNet', id: 'c1', khuNhieu: 0, lamNet: null });
    expect('net' in tat.duAn.chuoi[0]).toBe(false);
    expect(apDung(d, { loai: 'datNet', id: 'la', lamNet: 1 }).loi).toMatch(/Không có clip/);
    expect(apDung(d, { loai: 'datNet' }).loi).toBeTruthy();
    expect(apDung(d, { loai: 'datNet', sieuNet: true }).duAn.chuoi.every((c) => c.net?.sieuNet)).toBe(true);
  });
  it('bản xuất: lọc net đứng TRƯỚC khâu vừa khung của đúng clip đó, clip khác không đổi', () => {
    const coSo = { amPhu: [], rong: 1920, cao: 1080, fps: 30, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '1080p', ra: '/tmp/ra.mp4' } as unknown as Parameters<typeof dungLenhXuat>[0];
    const clip = (net?: string) => ({ tep: '/a.mp4', a: 0, b: 2, coTieng: false, amLuong: 1, vua: { kieu: 'gian' as const }, ...(net ? { net } : {}) });
    const lenh = (ds: unknown[]) => { const a = dungLenhXuat({ ...coSo, clip: ds } as Parameters<typeof dungLenhXuat>[0]); return a[a.indexOf('-filter_complex') + 1]; };
    const co = lenh([clip('nlmeans=s=4:p=3:r=5,cas=strength=0.4'), clip()]);
    expect(co).toContain('[0:v]nlmeans=s=4:p=3:r=5,cas=strength=0.4[vnet0]');
    expect(co).toContain('[vnet0]');
    expect(co).not.toContain('[vnet1]');
    expect(lenh([clip(), clip()])).not.toContain('vnet');
  });
});

describe('K3 — vệt bám ⇒ khoá của lớp', () => {
  it('làm mượt giảm rung ít nhất 3 lần mà không dời quỹ đạo', () => {
    const v = vetNhieu();
    const m = lamMuotVet(v, 0.3);
    expect(rungVet(m, 1920, 1080)).toBeLessThan(rungVet(v, 1920, 1080) / 3);
    const lech = Math.max(...m.map((p, i) => Math.abs(p.x - (0.3 + (0.4 * i) / (v.length - 1)))));
    expect(lech).toBeLessThan(0.006);
  });
  it('rút gọn: đường thẳng còn 2 khoá, giữ đầu cuối', () => {
    const th = Array.from({ length: 50 }, (_, i) => ({ t: i / 15, x: 0.2 + i * 0.01, y: 0.5 }));
    const r = rutGonVet(th);
    expect(r).toHaveLength(2);
    expect(r[0].t).toBe(0);
    expect(r[1].t).toBeCloseTo(49 / 15);
  });
  it('lớp giữ độ lệch với mặt, to gấp đôi khi mặt to gấp đôi, xoay theo góc mặt', () => {
    const v = vetNhieu();
    const { khoa, rungTruoc, rungSau } = vetThanhKhoa(v, { x0: 0.3, y0: 0.25, tiLeKhung: 16 / 9, coGian: true, xoay: true, xoayLop: 0, muot: 0.5 });
    expect(rungSau).toBeLessThan(rungTruoc);
    expect(khoa.length).toBeGreaterThanOrEqual(2);
    expect(khoa.length).toBeLessThanOrEqual(90);
    const d = khoa[0];
    const c = khoa[khoa.length - 1];
    expect(d.x).toBeCloseTo(0.3, 1);
    expect(d.y).toBeCloseTo(0.25, 1);
    expect(d.tiLe ?? 1).toBeCloseTo(1, 1);
    expect(c.tiLe!).toBeGreaterThan(1.7);
    expect(c.tiLe!).toBeLessThan(2.3);
    expect(c.xoay!).toBeGreaterThan(14);
    expect(c.xoay!).toBeLessThan(26);
    // Lớp ở TRÊN mặt 0,15 khung; mặt to gấp đôi + nghiêng 20° ⇒ lệch dài gấp đôi và quay theo (sang phải vì xoay thuận kim).
    expect(c.y).toBeLessThan(0.4 - 0.2);
    expect(c.x).toBeGreaterThan(0.7);
  });
  it('lệnh datVetBam: t giây DỰNG ⇒ giây lớp, khoá ngoài lớp bị bỏ, ⌘Z là một bước của lớp lệnh', () => {
    const d0 = apDung(duAnMoi(20), { loai: 'themChu', noiDung: 'DOCKER', batDau: 2, ketThuc: 6 });
    const id = d0.duAn.lop[0].id;
    const r = apDung(d0.duAn, { loai: 'datVetBam', id, khoa: [{ t: 1, x: 0, y: 0 }, { t: 2, x: 0.2, y: 0.3, tiLe: 1, xoay: 0 }, { t: 4, x: 0.5, y: 0.4, tiLe: 1.5, xoay: 10 }, { t: 6, x: 0.6, y: 0.5 }] });
    expect(r.loi).toBeUndefined();
    const k = r.duAn.lop[0].khoa!;
    expect(k.map((x) => x.t)).toEqual([0, 2, 4]);
    expect(k[1]).toMatchObject({ x: 0.5, y: 0.4, tiLe: 1.5, xoay: 10 });
    expect(apDung(d0.duAn, { loai: 'datVetBam', id, khoa: [{ t: 30, x: 0, y: 0 }, { t: 31, x: 0, y: 0 }] }).loi).toMatch(/giây DỰNG/);
    expect(apDung(d0.duAn, { loai: 'datVetBam', id: 'la', khoa: [] }).loi).toMatch(/Không có lớp/);
  });
});

describe('K3 — đăng ký model', () => {
  it('Real-ESRGAN: giấy phép rõ, sha256 + số byte đủ, tải từ máy chủ cho phép', () => {
    const m = DANH_SACH_MO_HINH.find((x) => x.id === 'real-esrgan-general-x4v3')!;
    expect(m).toBeTruthy();
    expect(JSON.stringify(m)).toMatch(/BSD-3-Clause/);
    expect(JSON.stringify(m).match(/[0-9a-f]{64}/g)).toHaveLength(2);
    expect(JSON.stringify(m)).toContain('https://github.com/xinntao/Real-ESRGAN/releases/download/');
  });
});
