import { describe, expect, it } from 'vitest';
import { tongDaiChuoi } from './chuoi';
import { duAnMoi } from './duAn';
import { apDung, ghiLichSu, hoanTac, lamLai, lichSuMoi, MO_TA_LENH, thucHienLenh, type Lenh } from './lenh';

const d0 = duAnMoi(100);

describe('lệnh lớp phủ', () => {
  it('thêm chữ ⇒ id mới, chuẩn hoá, không sửa dự án cũ', () => {
    const r = apDung(d0, { loai: 'themChu', noiDung: 'Xin chào', batDau: 2, kieu: { co: 9999, mau: '#FF0000' } });
    expect(r.idMoi).toBe('l1');
    expect(d0.lop).toHaveLength(0);
    const l = r.duAn.lop[0];
    expect(l).toMatchObject({ loai: 'chu', noiDung: 'Xin chào', batDau: 2, ketThuc: 7, co: 400, mau: '#ff0000' });
  });
  it('sửa lớp gộp sâu viền/nền, không đổi được loai/id', () => {
    const a = apDung(d0, { loai: 'themChu', batDau: 0 }).duAn;
    const b = apDung(a, { loai: 'suaLop', id: 'l1', thayDoi: { vien: { bat: true }, loai: 'anh', id: 'x' } as never }).duAn;
    const l = b.lop[0];
    expect(l.id).toBe('l1');
    expect(l.loai).toBe('chu');
    if (l.loai === 'chu') expect(l.vien).toEqual({ bat: true, mau: '#000000', day: 4 });
  });
  it('lớp không tồn tại ⇒ lỗi, dự án giữ nguyên', () => {
    const r = apDung(d0, { loai: 'xoaLop', id: 'khong-co' });
    expect(r.loi).toMatch(/Không có lớp/);
    expect(r.duAn).toBe(d0);
  });
  it('ảnh trỏ ra ngoài tài nguyên bị từ chối', () => {
    expect(apDung(d0, { loai: 'themAnh', tep: '../../x.png', tiLe: 1, batDau: 0 }).loi).toBeTruthy();
    expect(apDung(d0, { loai: 'themAnh', tep: 'abcdef1234.png', tiLe: 1.5, batDau: 0 }).idMoi).toBe('l1');
  });
  it('nhân bản + đổi thứ tự', () => {
    let d = apDung(d0, { loai: 'themHinh', kieu: 'khung', batDau: 1, ketThuc: 3 }).duAn;
    d = apDung(d, { loai: 'themNhan', kyTu: '🔥', batDau: 0 }).duAn;
    const r = apDung(d, { loai: 'nhanBanLop', id: 'l1' });
    expect(r.duAn.lop[2]).toMatchObject({ id: 'l3', batDau: 3, ketThuc: 5 });
    const x = apDung(r.duAn, { loai: 'doiThuTuLop', id: 'l3', huong: 'duoi-cung' }).duAn;
    expect(x.lop.map((l) => l.id)).toEqual(['l3', 'l1', 'l2']);
  });
});

