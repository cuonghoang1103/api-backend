/**
 * MCVUA (21/12/2026) — tuỳ chọn "Góc phụ: cắt phủ / giống góc 1" của multicam. Mặc định (thiếu trường) = cắt phủ như mọi
 * bản trước; dự án cũ mở/lưu KHÔNG tự thêm trường; multicam mới tạo cũng không ghi trường. CHUYENGOC — lớp màu chuyển cảnh
 * phủ lên góc multicam trong lệnh xuất + cảnh báo kiểu khác.
 */
import { describe, expect, it } from 'vitest';
import { chuanHoaDuAn, duAnMoi, type DuAn } from './duAn';
import { apDung, ghiLichSu, hoanTac, lamLai, lichSuMoi } from './lenh';
import { chuyenBiGocChe, chuyenPhuDuocGoc } from './multicam';
import { dungLenhXuat, locVideoPhu, type ThamSoXuat } from './lenhXuat';
import { kieuVuaGocXem } from '../renderer/dung/xemHieuUng';

function duAnMc(): DuAn {
  const r = apDung(duAnMoi(60), { loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'goc-b', lech: 2, toc: 1, dai: 80 }] });
  expect(r.loi).toBeUndefined();
  return r.duAn;
}

describe('MCVUA — tương thích dự án', () => {
  it('multicam mới tạo KHÔNG ghi vuaGoc (mặc định cắt phủ)', () => {
    const d = duAnMc();
    expect('vuaGoc' in d.multicam!).toBe(false);
    expect(JSON.stringify(d)).not.toContain('vuaGoc');
  });
  it('dự án cũ (không có trường) mở → lưu → mở: không tự thêm trường, JSON không đổi', () => {
    const cu = JSON.parse(JSON.stringify(duAnMc()));
    const mo1 = chuanHoaDuAn(cu, 60);
    expect('vuaGoc' in mo1.multicam!).toBe(false);
    const luu = JSON.stringify(mo1);
    const mo2 = chuanHoaDuAn(JSON.parse(luu), 60);
    expect(JSON.stringify(mo2)).toBe(luu);
    expect(luu).not.toContain('vuaGoc');
  });
  it('datVuaGocMulticam: đặt / giữ qua lưu-mở / undo-redo; cùng giá trị = không đổi; rác bị từ chối', () => {
    const d = duAnMc();
    expect(apDung(d, { loai: 'datVuaGocMulticam', vua: 'cat-phu' }).duAn).toBe(d);
    expect(apDung(d, { loai: 'datVuaGocMulticam', vua: 'xx' as never }).loi).toBeTruthy();
    expect(apDung(duAnMoi(60), { loai: 'datVuaGocMulticam', vua: 'giong-goc-1' }).loi).toBeTruthy();
    let ls = lichSuMoi(d);
    ls = ghiLichSu(ls, apDung(ls.hienTai, { loai: 'datVuaGocMulticam', vua: 'giong-goc-1' }).duAn, null, 1);
    expect(ls.hienTai.multicam?.vuaGoc).toBe('giong-goc-1');
    const mo = chuanHoaDuAn(JSON.parse(JSON.stringify(ls.hienTai)), 60);
    expect(mo.multicam?.vuaGoc).toBe('giong-goc-1');
    ls = hoanTac(ls);
    expect('vuaGoc' in ls.hienTai.multicam!).toBe(false);
    ls = lamLai(ls);
    expect(ls.hienTai.multicam?.vuaGoc).toBe('giong-goc-1');
    // "Cập nhật multicam" (taoMulticam lần nữa) giữ lựa chọn.
    const cn = apDung(ls.hienTai, { loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'goc-b', lech: 2.1 }], giuCat: true }).duAn;
    expect(cn.multicam?.vuaGoc).toBe('giong-goc-1');
    // Giá trị lạ trong tệp ⇒ bỏ (về mặc định), không giữ rác.
    const rac = chuanHoaDuAn({ ...JSON.parse(JSON.stringify(d)), multicam: { ...d.multicam, vuaGoc: 'rac' } }, 60);
    expect('vuaGoc' in rac.multicam!).toBe(false);
  });
  it('khung xem: thiếu / cat-phu = cover giữa; giống góc 1 theo cachVua + reX/reY', () => {
    const d = duAnMc();
    expect(kieuVuaGocXem(d)).toEqual({ objectFit: 'cover', objectPosition: '50% 50%', nenMo: false });
    const g = { ...d, multicam: { ...d.multicam!, vuaGoc: 'giong-goc-1' as const } };
    expect(kieuVuaGocXem({ ...g, xuat: { ...g.xuat, cachVua: 'cat', reX: 0, reY: 0.25 } })).toEqual({ objectFit: 'cover', objectPosition: '0% 25%', nenMo: false });
    expect(kieuVuaGocXem({ ...g, xuat: { ...g.xuat, cachVua: 'nen-mo' } })).toEqual({ objectFit: 'contain', objectPosition: '50% 50%', nenMo: true });
  });
});

const vpGoc = (batDau: number, dai: number, them: Partial<NonNullable<ThamSoXuat['videoPhu']>[number]> = {}) =>
  ({ tep: '/g2.mp4', a: batDau, b: batDau + dai, batDau, vua: 'phu' as const, x: 0.5, y: 0.5, rong: 1, bo: 0, khoaMau: null, ...them });

