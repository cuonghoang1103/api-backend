import { describe, expect, it } from 'vitest';
import { chuanHoaDeXuat, chuanHoaDsHook, daiDeXuat, dungHook, khoangCuaDoan, kyTuMoiDong, nhanHook, xuongDong, type HookDeXuat } from './deXuat';
import { duAnMoi, type Clip, type DuAn } from './duAn';
import { apDung, ghiLichSu, hoanTac, TIEN_TO_LUOT, type Lenh, type LichSu } from './lenh';
import { tongDaiChuoi } from './chuoi';
import { laNhanXuat } from './presetXuat';

const c = (id: string, nguon: string, a: number, b: number): Clip => ({ id, nguon, a, b, amLuong: 1, tat: false });

describe('bản đề xuất dựng (G1)', () => {
  it('chuẩn hoá dữ liệu không tin: bỏ đoạn hỏng, đảo a/b, kẹp, mặc định', () => {
    const d = chuanHoaDeXuat({
      brief: '  Reel 45s Docker  ', khung: 'lạ', xuat: ['youtube', 'tiktok', 'bậy', 'youtube'],
      kichBan: [{ vai: 'hook', loi: 'Docker là gì?' }, { vai: 'xx', loi: 'ý' }, { loi: '' }],
      doan: [{ nguon: 'A', a: 5, b: 2, lyDo: 'hay' }, { nguon: '../x', a: 0, b: 3 }, { nguon: 'A', a: 1, b: 1.05 }, { nguon: '', a: 0, b: 4, vai: 'ket', chu: 'CHÀO' }, 'rác'],
      bRoll: [{ nguon: 'B', a: 0, b: 2, tai: 1 }, { nguon: 'B', a: 0, b: 2, tai: 9 }],
      nhac: { tim: 'vui', amLuong: 9 }, chuyen: { kieu: 'zoom', dai: 99 }, mau: { thayDoi: { baoHoa: 3, la: 1 } }, phuDe: 'khong',
    })!;
    expect(d.brief).toBe('Reel 45s Docker');
    expect(d.khung).toBe('9:16');
    expect(d.xuat).toEqual(['youtube', 'tiktok']);
    expect(d.kichBan.map((x) => x.vai)).toEqual(['hook', 'y-chinh']);
    expect(d.doan).toEqual([{ nguon: 'A', a: 2, b: 5, lyDo: 'hay' }, { nguon: '', a: 0, b: 4, lyDo: '', vai: 'ket', chu: 'CHÀO' }]);
    expect(d.bRoll).toHaveLength(1);
    expect(d.nhac).toEqual({ tim: 'vui', amLuong: 2 });
    expect(d.chuyen).toEqual({ kieu: 'zoom', dai: 2 });
    expect(d.mau).toEqual({ thayDoi: { baoHoa: 1 } });
    expect(d.phuDe).toBeNull();
    expect(d.catTuDem).toBe(true);
    expect(daiDeXuat(d)).toBe(7);
    // Ghi ra đĩa rồi đọc lại vẫn y nguyên.
    expect(chuanHoaDeXuat(JSON.parse(JSON.stringify(d)))).toEqual(d);
  });
  it('không đoạn, không hook ⇒ null; chỉ hook ⇒ vẫn lưu được (G6)', () => {
    expect(chuanHoaDeXuat({ doan: [] })).toBeNull();
    expect(chuanHoaDeXuat('x')).toBeNull();
    const d = chuanHoaDeXuat({ hook: [{ chu: 'ĐỪNG CÀI DOCKER' }, { chu: 'B', ma: 'a' }, { ghiChu: 'rỗng' }] })!;
    expect(d.doan).toEqual([]);
    expect(d.hook.map((h) => h.ma)).toEqual(['A', 'B']);
  });
  it('đoạn nằm ở đâu trên timeline sau khi cắt từ đệm làm vỡ clip', () => {
    // Đoạn 1 = A[2,10] vỡ thành 3 mảnh; đoạn 2 = B[0,4] nguyên; đoạn 3 = A[20,25] bị cắt hết; đoạn 4 = A[30,33].
    const chuoi = [c('c1', 'A', 2, 4), c('c2', 'A', 4.5, 7), c('c3', 'A', 7.4, 10), c('c4', 'B', 0, 4), c('c5', 'A', 30, 33)];
    const k = khoangCuaDoan(chuoi, [{ nguon: 'A', a: 2, b: 10 }, { nguon: 'B', a: 0, b: 4 }, { nguon: 'A', a: 20, b: 25 }, { nguon: 'A', a: 30, b: 33 }]);
    expect(k[0]).toEqual({ batDau: 0, ketThuc: 7.1, clip: 'c1' });
    expect(k[1]).toEqual({ batDau: 7.1, ketThuc: 11.1, clip: 'c4' });
    expect(k[2]).toBeNull();
    expect(k[3]!.clip).toBe('c5');
    expect(k[3]!.ketThuc).toBeCloseTo(14.1);
  });
  it('hai đoạn liền nhau cùng nguồn, đoạn sau lùi về trước ⇒ vẫn tách đúng', () => {
    const chuoi = [c('c1', 'A', 10, 15), c('c2', 'A', 2, 6)];
    const k = khoangCuaDoan(chuoi, [{ nguon: 'A', a: 0, b: 20 }, { nguon: 'A', a: 2, b: 6 }]);
    expect(k.map((x) => x?.clip)).toEqual(['c1', 'c2']);
  });
});