describe('lệnh thời gian + cài đặt', () => {
  const d1 = duAnMoi(100);
  const khuc = (d: typeof d1) => d.chuoi.map((c) => [c.nguon, c.a, c.b]);
  it('cắt đầu/cuối theo giây dựng; lớp phủ dồn theo', () => {
    const x = apDung(apDung(d1, { loai: 'themChu', batDau: 10, ketThuc: 12 }).duAn, { loai: 'catDauCuoi', dau: 5, cuoi: 50 }, 100).duAn;
    expect(khuc(x)).toEqual([['', 5, 50]]);
    expect([x.lop[0].batDau, x.lop[0].ketThuc]).toEqual([5, 7]);
    expect(apDung(d1, { loai: 'catDauCuoi', dau: 60, cuoi: 50 }, 100).loi).toBeTruthy();
  });
  it('cắt bỏ khoảng giữa ⇒ hai clip, phần sau dồn lên; không xoá hết được', () => {
    const x = apDung(d1, { loai: 'catBoDoan', a: 20, b: 10 }, 100).duAn;
    expect(khuc(x)).toEqual([['', 0, 10], ['', 20, 100]]);
    expect(apDung(d1, { loai: 'catBoDoan', a: 0, b: 100 }, 100).loi).toBeTruthy();
    expect(khuc(apDung(x, { loai: 'datLaiCat' }, 100).duAn)).toEqual([['', 0, 100]]);
  });
  it('tách tại t rồi xoá phần trước/sau; tách clip (S)', () => {
    expect(khuc(apDung(d1, { loai: 'tachXoa', t: 7, phia: 'truoc' }, 100).duAn)).toEqual([['', 7, 100]]);
    expect(khuc(apDung(d1, { loai: 'tachXoa', t: 7, phia: 'sau' }, 100).duAn)).toEqual([['', 0, 7]]);
    const r = apDung(d1, { loai: 'catTai', t: 30 }, 100).duAn;
    expect(khuc(r)).toEqual([['', 0, 30], ['', 30, 100]]);
    expect(r.chuoi[0].id).not.toBe(r.chuoi[1].id);
    expect(apDung(r, { loai: 'catTai', t: 30.01 }, 100).loi).toBeTruthy();
  });
  it('chèn (dồn) / ghi đè đoạn của nguồn khác; lớp phủ sau điểm chèn dời theo', () => {
    const co = apDung(d1, { loai: 'themChu', batDau: 50, ketThuc: 52 }).duAn;
    const c = apDung(co, { loai: 'chenDoan', nguon: 'Clip dọc', a: 2, b: 7, t: 40 }, 100);
    expect(khuc(c.duAn)).toEqual([['', 0, 40], ['Clip dọc', 2, 7], ['', 40, 100]]);
    expect(c.duAn.lop[0].batDau).toBe(55);
    const g = apDung(co, { loai: 'chenDoan', nguon: 'Clip dọc', a: 2, b: 7, t: 40, cheDo: 'ghiDe' }, 100).duAn;
    expect(khuc(g)).toEqual([['', 0, 40], ['Clip dọc', 2, 7], ['', 45, 100]]);
    expect(g.lop[0].batDau).toBe(50);
    expect(khuc(apDung(d1, { loai: 'chenDoan', nguon: 'X', a: 0, b: 3 }, 100).duAn).slice(-1)).toEqual([['X', 0, 3]]);
    expect(apDung(d1, { loai: 'chenDoan', nguon: '../x', a: 0, b: 3 }, 100).loi).toBeTruthy();
  });
  it('kéo mép clip (ripple), đổi thứ tự, xoá clip, âm lượng clip', () => {
    let x = apDung(d1, { loai: 'catTai', t: 30 }, 100).duAn;
    x = apDung(x, { loai: 'themChu', batDau: 60, ketThuc: 62 }).duAn;
    const [c1, c2] = x.chuoi;
    const y = apDung(x, { loai: 'suaClip', id: c1.id, b: 20 }, 100).duAn;
    expect(khuc(y)).toEqual([['', 0, 20], ['', 30, 100]]);
    expect(y.lop[0].batDau).toBe(50);
    expect(khuc(apDung(x, { loai: 'doiThuTuClip', id: c2.id, viTri: 0 }).duAn)).toEqual([['', 30, 100], ['', 0, 30]]);
    const z = apDung(x, { loai: 'xoaClip', id: c1.id }, 100).duAn;
    expect(khuc(z)).toEqual([['', 30, 100]]);
    expect(z.lop[0].batDau).toBe(30);
    expect(apDung(z, { loai: 'xoaClip', id: c2.id }).loi).toBeTruthy();
    expect(apDung(x, { loai: 'suaClip', id: c1.id, amLuong: 5, tat: true }).duAn.chuoi[0]).toMatchObject({ amLuong: 2, tat: true });
  });
  it('âm thanh / khung / phụ đề đi qua chuẩn hoá', () => {
    expect(apDung(d0, { loai: 'datAmThanh', amLuong: 5 }).duAn.amThanh).toMatchObject({ ranh: 'vi', amLuong: 2 });
    expect(apDung(d0, { loai: 'datKhung', khung: '9:16', reX: 0.2 }).duAn.xuat).toMatchObject({ khung: '9:16', reX: 0.2 });
    expect(apDung(d0, { loai: 'datKhung', khung: '4:3' as never }).duAn.xuat.khung).toBe('goc');
    expect(apDung(d0, { loai: 'datPhuDe', thayDoi: { bat: true, nguon: 'ca-hai' } }).duAn.phuDe).toMatchObject({ bat: true, nguon: 'ca-hai' });
  });
  it('video phủ: thêm (PiP mặc định góc phải trên), sửa tách phông gộp từng phần, xoá', () => {
    const r = apDung(d0, { loai: 'themVideoPhu', nguon: '', a: 2, b: 5, batDau: 1, vua: 'khung' });
    expect(r.idMoi).toBe('vp1');
    expect(r.duAn.videoPhu[0]).toMatchObject({ a: 2, b: 5, batDau: 1, vua: 'khung', x: 0.75, y: 0.25, bo: 24, amLuong: 0, khoaMau: null });
    const r2 = apDung(r.duAn, { loai: 'suaVideoPhu', id: 'vp1', thayDoi: { khoaMau: { nguong: 0.2 } } as never });
    expect(r2.duAn.videoPhu[0].khoaMau).toEqual({ mau: '#00ff00', nguong: 0.2, mem: 0.1 });
    expect(apDung(r2.duAn, { loai: 'suaVideoPhu', id: 'vp1', thayDoi: { khoaMau: null } }).duAn.videoPhu[0].khoaMau).toBeNull();
    expect(apDung(r.duAn, { loai: 'themVideoPhu', nguon: '../x', a: 0, b: 1 }).loi).toBeTruthy();
    expect(apDung(r.duAn, { loai: 'xoaVideoPhu', id: 'vp1' }).duAn.videoPhu).toHaveLength(0);
  });
  it('lệnh lạ ⇒ lỗi; mọi lệnh đều có mô tả', () => {
    expect(apDung(d0, { loai: 'lenhLa' } as unknown as Lenh).loi).toMatch(/Lệnh lạ/);
    expect(Object.keys(MO_TA_LENH)).toHaveLength(90); // +datLienKet (21/12) + datVuaGocMulticam (MCVUA 21/12)
  });
});

