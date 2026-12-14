import { describe, expect, it } from 'vitest';
import { chiaKhungPhu, chuanHoaDuAn, chuanHoaLop, doanGiu, duAnMoi, kichThuocXuat, tongDai, vietSrt, vungCat } from './duAn';

describe('chuanHoaDuAn', () => {
  it('rác ⇒ dự án mặc định', () => {
    expect(chuanHoaDuAn(null)).toEqual(duAnMoi());
    expect(chuanHoaDuAn('x').lop).toEqual([]);
  });
  it('kẹp số, bỏ lớp sai, bỏ ảnh trỏ đường dẫn tuỳ ý', () => {
    const d = chuanHoaDuAn({
      catDau: -5,
      catCuoi: 3,
      amThanh: { ranh: 'xx', amLuong: 9 },
      lop: [
        { loai: 'chu', noiDung: 'Xin chào', co: 99999, mau: 'red', batDau: 2, ketThuc: 1 },
        { loai: 'anh', tep: '../../etc/passwd' },
        { loai: 'anh', tep: 'abcdef12.png', tiLe: 2 },
        { loai: 'lạ' },
      ],
    });
    expect(d.chuoi).toEqual([{ id: 'c1', nguon: '', a: 0, b: 3, amLuong: 1, tat: false }]);
    expect(d.amThanh).toEqual({ ranh: 'vi', amLuong: 2, khuNhieu: false, giamNhacKhiNoi: true, chuanHoa: false });
    expect(d.lop).toHaveLength(2);
    const c = d.lop[0];
    expect(c.loai).toBe('chu');
    if (c.loai === 'chu') {
      expect(c.co).toBe(400);
      expect(c.mau).toBe('#ffffff');
      expect(c.ketThuc).toBeGreaterThan(c.batDau);
    }
    expect(d.lop[1].loai).toBe('anh');
  });
  it('dự án v1 ⇒ chuỗi clip theo phần giữ lại; lớp phủ, mốc, ảnh bìa dời sang giây dựng', () => {
    const d = chuanHoaDuAn({
      phienBan: 1, catDau: 2, catCuoi: 20, catBo: [{ a: 5, b: 8 }, { a: 7, b: 9 }],
      lop: [{ id: 'a', loai: 'chu', batDau: 10, ketThuc: 14 }, { id: 'b', loai: 'chu', batDau: 5.5, ketThuc: 7 }],
      danhDau: [{ t: 12 }], anhBia: { bat: true, t: 4 },
    }, 30);
    expect(d.phienBan).toBe(2);
    expect(d.chuoi.map((c) => [c.a, c.b])).toEqual([[2, 5], [9, 20]]);
    expect(d.lop.map((l) => [l.id, l.batDau, l.ketThuc])).toEqual([['a', 4, 8]]);
    expect(d.danhDau[0].t).toBe(6);
    expect(d.anhBia.t).toBe(2);
    // v1 không cắt gì, không biết thời lượng ⇒ một clip "tới hết" (kẹp khi dùng), lớp giữ nguyên.
    const e = chuanHoaDuAn({ phienBan: 1, catDau: 0, catCuoi: null, catBo: [], lop: [{ loai: 'chu', batDau: 3, ketThuc: 5 }] });
    expect(e.chuoi).toHaveLength(1);
    expect(e.lop[0].batDau).toBe(3);
  });
  it('clip sai bị bỏ, nguồn thoát thư mục bị bỏ, id trùng được đổi', () => {
    const d = chuanHoaDuAn({ chuoi: [
      { id: 'c1', nguon: '', a: 0, b: 5 }, { id: 'c1', nguon: 'Clip khác', a: 1, b: 2, amLuong: 7 },
      { nguon: '../x', a: 0, b: 1 }, { nguon: '', a: 4, b: 4 },
    ] });
    expect(d.chuoi.map((c) => [c.nguon, c.amLuong])).toEqual([['', 1], ['Clip khác', 2]]);
    expect(new Set(d.chuoi.map((c) => c.id)).size).toBe(2);
  });
});

describe('doanGiu + ánh xạ thời gian', () => {
  const giu = doanGiu({ catDau: 2, catCuoi: 20, catBo: [{ a: 5, b: 8 }, { a: 15, b: 16 }] }, 30);
  it('trừ các đoạn cắt bỏ', () => {
    expect(giu).toEqual([{ a: 2, b: 5 }, { a: 8, b: 15 }, { a: 16, b: 20 }]);
    expect(tongDai(giu)).toBe(14);
  });
  it('catCuoi vượt thời lượng bị kẹp; mẩu quá ngắn bị bỏ', () => {
    expect(doanGiu({ catDau: 0, catCuoi: 99, catBo: [{ a: 0.02, b: 10 }] }, 10)).toEqual([]);
  });
});

describe('vietSrt', () => {
  it('SRT đúng định dạng', () => {
    expect(vietSrt([{ batDau: 3661.5, ketThuc: 3662, chu: 'Xin chào' }])).toBe('1\n01:01:01,500 --> 01:01:02,000\nXin chào\n');
  });
});

