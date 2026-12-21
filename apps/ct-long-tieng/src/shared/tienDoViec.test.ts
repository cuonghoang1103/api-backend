import { describe, expect, it } from 'vitest';
import type { Viec } from './hopDong';
import { dsGiaiDoan, GIAI_DOAN, loiDeHieu } from './tienDoViec';
import { tinhHienThi } from './trangThai';

const v = (p: Partial<Viec>): Viec => ({
  id: '1', url: null, tenTep: null, tenVideo: null, lang: 'auto', goc: 0.15, nhip: 'cho-giong', trangThai: 'cho', buoc: null,
  phanTram: null, loi: null, ketQua: [], thoiLuong: null, tao: '2026-11-18T00:00:00Z', xong: null, ...p,
});

describe('TIENDO2112 — thẻ việc: giai đoạn + lỗi dễ hiểu + việc nên làm', () => {
  it('giai đoạn theo trạng thái máy chủ + việc ở máy này', () => {
    expect(tinhHienThi(v({ trangThai: 'cho_tai_len' }), { taiLen: { daGui: 5, tong: 10 } }).giaiDoan).toBe(0);
    expect(tinhHienThi(v({ trangThai: 'cho' })).giaiDoan).toBe(1);
    expect(tinhHienThi(v({ trangThai: 'tai', phanTram: 30 })).giaiDoan).toBe(2);
    expect(tinhHienThi(v({ trangThai: 'lam', buoc: 'Dịch', phanTram: 60 })).giaiDoan).toBe(3);
    const kq = [{ loai: 'vi' as const, ten: 'a.mp4', url: 'u', kichThuoc: 1 }];
    expect(tinhHienThi(v({ trangThai: 'xong', ketQua: kq })).giaiDoan).toBe(4);
    expect(tinhHienThi(v({ trangThai: 'xong', ketQua: kq }), { taiVe: { daNhan: 1, tong: 2, tep: 'a.mp4' } }).giaiDoan).toBe(4);
    expect(tinhHienThi(v({ trangThai: 'xong', ketQua: kq }), { daTaiVe: true }).giaiDoan).toBe(GIAI_DOAN.length);
    expect(tinhHienThi(v({ trangThai: 'huy' })).giaiDoan).toBeNull();
    expect(dsGiaiDoan(3, false)).toEqual(['xong', 'xong', 'xong', 'dang', 'cho']);
    expect(dsGiaiDoan(0, true)).toEqual(['loi', 'cho', 'cho', 'cho', 'cho']);
  });
  it('lỗi kỹ thuật ⇒ câu dễ hiểu + việc nên làm; câu gốc vẫn giữ ở buoc', () => {
    const h = tinhHienThi(v({ trangThai: 'loi' }), { loiCucBo: { loai: 'tai-len', thongDiep: 'request to https://x failed, reason: read ECONNRESET' } });
    expect(h).toMatchObject({ chip: 'loi', giaiDoan: 0, buoc: expect.stringMatching(/ECONNRESET/) });
    expect(h.loiRo?.chu).toMatch(/Mất kết nối/);
    expect(h.loiRo?.goiY).toMatch(/Thử lại/);
    expect(loiDeHieu('ERROR: [youtube] abc: Sign in to confirm you’re not a bot').goiY).toMatch(/Tải trên máy này/);
    expect(loiDeHieu('HTTP 401 Unauthorized').goiY).toMatch(/Kết nối/);
    expect(loiDeHieu('write ENOSPC').chu).toMatch(/Ổ đĩa đầy/);
    expect(loiDeHieu('moov atom not found').chu).toMatch(/Không đọc được tệp video/);
    expect(loiDeHieu('một lỗi lạ chưa gặp')).toEqual({ chu: 'Việc dừng vì lỗi.', goiY: expect.stringMatching(/Chi tiết kỹ thuật/) });
    expect(loiDeHieu(null).chu).toMatch(/không ghi lý do/);
    expect(tinhHienThi(v({ trangThai: 'lam' })).loiRo).toBeUndefined();
  });
});