function lenh(chuyen: string | null, videoPhu: NonNullable<ThamSoXuat['videoPhu']>): string {
  const t: ThamSoXuat = {
    clip: [{ tep: '/a.mp4', a: 0, b: 10, coAm: false, amLuong: 1, vua: { kieu: 'gian' } }, { tep: '/a.mp4', a: 10, b: 20, coAm: false, amLuong: 1, vua: { kieu: 'gian' }, ...(chuyen ? { chuyen: { kieu: chuyen, dai: 1 } } : {}) }],
    amPhu: [], rong: 1080, cao: 1920, fps: 30, coTieng: false, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '1080p', ra: '/ra.mp4', videoPhu,
  };
  const a = dungLenhXuat(t);
  return a[a.indexOf('-filter_complex') + 1];
}

describe('CHUYENGOC — lệnh xuất', () => {
  it('Qua đen dưới góc multicam ⇒ lớp màu đen chỉ trong phần cửa góc hiện, SAU góc và TRƯỚC video phủ người dùng', () => {
    const fc = lenh('den', [vpGoc(9, 3, { goc: true }), { ...vpGoc(5, 10), vua: 'khung', rong: 0.4 }]);
    expect(fc).toContain('color=c=black:s=2x2:r=30:d=1');
    expect(fc).toContain('setpts=PTS+9.5/TB[cgm0]');
    expect(fc).toContain("[vpo0][cgm0]overlay=0:0:eof_action=pass:format=auto:enable='gte(t,9.4995)*lt(t,10.4995)'[cgo0]");
    expect(fc.indexOf('[cgo0]')).toBeLessThan(fc.indexOf('[vpo1]'));
    expect(fc).toMatch(/\[cgo0\]\[vp1\]overlay/);
  });
  it('góc chỉ phủ nửa sau cửa ⇒ lớp màu chỉ ở nửa đó; Chớp trắng ⇒ trắng', () => {
    const fc = lenh('flash', [vpGoc(10, 3, { goc: true })]);
    expect(fc).toContain('color=c=white:');
    expect(fc).toContain("enable='gte(t,9.9995)*lt(t,10.4995)'[cgo0]");
  });
  it('không đổi lệnh khi: kiểu khác (Mờ chéo), góc không chạm cửa, video phủ thường (không goc)', () => {
    expect(lenh('mo', [vpGoc(9, 3, { goc: true })])).not.toContain('[cgm');
    expect(lenh('den', [vpGoc(12, 3, { goc: true })])).not.toContain('[cgm');
    expect(lenh('den', [vpGoc(9, 3)])).not.toContain('[cgm');
    expect(lenh(null, [vpGoc(9, 3, { goc: true })])).not.toContain('[cgm');
  });
  it('cảnh báo UI: chỗ nối có chuyển cảnh dưới góc 2..4', () => {
    const d0 = duAnMc();
    const cat = apDung(d0, { loai: 'catTai', t: 20 }).duAn;
    const idSau = cat.chuoi[1].id;
    const coChuyen = apDung(cat, { loai: 'suaClip', id: idSau, chuyen: { kieu: 'mo', dai: 1 } }).duAn;
    expect(chuyenBiGocChe(coChuyen, 1)).toBe(false); // cả bài góc 1
    const goc2 = apDung(coChuyen, { loai: 'chuyenGoc', t: 18, goc: 2, den: 22 }).duAn;
    expect(chuyenBiGocChe(goc2, 1)).toBe(true);
    expect(chuyenBiGocChe(goc2, 0)).toBe(false);
    expect(chuyenPhuDuocGoc('fadeblack') && chuyenPhuDuocGoc('fadewhite')).toBe(true);
    expect(chuyenPhuDuocGoc('fade')).toBe(false);
  });
});

describe('MCVUA — lệnh xuất', () => {
  it('giống góc 1: dùng locVua (cắt theo vùng / nền mờ) thay vì cắt phủ giữa; thiếu vuaGoc = chuỗi cũ', () => {
    const cu = locVideoPhu(vpGoc(2, 2), 0, '[3:v]', '[vg]', 1080, 1920, 30).loc.join(';');
    expect(cu).toContain('scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920');
    const cat = locVideoPhu(vpGoc(2, 2, { vuaGoc: { kieu: 'cat', x: 0, y: 0, rong: 606, cao: 1080 } }), 0, '[3:v]', '[vg]', 1080, 1920, 30).loc.join(';');
    expect(cat).toContain('[vpg0]crop=606:1080:0:0,scale=1080:1920:flags=lanczos,setsar=1,format=yuva420p,tpad=stop_mode=clone:stop=2[vp0]');
    expect(cat).not.toContain('force_original_aspect_ratio=increase,crop=1080:1920');
    const mo = locVideoPhu(vpGoc(2, 2, { vuaGoc: { kieu: 'nen-mo' } }), 0, '[3:v]', '[vg]', 1080, 1920, 30).loc.join(';');
    expect(mo).toContain('boxblur=24:2');
    expect(mo).toMatch(/\[vg\]\[vp0\]overlay=x=0:y=0:eof_action=pass:format=auto:enable='gte\(t,1\.9995\)\*lt\(t,3\.9995\)'\[vpo0\]$/);
  });
});