describe('chiaKhungPhu', () => {
  it('chia theo mốc lớp + câu phụ đề, gộp đoạn cùng khoá', () => {
    const d = chuanHoaDuAn({
      lop: [{ id: 'a', loai: 'chu', batDau: 2, ketThuc: 6 }, { id: 'b', loai: 'nhan', batDau: 4, ketThuc: 8, an: false }],
      phuDe: { bat: true, nguon: 'vi' },
    });
    const ds = chiaKhungPhu(d, [{ batDau: 5, ketThuc: 7, chu: 'x' }], [], 0, 10);
    expect(ds.map((x) => [x.a, x.b, x.khoa])).toEqual([
      [0, 2, ''], [2, 4, 'a|-1|-1'], [4, 5, 'a,b|-1|-1'], [5, 6, 'a,b|0|-1'], [6, 7, 'b|0|-1'], [7, 8, 'b|-1|-1'], [8, 10, ''],
    ]);
  });
  it('phụ đề không đốt ⇒ không chia theo câu', () => {
    const ds = chiaKhungPhu(duAnMoi(), [{ batDau: 1, ketThuc: 2, chu: 'x' }], [], 0, 10);
    expect(ds).toHaveLength(1);
    expect(ds[0]).toMatchObject({ a: 0, b: 10, khoa: '', lop: [], cauVi: -1, cauGoc: -1 });
  });
  it('đoạn tĩnh sau từ 1 và sau từ cuối là HAI ảnh khác nhau (không dùng chung khoá)', () => {
    const d = duAnMoi();
    d.lop = [chuanHoaLop({ id: 'a', loai: 'chu', noiDung: 'NÓNG HỔI', batDau: 0, ketThuc: 4, chuDong: { kieu: 'nay-tu', tu: [0, 1], daiTu: 0.3 } }, 0)!];
    const tinh = chiaKhungPhu(d, [], [], 0, 4, 10).filter((x) => x.lop.length && !x.khoa.includes('@'));
    expect(tinh).toHaveLength(2);
    expect(tinh[0].khoa).not.toBe(tinh[1].khoa);
  });
  it('lớp chuyển động ⇒ một ảnh mỗi khung trong lúc động, tĩnh thì gộp', () => {
    const d = duAnMoi();
    const l = chuanHoaLop({ id: 'a', loai: 'chu', noiDung: 'Xin chào', batDau: 1, ketThuc: 5, hoatHinh: { vao: 'mo', daiVao: 0.5 } }, 0)!;
    d.lop = [l];
    const ds = chiaKhungPhu(d, [], [], 0, 6, 10);
    const dong = ds.filter((x) => x.khoa.includes('@'));
    expect(dong).toHaveLength(5); // 0,5 s × 10 khung/s
    expect(new Set(dong.map((x) => x.khoa)).size).toBe(5);
    expect(dong[2].t).toBeCloseTo(1.2, 5);
    const tinh = ds.find((x) => x.a === 1.5)!;
    expect(tinh).toMatchObject({ b: 5, khoa: 'a~1|-1|-1' });
    // Chữ động: mỗi từ một khoảng động riêng.
    d.lop = [chuanHoaLop({ ...l, hoatHinh: undefined, chuDong: { kieu: 'tung-tu', tu: [0, 1, 2], daiTu: 0.2 } }, 0)!];
    expect(chiaKhungPhu(d, [], [], 0, 6, 10).filter((x) => x.khoa.includes('@'))).toHaveLength(4); // "Xin chào" = 2 từ × 2 khung
  });
});

describe('kichThuocXuat + vungCat', () => {
  it('khung gốc: giữ tỉ lệ, số chẵn, không phóng to', () => {
    expect(kichThuocXuat('1080p', 'goc', 1920, 1080)).toEqual({ rong: 1920, cao: 1080 });
    expect(kichThuocXuat('720p', 'goc', 1920, 1080)).toEqual({ rong: 1280, cao: 720 });
    expect(kichThuocXuat('1080p', 'goc', 1280, 720)).toEqual({ rong: 1280, cao: 720 });
    expect(kichThuocXuat('720p', 'goc', 1080, 1920)).toEqual({ rong: 720, cao: 1280 });
  });
  it('khung nền tảng: cạnh ngắn = chất lượng', () => {
    expect(kichThuocXuat('1080p', '9:16', 1920, 1080)).toEqual({ rong: 1080, cao: 1920 });
    expect(kichThuocXuat('720p', '1:1', 1920, 1080)).toEqual({ rong: 720, cao: 720 });
    expect(kichThuocXuat('1080p', '16:9', 1080, 1920)).toEqual({ rong: 1920, cao: 1080 });
  });
  it('vùng cắt trượt theo reX/reY', () => {
    expect(vungCat(1920, 1080, 9 / 16, 0.5, 0.5)).toEqual({ x: 656, y: 0, rong: 606, cao: 1080 });
    expect(vungCat(1920, 1080, 9 / 16, 0, 0.5).x).toBe(0);
    expect(vungCat(1920, 1080, 9 / 16, 1, 0.5).x).toBe(1314);
    expect(vungCat(1080, 1920, 1, 0.5, 0)).toEqual({ x: 0, y: 0, rong: 1080, cao: 1080 });
    expect(vungCat(1920, 1080, 16 / 9, 0.5, 0.5)).toEqual({ x: 0, y: 0, rong: 1920, cao: 1080 });
  });
});
