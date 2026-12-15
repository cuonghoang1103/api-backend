import { describe, expect, it } from 'vitest';
import { BRAND_MAC_DINH, chuanHoaBrand, lenhApBrand, suaBrand, TIEN_TO_BRAND } from './brand';
import { duAnMoi } from './duAn';
import { apDung } from './lenh';

describe('brand kit', () => {
  it('bảng tên của mẫu (Bài giảng, góc dưới 0–6 s) ⇒ lower third brand hiện sau, không đè', () => {
    let d = duAnMoi(60);
    d = apDung(d, { loai: 'themChu', noiDung: 'Cường Hoàng\nBài giảng', batDau: 0, ketThuc: 6, kieu: { co: 44, x: 0.2, y: 0.82 } }, 60).duAn;
    d = { ...d, xuat: { ...d.xuat, khung: '16:9' } };
    const r = lenhApBrand(d, BRAND_MAC_DINH, 60, {});
    const lt = r.duAn.lop.filter((l) => l.ten.startsWith(`${TIEN_TO_BRAND}Lower third`));
    expect(lt.length).toBeGreaterThan(0);
    expect(Math.min(...lt.map((l) => l.batDau))).toBeGreaterThanOrEqual(6.3 - 1e-9);
  });
  it('khung "Tỉ lệ gốc" của clip DỌC (doc: true) ⇒ bỏ intro, bảng tên lên trên, logo chữ ngoài vùng UI TikTok/Reels', () => {
    const d = { ...duAnMoi(60), xuat: { ...duAnMoi(60).xuat, khung: 'goc' as const } };
    const r = lenhApBrand(d, BRAND_MAC_DINH, 60, { doc: true });
    expect(r.duAn.lop.some((l) => l.ten.startsWith(`${TIEN_TO_BRAND}Intro`))).toBe(false);
    const lt = r.duAn.lop.filter((l) => l.ten.startsWith(`${TIEN_TO_BRAND}Lower third`));
    expect(Math.max(...lt.map((l) => l.y))).toBeLessThan(0.5);
    const logo = r.duAn.lop.find((l) => l.loai === 'chu' && l.noiDung === 'cuongthai.com');
    expect(logo && logo.y > 0.12 && logo.y < 0.8 && logo.x <= 0.85).toBe(true);
    // Tỉ lệ thật 9:16 ⇒ tấm lót bảng tên đo theo khung dọc (~1,78× phần khung so với đo kiểu 16:9).
    const tam = (tc: { doc?: boolean; tiLe?: number }) => lenhApBrand(d, BRAND_MAC_DINH, 60, tc).duAn.lop.find((l) => l.ten.endsWith('tấm lót'))!.rong;
    expect(tam({ tiLe: 9 / 16 })).toBeGreaterThan(tam({ doc: true }) * 1.5);
    // Dọc: chữ bảng tên phóng 1,4× (đo theo cạnh ngắn 1080 nên trên màn hình cao trông bé), nằm dưới logo 0,15.
    const ten = lenhApBrand(d, BRAND_MAC_DINH, 60, { tiLe: 9 / 16 }).duAn.lop.find((l): l is Extract<typeof l, { loai: 'chu' }> => l.loai === 'chu' && l.ten.includes('Lower third') && l.co > 60);
    expect(ten && ten.co >= 80 && ten.y > 0.2 && ten.y < 0.35).toBe(true);
    // Không truyền doc ⇒ vẫn như cũ (khung goc coi là ngang).
    expect(lenhApBrand(d, BRAND_MAC_DINH, 60, {}).duAn.lop.some((l) => l.ten.startsWith(`${TIEN_TO_BRAND}Intro`))).toBe(true);
  });
  it('chuẩn hoá: rác ⇒ mặc định, sai kiểu bị bỏ, logo không thoát thư mục', () => {
    expect(chuanHoaBrand(null)).toEqual(BRAND_MAC_DINH);
    const b = chuanHoaBrand({ mau: { chinh: '#ABCDEF', nen: 'đỏ' }, logo: { tep: '../x.png' }, phuDe: { kieu: 'khong-co', chuDong: 'karaoke' }, mauDuAn: 'bai-giang', intro: { dai: 99 } });
    expect(b.mau.chinh).toBe('#abcdef');
    expect(b.mau.nen).toBe(BRAND_MAC_DINH.mau.nen);
    expect(b.logo.tep).toBeNull();
    expect(b.phuDe).toEqual({ kieu: BRAND_MAC_DINH.phuDe.kieu, chuDong: 'karaoke' });
    expect(b.mauDuAn).toBe('bai-giang');
    expect(b.intro.dai).toBe(10);
    expect(chuanHoaBrand({ logo: { tep: 'logo/kenh.png' } }).logo.tep).toBe('logo/kenh.png');
  });
  it('sửa một phần gộp sâu', () => {
    const b = suaBrand(BRAND_MAC_DINH, { intro: { bat: false }, mau: { nhan: '#ff0000' } });
    expect(b.intro).toEqual({ ...BRAND_MAC_DINH.intro, bat: false });
    expect(b.mau.nhan).toBe('#ff0000');
    expect(b.mau.chinh).toBe(BRAND_MAC_DINH.mau.chinh);
  });
  it('áp: intro + lower third + outro + logo chữ, phát lại cho cùng kết quả, áp lại thì thay chứ không chồng', () => {
    const d0 = duAnMoi(60);
    const r = lenhApBrand(d0, BRAND_MAC_DINH, 60, { tieuDe: 'Git chương 1' });
    expect(r.loi).toEqual([]);
    const brand = r.duAn.lop.filter((l) => l.ten.startsWith(TIEN_TO_BRAND));
    expect(brand.length).toBeGreaterThan(6);
    expect(brand.some((l) => l.loai === 'chu' && l.noiDung === 'Git chương 1')).toBe(true);
    expect(brand.some((l) => l.loai === 'chu' && l.noiDung === 'cuongthai.com' && l.ketThuc <= 57.01)).toBe(true);
    // Phát lại từng lệnh trên đúng dự án gốc ⇒ đúng dự án đó (id lớp tất định).
    let x = d0;
    for (const l of r.lenh) { const k = apDung(x, l, 60); expect(k.loi).toBeUndefined(); x = k.duAn; }
    expect(x.lop).toEqual(r.duAn.lop);
    const lai = lenhApBrand(r.duAn, BRAND_MAC_DINH, 60, { tieuDe: 'Git chương 1' });
    expect(lai.duAn.lop.filter((l) => l.ten.startsWith(TIEN_TO_BRAND))).toHaveLength(brand.length);
  });
  it('video ngắn: bỏ intro/outro không vừa; phụ đề động nhận màu brand; logo ảnh', () => {
    let d = duAnMoi(4);
    d = apDung(d, { loai: 'themChu', noiDung: 'xin chào', batDau: 0, kieu: { ten: 'Phụ đề động 1', chuDong: { kieu: 'karaoke', tu: [0], daiTu: 0.1, mauTu: ['#ffffff'], nhoe: false } } }).duAn;
    d = apDung(d, { loai: 'suaLop', id: 'l1', thayDoi: { ten: 'Phụ đề động 1' } }).duAn;
    const b = suaBrand(BRAND_MAC_DINH, { phuDe: { chuDong: 'karaoke' }, mau: { nhan: '#123456' } });
    const r = lenhApBrand(d, b, 4, { logoAnh: { tep: 'abcdef1234.png', tiLe: 2 } });
    expect(r.duAn.lop.some((l) => l.ten.includes('Intro'))).toBe(false);
    expect(r.duAn.lop.some((l) => l.ten.includes('Outro'))).toBe(false);
    expect(r.duAn.lop.some((l) => l.loai === 'anh' && l.ten === `${TIEN_TO_BRAND}Logo`)).toBe(true);
    const pd = r.duAn.lop.find((l) => l.ten === 'Phụ đề động 1');
    expect(pd?.loai === 'chu' && pd.chuDong?.mauTu).toEqual(['#123456']);
    expect(r.duAn.phuDe.mau).toBe('#ffe14d');
    expect(r.duAn.phuDe.bat).toBe(false);
  });
});
