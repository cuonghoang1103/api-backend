import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from './duAn';
import { apDung } from './lenh';
import { chonXoa, chuanHoaMeta, demDs, dongHo, dongTomTat, idPhienBan, laIdPhienBan, motDong, tomTatKhacBiet } from './phienBan';

const goc = (): DuAn => ({ ...duAnMoi(), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 20, amLuong: 1, tat: false }, { id: 'c2', nguon: '', a: 30, b: 43, amLuong: 1, tat: false }] } as never);

describe('phiên bản theo lượt — tóm tắt khác biệt', () => {
  it('đếm thêm / xoá / sửa theo id', () => {
    expect(demDs([{ id: 'a', x: 1 }, { id: 'b', x: 1 }], [{ id: 'b', x: 2 }, { id: 'c', x: 1 }])).toEqual({ them: 1, xoa: 1, sua: 1 });
    expect(demDs(undefined, [])).toEqual({ them: 0, xoa: 0, sua: 0 });
  });

  it('lớp thêm, clip cắt, màu toàn bài đổi ⇒ đúng số + độ dài trước/sau + dòng cụ thể', () => {
    const t = goc();
    let s = apDung(t, { loai: 'themChu', noiDung: 'TIKTOK 30S', batDau: 0, ketThuc: 3 }).duAn;
    s = apDung(s, { loai: 'themChu', noiDung: 'Theo dõi', batDau: 4, ketThuc: 7 }).duAn;
    s = apDung(s, { loai: 'xoaClip', id: 'c2' }).duAn;
    s = apDung(s, { loai: 'datMau', thayDoi: { hat: 0.3 } }).duAn;
    const k = tomTatKhacBiet(t, s);
    expect(k.lop).toEqual({ them: 2, xoa: 0, sua: 0 });
    expect(k.clip).toEqual({ them: 0, xoa: 1, sua: 0 });
    expect(k.daiTruoc).toBe(33);
    expect(k.daiSau).toBe(20);
    expect(k.khac).toContain('Màu toàn bài');
    expect(k.chiTiet).toContain('Thêm chữ "TIKTOK 30S"');
    const d = dongTomTat(k);
    expect(d).toContain('Lớp phủ: +2 thêm');
    expect(d).toContain('Clip: 1 xoá');
    expect(d).toContain('Độ dài: 0:33 → 0:20');
    expect(motDong({ soLenh: 4, tomTat: k })).toBe('4 lệnh · Lớp phủ: +2 thêm · Clip: 1 xoá');
  });

  it('không đổi gì ⇒ một dòng "không khác biệt"; capNhat không tính', () => {
    const t = goc();
    expect(dongTomTat(tomTatKhacBiet(t, { ...t, capNhat: 'khác' }))).toEqual(['Không khác biệt đáng kể']);
  });

  it('đồng hồ độ dài', () => {
    expect(dongHo(65.4)).toBe('1:05');
    expect(dongHo(3725)).toBe('1:02:05');
  });
});

describe('phiên bản theo lượt — trần + mục lục', () => {
  const ban = (i: number, dl = 1000) => ({ id: `pb-20261216-1200${String(i).padStart(2, '0')}-a${i}`, luc: 1000 + i, dungLuong: dl });

  it('quá 30 bản ⇒ xoá cũ nhất trước', () => {
    const ds = Array.from({ length: 33 }, (_, i) => ban(i));
    expect(chonXoa(ds, 30, Infinity)).toEqual([ds[0].id, ds[1].id, ds[2].id]);
    expect(chonXoa(ds.slice(0, 30), 30, Infinity)).toEqual([]);
  });

  it('quá dung lượng ⇒ xoá cũ tới khi vừa; không bao giờ xoá bản mới nhất', () => {
    const ds = [ban(3, 500), ban(1, 400), ban(2, 300)];
    expect(chonXoa(ds, 30, 800)).toEqual([ds[1].id]); // 1200 > 800 ⇒ bỏ bản cũ nhất (luc 1001) ⇒ 800
    expect(chonXoa(ds, 30, 100)).toEqual([ds[1].id, ds[2].id]); // còn một bản (mới nhất) dù vẫn vượt
  });

  it('mã bản an toàn làm tên tệp; mục lục hỏng ⇒ bản ghi bị bỏ, không ném', () => {
    const id = idPhienBan(new Date(2026, 11, 16, 9, 5, 7).getTime(), 'A1/..b2c3');
    expect(id).toBe('pb-20261216-090507-a1b2c3');
    expect(laIdPhienBan(id)).toBe(true);
    expect(laIdPhienBan('../du-an-chinh-sua')).toBe(false);
    expect(chuanHoaMeta({ id: '../x' })).toBeNull();
    expect(chuanHoaMeta('rác')).toBeNull();
    const m = chuanHoaMeta({ id, luc: 5, cau: 42, nguon: 'la', soLenh: -3, tomTat: { lop: { them: 2 }, khac: ['Màu', 7] } });
    expect(m).toMatchObject({ id, luc: 5, cau: '', nguon: 'ai', soLenh: 0, tomTat: { lop: { them: 2, xoa: 0, sua: 0 }, khac: ['Màu'] } });
  });
});
