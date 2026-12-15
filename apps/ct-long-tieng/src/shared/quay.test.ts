import { describe, expect, it } from 'vitest';
import { chuanHoaDuAn } from './duAn';
import { apDung } from './lenh';
import { dungLenhXuat, locMatNaTron, locVanhTron } from './lenhXuat';
import { chuanHoaBanGhi, chuanHoaVung, duAnBanQuay, giayVideo, lenhGhepCamera, lenhGhepChinh, tenBanQuay, viTriPip, vungPx } from './quay';

describe('quay — vùng cắt', () => {
  it('chuẩn hoá: kẹp trong khung, bỏ vùng quá nhỏ / phủ kín', () => {
    expect(chuanHoaVung([0.1, 0.2, 0.5, 0.5])).toEqual([0.1, 0.2, 0.5, 0.5]);
    expect(chuanHoaVung([0.8, 0.8, 0.5, 0.5])).toEqual([0.8, 0.8, 0.2, 0.2]);
    expect(chuanHoaVung([0, 0, 1, 1])).toBeNull();
    expect(chuanHoaVung([0.5, 0.5, 0.01, 0.4])).toBeNull();
    expect(chuanHoaVung('x')).toBeNull();
  });
  it('đổi sang px chẵn, không tràn khung', () => {
    expect(vungPx([0.25, 0.25, 0.5, 0.5], 1920, 1080)).toEqual({ x: 480, y: 270, rong: 960, cao: 540 });
    const v = vungPx([0.5, 0.5, 0.5, 0.5], 1921, 1081);
    expect(v.rong % 2).toBe(0);
    expect(v.x + v.rong).toBeLessThanOrEqual(1921);
    expect(v.y + v.cao).toBeLessThanOrEqual(1081);
  });
});

describe('quay — lệnh ghép', () => {
  const goc = { hinh: '/q/man-hinh.webm', rong: 1920, cao: 1080, mic: '/q/mic.webm', maHoa: 'h264_videotoolbox' as const, ra: '/m/a.mp4' };
  it('H.264 không cắt ⇒ chép nguyên hình, mic trễ ⇒ -itsoffset trước tệp mic', () => {
    const { args, saoChep } = lenhGhepChinh({ ...goc, mimeHinh: 'video/webm;codecs=h264', lechMic: 0.042, vung: null });
    expect(saoChep).toBe(true);
    expect(args.join(' ')).toContain('-itsoffset 0.042 -i /q/mic.webm');
    expect(args.join(' ')).toContain('-c:v copy');
    expect(args).not.toContain('-vf');
  });
  it('mic chạy trước ⇒ bỏ đầu mic bằng -ss; có vùng ⇒ crop + mã hoá lại', () => {
    const { args, saoChep } = lenhGhepChinh({ ...goc, mimeHinh: 'video/webm;codecs=h264', lechMic: -0.03, vung: [0.25, 0.25, 0.5, 0.5] });
    expect(saoChep).toBe(false);
    expect(args.join(' ')).toContain('-ss 0.030 -i /q/mic.webm');
    expect(args[args.indexOf('-vf') + 1]).toMatch(/^crop=960:540:480:270,fps=30/);
    expect(args).toContain('h264_videotoolbox');
  });
  it('VP9 ⇒ mã hoá lại; không mic ⇒ tiếng im + -shortest', () => {
    const { args, saoChep } = lenhGhepChinh({ ...goc, mic: null, mimeHinh: 'video/webm;codecs=vp9', lechMic: 0, vung: null, maHoa: 'libx264' });
    expect(saoChep).toBe(false);
    expect(args).toContain('libx264');
    expect(args.join(' ')).toContain('anullsrc');
    expect(args).toContain('-shortest');
  });
  it('camera H.264 ⇒ chép nguyên, không tiếng', () => {
    const a = lenhGhepCamera('/q/camera.webm', 'video/webm;codecs=h264', 'libx264', '/c/Camera.mp4');
    expect(a.join(' ')).toContain('-an -c:v copy');
  });
});