describe('mốc đánh dấu', () => {
  it('thêm (sắp theo thời gian, không trùng) và xoá mốc gần nhất', () => {
    let d = apDung(d0, { loai: 'themDanhDau', t: 9 }, 100).duAn;
    d = apDung(d, { loai: 'themDanhDau', t: 3, ten: 'Mở đầu' }, 100).duAn;
    expect(d.danhDau.map((x) => x.t)).toEqual([3, 9]);
    expect(apDung(d, { loai: 'themDanhDau', t: 3 }, 100).loi).toBeTruthy();
    expect(apDung(d, { loai: 'xoaDanhDau', t: 8.9 }).duAn.danhDau.map((x) => x.t)).toEqual([3]);
    expect(apDung(d, { loai: 'xoaDanhDau', t: 6 }).loi).toBeTruthy();
  });
});

describe('đoạn con (màn xem nguồn)', () => {
  it('thêm, sửa sao, dựng từ đoạn con, xoá', () => {
    let r = apDung(d0, { loai: 'themDoanCon', a: 40, b: 25 }, 100);
    expect(r.idMoi).toBe('d1');
    expect(r.duAn.doanCon[0]).toMatchObject({ a: 25, b: 40, ten: 'Đoạn 1', sao: 0 });
    let d = apDung(r.duAn, { loai: 'suaDoanCon', id: 'd1', sao: 9, ten: 'Cảnh biển' }).duAn;
    expect(d.doanCon[0]).toMatchObject({ sao: 5, ten: 'Cảnh biển' });
    r = apDung(d, { loai: 'dungDoanCon', id: 'd1' }, 100);
    expect(r.duAn.chuoi.map((c) => [c.a, c.b])).toEqual([[25, 40]]);
    const ch = apDung({ ...d, chuoi: duAnMoi(100).chuoi }, { loai: 'chenDoanCon', id: 'd1', t: 0 }, 100).duAn;
    expect(ch.chuoi.map((c) => [c.a, c.b])).toEqual([[25, 40], [0, 100]]);
    const m = apDung(apDung(d, { loai: 'datMocNguon', t: 12 }, 100).duAn, { loai: 'datMocNguon', t: 3 }, 100).duAn;
    expect(m.mocNguon).toEqual([3, 12]);
    expect(apDung(m, { loai: 'datMocNguon', t: 12.1, bat: false }, 100).duAn.mocNguon).toEqual([3]);
    expect(apDung(r.duAn, { loai: 'xoaDoanCon', id: 'd1' }).duAn.doanCon).toEqual([]);
    expect(apDung(d0, { loai: 'themDoanCon', a: 3, b: 3.05 }, 100).loi).toBeTruthy();
  });
});

