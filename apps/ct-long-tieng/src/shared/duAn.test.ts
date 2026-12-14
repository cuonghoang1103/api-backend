import { describe, expect, it } from 'vitest';
import { chiaKhungPhu, chuanHoaDuAn, doanGiu, doiPhuDe, duAnMoi, kichThuocXuat, nguonSangXuat, nhayQuaCat, tongDai, vietSrt, vungCat, xuatSangNguon } from './duAn';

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
    expect(d.catDau).toBe(0);
    expect(d.catCuoi).toBe(3);
    expect(d.amThanh).toEqual({ ranh: 'vi', amLuong: 2 });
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
  it('catCuoi <= catDau ⇒ null (tới hết); đoạn cắt bỏ được gộp', () => {
    const d = chuanHoaDuAn({ catDau: 10, catCuoi: 5, catBo: [{ a: 5, b: 8 }, { a: 7, b: 9 }, { a: 20, b: 10 }] });
    expect(d.catCuoi).toBeNull();
    expect(d.catBo).toEqual([{ a: 5, b: 9 }]);
  });
});

describe('doanGiu + ánh xạ thời gian', () => {
  const giu = doanGiu({ catDau: 2, catCuoi: 20, catBo: [{ a: 5, b: 8 }, { a: 15, b: 16 }] }, 30);
  it('trừ các đoạn cắt bỏ', () => {
    expect(giu).toEqual([{ a: 2, b: 5 }, { a: 8, b: 15 }, { a: 16, b: 20 }]);
    expect(tongDai(giu)).toBe(14);
  });
  it('nguồn ⇄ xuất', () => {
    expect(nguonSangXuat(2, giu)).toBe(0);
    expect(nguonSangXuat(6, giu)).toBeNull();
    expect(nguonSangXuat(9, giu)).toBe(4);
    expect(nguonSangXuat(20, giu)).toBe(14);
    expect(xuatSangNguon(4, giu)).toBe(9);
    expect(xuatSangNguon(99, giu)).toBe(20);
  });
  it('xem trước nhảy qua phần cắt', () => {
    expect(nhayQuaCat(0, giu)).toBe(2);
    expect(nhayQuaCat(6, giu)).toBe(8);
    expect(nhayQuaCat(10, giu)).toBe(10);
    expect(nhayQuaCat(25, giu)).toBeNull();
  });
  it('catCuoi vượt thời lượng bị kẹp; mẩu quá ngắn bị bỏ', () => {
    expect(doanGiu({ catDau: 0, catCuoi: 99, catBo: [{ a: 0.02, b: 10 }] }, 10)).toEqual([]);
  });
});

describe('doiPhuDe + vietSrt', () => {
  it('xén câu bị cắt một phần, bỏ câu nằm trọn trong phần cắt, gộp câu bị chia đôi', () => {
    const giu = [{ a: 0, b: 4 }, { a: 6, b: 10 }];
    const ra = doiPhuDe([
      { batDau: 1, ketThuc: 3, chu: 'A' },
      { batDau: 4.2, ketThuc: 5.8, chu: 'B' },
      { batDau: 5, ketThuc: 7, chu: 'C' },
    ], giu);
    expect(ra).toEqual([{ batDau: 1, ketThuc: 3, chu: 'A' }, { batDau: 4, ketThuc: 5, chu: 'C' }]);
    const g = doiPhuDe([{ batDau: 3, ketThuc: 7, chu: 'D' }], [{ a: 0, b: 4 }, { a: 4, b: 10 }]);
    expect(g).toEqual([{ batDau: 3, ketThuc: 7, chu: 'D' }]);
  });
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
    expect(ds).toEqual([{ a: 0, b: 10, khoa: '', lop: [], cauVi: -1, cauGoc: -1 }]);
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