describe('quay — dự án của bản quay', () => {
  it('camera thành video phủ TRÒN góc dưới phải, tắt tiếng, bù lệch khởi động', () => {
    const d = duAnBanQuay({ dai: 60, rong: 1920, cao: 1080, camera: { mucId: 'Quay · camera', dai: 60.2, lech: -0.05 } });
    expect(d.chuoi).toHaveLength(1);
    const vp = d.videoPhu[0];
    expect(vp).toMatchObject({ id: 'camera', nguon: 'Quay · camera', vua: 'khung', hinh: 'tron', amLuong: 0, a: 0.05, batDau: 0 });
    expect(vp.vien).toEqual({ mau: '#ffffff', day: 6 });
    // Tròn nằm trọn trong khung, sát góc dưới phải.
    const r = (vp.rong * 1920) / 2;
    expect(vp.x * 1920 + r).toBeLessThanOrEqual(1920);
    expect(vp.y * 1080 + r).toBeLessThanOrEqual(1080);
    expect(vp.x).toBeGreaterThan(0.8);
    expect(vp.y).toBeGreaterThan(0.7);
    // Qua bộ chuẩn hoá của main (lưu dự án) vẫn còn nguyên hình tròn + viền.
    expect(chuanHoaDuAn(JSON.parse(JSON.stringify(d)), 60).videoPhu[0]).toMatchObject({ hinh: 'tron', vien: { mau: '#ffffff', day: 6 } });
  });
  it('camera vào muộn ⇒ batDau dương; không camera ⇒ không video phủ', () => {
    expect(duAnBanQuay({ dai: 10, rong: 16, cao: 9, camera: { mucId: 'c', dai: 10, lech: 0.08 } }).videoPhu[0]).toMatchObject({ a: 0, batDau: 0.08 });
    expect(duAnBanQuay({ dai: 10, rong: 16, cao: 9, camera: null }).videoPhu).toHaveLength(0);
  });
  it('khung dọc: tròn vẫn trong khung', () => {
    const p = viTriPip(1080, 1920);
    expect(p.y * 1920 + 0.1 * 1080).toBeLessThanOrEqual(1920);
  });
  it('lệnh suaVideoPhu bỏ được hình tròn / viền', () => {
    const d = duAnBanQuay({ dai: 10, rong: 16, cao: 9, camera: { mucId: 'c', dai: 10, lech: 0 } });
    const r = apDung(d, { loai: 'suaVideoPhu', id: 'camera', thayDoi: { hinh: null, vien: null } as never });
    expect(r.loi).toBeUndefined();
    expect(r.duAn.videoPhu[0].hinh).toBeUndefined();
    expect(r.duAn.videoPhu[0].vien).toBeUndefined();
  });
});

describe('quay — bản ghi + thời gian', () => {
  it('giây video trừ khoảng tạm dừng; đang tạm dừng ⇒ null', () => {
    expect(giayVideo(5000, [], null)).toBe(5);
    expect(giayVideo(9000, [[2000, 4000]], null)).toBe(7);
    expect(giayVideo(3000, [[2000, 4000]], null)).toBeNull();
    expect(giayVideo(6000, [], 5000)).toBeNull();
  });
  it('chuẩn hoá quay.json: bỏ rãnh lạ, kẹp độ lệch', () => {
    const b = chuanHoaBanGhi({ phien: 'ab12cd34ef567890', tieuDe: ' Bài 1 ', ranh: { manHinh: { mime: 'video/webm;codecs=h264', lech: 12.5, rong: 1920, cao: 1080 }, la: {} }, vung: [0, 0, 0.5, 0.5], tamDung: [[1, 2], [5, 3]] });
    expect(b?.tieuDe).toBe('Bài 1');
    expect(Object.keys(b!.ranh)).toEqual(['manHinh']);
    expect(b!.tamDung).toEqual([[1, 2]]);
    expect(chuanHoaBanGhi({ phien: '../x' })).toBeNull();
  });
  it('tên mặc định', () => { expect(tenBanQuay(new Date(2026, 11, 15, 21, 5))).toBe('Quay 15-12 21h05'); });
});

describe('xuất — video phủ tròn', () => {
  it('mặt nạ + vành là ảnh tĩnh một khung; chuỗi lọc có alphamerge + overlay vành', () => {
    expect(locMatNaTron(384, '[m]')).toMatch(/^color=c=white:s=384x384:r=1:d=1,format=gray,geq=/);
    expect(locVanhTron(384, '#ffffff', 6, '[r]')).toContain('color=c=0xffffff:s=384x384:r=1:d=1');
  });
});
void dungLenhXuat;

describe('máy nhắc chữ trong bản quay', () => {
  it('chuẩn hoá: bỏ mốc hỏng, giữ kịch bản; không kịch bản ⇒ null', async () => {
    const { chuanHoaNhacChuQuay, chuanHoaBanGhi } = await import('./quay');
    expect(chuanHoaNhacChuQuay({ kichBan: '  ', moc: [] })).toBeNull();
    const n = chuanHoaNhacChuQuay({ tieuDe: 'Bài 3', kichBan: 'Xin chào. Hôm nay học Docker.', moc: [{ cau: 0, chu: 'Xin chào.', giay: 0.504 }, { cau: -1, giay: 2 }, { cau: 1, chu: 'Hôm nay học Docker.', giay: 3.2 }, 'x'] });
    expect(n?.moc).toEqual([{ cau: 0, chu: 'Xin chào.', giay: 0.5 }, { cau: 1, chu: 'Hôm nay học Docker.', giay: 3.2 }]);
    const bg = chuanHoaBanGhi({ phien: 'abc', nhacChu: n });
    expect(bg?.nhacChu?.tieuDe).toBe('Bài 3');
    expect(chuanHoaBanGhi({ phien: 'abc' })?.nhacChu).toBeUndefined();
  });
});