describe('lịch sử', () => {
  it('hoàn tác / làm lại', () => {
    let ls = lichSuMoi(d0);
    ls = thucHienLenh(ls, { loai: 'themChu', batDau: 0 }, 100, null, 0).ls;
    ls = thucHienLenh(ls, { loai: 'catDauCuoi', dau: 3 }, 100, null, 10).ls;
    expect(ls.truoc).toHaveLength(2);
    ls = hoanTac(ls);
    expect(ls.hienTai.chuoi[0].a).toBe(0);
    expect(ls.hienTai.lop).toHaveLength(1);
    ls = lamLai(ls);
    expect(ls.hienTai.chuoi[0].a).toBe(3);
    ls = hoanTac(hoanTac(ls));
    expect(ls.hienTai).toBe(d0);
    expect(hoanTac(ls)).toBe(ls);
  });
  it('kéo liên tục cùng khoá ⇒ một bước; quá cửa sổ ⇒ bước mới; lệnh mới xoá nhánh làm lại', () => {
    let ls = lichSuMoi(d0);
    ls = thucHienLenh(ls, { loai: 'datAmThanh', amLuong: 0.5 }, 100, 'am', 0).ls;
    ls = thucHienLenh(ls, { loai: 'datAmThanh', amLuong: 0.6 }, 100, 'am', 300).ls;
    ls = thucHienLenh(ls, { loai: 'datAmThanh', amLuong: 0.7 }, 100, 'am', 600).ls;
    expect(ls.truoc).toHaveLength(1);
    ls = thucHienLenh(ls, { loai: 'datAmThanh', amLuong: 0.8 }, 100, 'am', 5000).ls;
    expect(ls.truoc).toHaveLength(2);
    ls = hoanTac(ls);
    expect(ls.sau).toHaveLength(1);
    ls = ghiLichSu(ls, { ...ls.hienTai, mocNguon: [1] }, null, 6000);
    expect(ls.sau).toHaveLength(0);
  });
  it('lệnh lỗi không ghi lịch sử', () => {
    const ls = lichSuMoi(d0);
    const r = thucHienLenh(ls, { loai: 'xoaLop', id: 'x' }, 100, null, 0);
    expect(r.ls).toBe(ls);
    expect(r.kq.loi).toBeTruthy();
  });

  it('âm thanh phụ từ kho: thêm, sửa, kẹp theo độ dài tệp, dời khi cắt bỏ phía trước, xoá', () => {
    const d0 = duAnMoi(100);
    const r = apDung(d0, { loai: 'themAmPhu', khoId: 'nhac-nen/x', tep: 'am-thanh/nhac/x.mp3', batDau: 10, thoiLuongTep: 30, lufs: -10 });
    expect(r.loi).toBeUndefined();
    const am = r.duAn.amPhu[0];
    expect([am.batDau, am.ketThuc, am.amLuong, am.kieu]).toEqual([10, 40, 0.3, 'nhac']);
    expect(apDung(d0, { loai: 'themAmPhu', khoId: 'x', tep: '../ngoai.mp3', batDau: 0, thoiLuongTep: 3 }).loi).toBeTruthy();
    // Không lặp ⇒ không kéo dài quá tệp; lặp ⇒ được.
    expect(apDung(r.duAn, { loai: 'suaAmPhu', id: am.id, thayDoi: { ketThuc: 90 } }).duAn.amPhu[0].ketThuc).toBe(40);
    const lap = apDung(r.duAn, { loai: 'suaAmPhu', id: am.id, thayDoi: { lapLai: true, ketThuc: 90 } }).duAn;
    expect(lap.amPhu[0].ketThuc).toBe(90);
    const cat = apDung(lap, { loai: 'catBoDoan', a: 0, b: 5 }).duAn;
    expect([cat.amPhu[0].batDau, cat.amPhu[0].ketThuc]).toEqual([5, 85]);
    expect(apDung(cat, { loai: 'xoaAmPhu', id: am.id }).duAn.amPhu).toHaveLength(0);
  });

  it('bắt nhịp ⇒ mốc; tự cắt theo nhịp rải đoạn con có sao mỗi N beat từ phách mạnh', () => {
    let d = apDung(duAnMoi(100), { loai: 'themDanhDau', t: 150 }).duAn; // giây dựng không bị kẹp theo video chính
    expect(d.danhDau[0].t).toBe(150);
    d = apDung(d, { loai: 'datMocNhip', beat: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], downbeat: [1, 3] }).duAn;
    expect(d.danhDau.filter((x) => x.loai === 'downbeat').map((x) => x.t)).toEqual([1, 3]);
    expect(d.danhDau.some((x) => x.t === 150 && x.loai === 'tay')).toBe(true);
    expect(apDung(d, { loai: 'catTheoNhip' }).loi).toMatch(/đoạn con/);
    d = apDung(d, { loai: 'themDoanCon', a: 10, b: 20, sao: 3 }).duAn;
    d = apDung(d, { loai: 'themDoanCon', a: 50, b: 51, sao: 5 }).duAn;
    d = apDung(d, { loai: 'themDoanCon', a: 70, b: 80, sao: 0 }).duAn;
    const r = apDung(d, { loai: 'catTheoNhip', moiN: 2, den: 5, tatTieng: true }, 100).duAn;
    // Mốc cắt: 0, 1 (phách mạnh đầu), 2, 3, 4, 5 ⇒ 5 clip; 5 sao trước, rồi 3 sao, xoay vòng; đoạn 0 sao bị bỏ.
    expect(r.chuoi.map((c) => [c.a, c.b])).toEqual([[50, 51], [10, 11], [50, 51], [11, 12], [50, 51]]);
    expect(r.chuoi.every((c) => c.tat)).toBe(true);
  });

  it('cắt khoảng lặng theo giây nguồn, giữ đệm mỗi đầu, mọi clip cùng nguồn', () => {
    let d = duAnMoi(100); // một clip 0–100
    d = apDung(d, { loai: 'datAmThanh', khuNhieu: true, chuanHoa: true }).duAn;
    expect(d.amThanh).toMatchObject({ khuNhieu: true, chuanHoa: true, giamNhacKhiNoi: true });
    const r = apDung(d, { loai: 'catKhoangLang', khoang: [{ nguon: '', a: 10, b: 12 }, { nguon: '', a: 50, b: 50.2 }, { nguon: 'khac', a: 0, b: 90 }], dem: 0.25 }, 100).duAn;
    // 10.25–11.75 bị bỏ (1,5 s); đoạn 0,2 s quá ngắn; nguồn khác không đụng.
    expect(r.chuoi.map((c) => [c.a, c.b])).toEqual([[0, 10.25], [11.75, 100]]);
    expect(apDung(d, { loai: 'catKhoangLang', khoang: [{ nguon: '', a: 0, b: 100 }], dem: 0 }).loi).toMatch(/im lặng/);
  });

  it('tốc độ clip dồn phần sau; chuyển cảnh cho mọi chỗ nối; màu + hiệu ứng nhịp đi qua chuẩn hoá', () => {
    let d = duAnMoi(20);
    d = apDung(d, { loai: 'catTai', t: 10 }).duAn;
    d = apDung(d, { loai: 'themDanhDau', t: 15 }).duAn;
    const id = d.chuoi[0].id;
    d = apDung(d, { loai: 'suaClip', id, toc: 2 }, 20).duAn;
    expect(tongDaiChuoi(d.chuoi)).toBe(15);
    expect(d.danhDau[0].t).toBe(10); // mốc ở clip sau dồn lên 5 s
    d = apDung(d, { loai: 'suaClip', id, toc: 1, duongCong: 'bullet' }, 20).duAn;
    expect(d.chuoi[0].toc).toBeUndefined();
    expect(d.chuoi[0].duongCong).toBe('bullet');
    expect(tongDaiChuoi(d.chuoi)).toBeGreaterThan(20);
    d = apDung(d, { loai: 'chuyenCanhTatCa', kieu: 'whip-trai', dai: 0.4 }).duAn;
    expect(d.chuoi[0].chuyen).toBeUndefined();
    expect(d.chuoi[1].chuyen).toEqual({ kieu: 'whip-trai', dai: 0.4 });
    d = apDung(d, { loai: 'suaClip', id: d.chuoi[1].id, chuyen: null, chuyenDong: 'zoom-vao' }).duAn;
    expect(d.chuoi[1].chuyen).toBeUndefined();
    expect(d.chuoi[1].chuyenDong).toBe('zoom-vao');
    d = apDung(d, { loai: 'datMau', thayDoi: { lut: 'mau/am-ap.cube', hat: 5, nhietDo: 0.4 } }).duAn;
    expect(d.mau).toMatchObject({ lut: 'mau/am-ap.cube', hat: 1, nhietDo: 0.4 });
    expect(apDung(d, { loai: 'datMau', thayDoi: { lut: '../../etc/x.cube' } }).duAn.mau.lut).toBeNull();
    d = apDung(d, { loai: 'datHieuUngNhip', thayDoi: { punch: 0.7, theo: 'beat' } }).duAn;
    expect(d.hieuUngNhip).toMatchObject({ punch: 0.7, theo: 'beat', rung: 0 });
  });

  it('khung hoá: đặt khoá lấy giá trị đang hiện, kéo cập nhật đúng khoá, xoá hết giữ vị trí đang thấy', () => {
    let d = duAnMoi(20);
    const r = apDung(d, { loai: 'themChu', noiDung: 'A', batDau: 2, ketThuc: 8, kieu: { x: 0.2, y: 0.5 } });
    d = r.duAn;
    const id = r.idMoi!;
    d = apDung(d, { loai: 'datKhoa', id, t: 2 }).duAn;
    d = apDung(d, { loai: 'datKhoa', id, t: 6, thayDoi: { x: 0.8, tiLe: 2, em: 'tuyen' } }).duAn;
    const l = d.lop[0];
    expect(l.khoa).toHaveLength(2);
    expect(l.khoa![0]).toMatchObject({ t: 0, x: 0.2, tiLe: 1 });
    expect(l.khoa![1]).toMatchObject({ t: 4, x: 0.8, tiLe: 2 });
    d = apDung(d, { loai: 'datKhoa', id, t: 6.005, thayDoi: { y: 0.3 } }).duAn; // cùng khoá (±1 khung)
    expect(d.lop[0].khoa).toHaveLength(2);
    expect(d.lop[0].khoa![1].y).toBe(0.3);
    d = apDung(d, { loai: 'suaLop', id, thayDoi: { hoatHinh: { vao: 'nhoe', daiVao: 0.4 }, chuDong: { kieu: 'karaoke' } } as never }).duAn;
    expect(d.lop[0].hoatHinh).toMatchObject({ vao: 'nhoe', ra: 'khong', daiVao: 0.4 });
    d = apDung(d, { loai: 'suaLop', id, thayDoi: { chuDong: { daiTu: 0.6 } } as never }).duAn; // gộp sâu
    expect(d.lop[0]).toMatchObject({ chuDong: { kieu: 'karaoke', daiTu: 0.6 } });
    d = apDung(d, { loai: 'xoaKhoa', id }).duAn;
    expect(d.lop[0].khoa).toBeUndefined();
    expect(d.lop[0].x).toBeCloseTo(0.2, 5);
  });
});