describe('hook 3 giây đầu (G6)', () => {
  const goc = (): DuAn => {
    let d = duAnMoi(60);
    d = apDung(d, { loai: 'themChu', noiDung: 'Tiêu đề', batDau: 1, ketThuc: 4 }, 60).duAn;
    return d;
  };
  const chay = (d0: DuAn, h: HookDeXuat, dai = 3) => {
    let d = d0;
    const loi = dungHook(h, dai, () => d, (l: Lenh) => { const r = apDung(d, l, 60); d = r.duAn; return r; });
    return { d, loi };
  };
  it('mã phương án không trùng, tối đa 5', () => {
    const ds = chuanHoaDsHook([{ chu: 'a' }, { chu: 'b', ma: 'A' }, { chu: 'c' }, { chu: 'd' }, { chu: 'e' }, { chu: 'f' }]);
    expect(ds.map((h) => h.ma)).toEqual(['A', 'B', 'C', 'D', 'E']);
  });
  it('chèn cảnh mở vào đầu: cả bài + lớp cũ dồn ra sau, chữ lớn 0 → 3 s', () => {
    const d0 = goc();
    const { d, loi } = chay(d0, { ma: 'A', cau: '', chu: 'ĐỪNG CÀI DOCKER', canh: { nguon: '', a: 20, b: 30 } });
    expect(loi).toEqual([]);
    expect(tongDaiChuoi(d.chuoi)).toBeCloseTo(63);
    expect(d.chuoi[0]).toMatchObject({ nguon: '', a: 20, b: 23 });
    const cu = d.lop.find((l) => l.ten === 'Tiêu đề')!;
    expect(cu.batDau).toBeCloseTo(4);
    const hook = d.lop.find((l) => l.ten === 'Hook A')!;
    expect(hook).toMatchObject({ batDau: 0, ketThuc: 3, loai: 'chu', noiDung: 'ĐỪNG CÀI\nDOCKER' });
    // Bản gốc không bị sửa tại chỗ (biến thể để xuất, timeline đang mở giữ nguyên).
    expect(tongDaiChuoi(d0.chuoi)).toBe(60);
    expect(d0.lop).toHaveLength(1);
  });
  it('phủ hình / chỉ chữ: không đổi độ dài; áp phương án khác thì gỡ hook cũ', () => {
    const a = chay(goc(), { ma: 'A', cau: '', chu: 'MỘT', canh: { nguon: 'khac', a: 5, b: 6.5 }, cach: 'phu' });
    expect(tongDaiChuoi(a.d.chuoi)).toBe(60);
    expect(a.d.videoPhu).toMatchObject([{ ten: 'Hook A', nguon: 'khac', a: 5, b: 6.5, batDau: 0, amLuong: 0 }]);
    expect(a.d.lop.find((l) => l.ten === 'Hook A')!.ketThuc).toBeCloseTo(1.5);
    const b = chay(a.d, { ma: 'B', cau: '', chu: 'HAI' });
    expect(b.d.videoPhu).toHaveLength(0);
    expect(b.d.lop.filter((l) => l.ten.startsWith('Hook ')).map((l) => l.ten)).toEqual(['Hook B']);
  });
  it('chữ dài tự ngắt dòng cho vừa khung (tối đa 3 dòng), chữ ngắn giữ nguyên', () => {
    expect(xuongDong('Docker là gì?', 20)).toBe('Docker là gì?');
    expect(xuongDong('Container gọn hơn? Follow nhé!', 20)).toBe('Container gọn hơn?\nFollow nhé!');
    expect(xuongDong('một hai ba bốn năm sáu bảy tám chín mười', 8).split('\n')).toHaveLength(3);
    expect(xuongDong('đã\nngắt', 3)).toBe('đã\nngắt');
    expect(kyTuMoiDong(118)).toBe(11);
  });
  it('chữ sẵn có ở đầu bài cùng vùng với chữ hook ⇒ lùi ra sau phần hook (ngắn quá thì bỏ)', () => {
    let d = duAnMoi(60);
    d = apDung(d, { loai: 'themChu', noiDung: 'Mở bài', batDau: 0, ketThuc: 5, kieu: { y: 0.3 } }, 60).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'Ngắn', batDau: 0, ketThuc: 3.2, kieu: { y: 0.3 } }, 60).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'Dưới', batDau: 0, ketThuc: 5, kieu: { y: 0.8 } }, 60).duAn;
    const r = chay(d, { ma: 'C', cau: '', chu: 'HOOK' });
    expect(r.loi).toEqual([]);
    expect(r.d.lop.map((l) => [l.ten, l.batDau])).toEqual([['Mở bài', 3], ['Dưới', 0], ['Hook C', 0]]);
  });
  it('nhãn tệp hợp lệ với main', () => {
    expect(nhanHook('A')).toBe('Hook A');
    expect(laNhanXuat(nhanHook('B', 'tiktok'))).toBe(true);
    expect(nhanHook('C', 'reels')).toBe('Hook C Reels 9x16');
  });
  it('cả lượt dựng dùng khoá "luot:" ⇒ MỘT bước hoàn tác', () => {
    const d0 = goc();
    let ls: LichSu = { hienTai: d0, truoc: [], sau: [], gop: null };
    const khoa = `${TIEN_TO_LUOT}hook-1`;
    let luc = 0;
    dungHook({ ma: 'A', cau: '', chu: 'X', canh: { nguon: '', a: 20, b: 30 } }, 3, () => ls.hienTai, (l) => { const r = apDung(ls.hienTai, l, 60); luc += 5000; ls = ghiLichSu(ls, r.duAn, khoa, luc); return r; });
    expect(ls.truoc).toHaveLength(1);
    expect(hoanTac(ls).hienTai).toBe(d0);
  });
});
