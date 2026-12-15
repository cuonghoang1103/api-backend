import { describe, expect, it } from 'vitest';
import { chiaKhungPhu, chuanHoaDuAn, duAnMoi, type DuAn } from './duAn';
import { apDung, lichSuMoi, thucHienLenh, hoanTac } from './lenh';
import { tongDaiChuoi, batDauClip } from './chuoi';
import { khungKhoi, locTimeline, thanhVien } from './khoi';
import { apVai, duAnStem, tenTepVai, vaiCoTieng, vaiLop } from './vai';

/** Dự án mẫu: 3 clip (0–10, 10–20, 20–30), 2 lớp chữ, 1 hình, 1 video phủ, nhạc + sfx. */
function mau(): DuAn {
  const d = duAnMoi(30);
  let x: DuAn = { ...d, chuoi: [{ id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false }, { id: 'c2', nguon: '', a: 10, b: 20, amLuong: 1, tat: false }, { id: 'c3', nguon: '', a: 20, b: 30, amLuong: 1, tat: false }] };
  x = apDung(x, { loai: 'themChu', noiDung: 'A', batDau: 11, ketThuc: 14 }).duAn; // l1
  x = apDung(x, { loai: 'themChu', noiDung: 'B', batDau: 2, ketThuc: 5 }).duAn; // l2
  x = apDung(x, { loai: 'themHinh', kieu: 'khung', batDau: 12, ketThuc: 25 }).duAn; // l3 (cắt ngang mép 20)
  x = apDung(x, { loai: 'themVideoPhu', nguon: 'muc-b', a: 5, b: 8, batDau: 15 }).duAn; // vp1 15–18
  x = apDung(x, { loai: 'themAmPhu', khoId: 'k', tep: 'nhac/a.mp3', kieu: 'nhac', batDau: 0, ketThuc: 30, thoiLuongTep: 60 }).duAn; // am1
  x = apDung(x, { loai: 'themAmPhu', khoId: 'k', tep: 'sfx/b.wav', kieu: 'sfx', batDau: 12, thoiLuongTep: 1 }).duAn; // am2 12–13
  return x;
}

describe('chuẩn hoá nhãn khối / vai', () => {
  it('giữ nhãn hợp lệ, bỏ nhãn lạ, bỏ khối rỗng', () => {
    const d = mau();
    const tho = { ...d, khoi: [{ id: 'k1', ten: 'A' }, { id: 'k2', ten: 'Rỗng' }, { id: 'bad', ten: 'x' }], lop: d.lop.map((l, i) => (i === 0 ? { ...l, khoi: 'k1', vai: 'chu' } : i === 1 ? { ...l, khoi: 'k9', vai: 'Sai Vai' } : l)) };
    const c = chuanHoaDuAn(JSON.parse(JSON.stringify(tho)));
    expect(c.khoi).toEqual([{ id: 'k1', ten: 'A' }]);
    expect(c.lop[0].khoi).toBe('k1');
    expect(c.lop[0].vai).toBe('chu');
    expect(c.lop[1].khoi).toBeUndefined();
    expect(c.lop[1].vai).toBeUndefined();
  });
  it('cấu hình vai: vai riêng, tắt, thu gọn, mặc định; trống ⇒ bỏ trường', () => {
    const c = chuanHoaDuAn({ ...mau(), vai: { rieng: [{ id: 'phong-van', ten: 'Phỏng vấn', mau: 9 }, { id: 'thoai', ten: 'trùng' }], tat: ['nhac', 'lạ'], thuGon: ['chu'], macDinh: { clip: 'phong-van', nhac: 'nhac' } } });
    expect(c.vai).toEqual({ rieng: [{ id: 'phong-van', ten: 'Phỏng vấn', mau: 1 }], tat: ['nhac'], thuGon: ['chu'], macDinh: { clip: 'phong-van' } });
    expect(chuanHoaDuAn({ ...mau(), vai: { rieng: [], tat: [], thuGon: [], macDinh: {} } }).vai).toBeUndefined();
  });
});

describe('gộp / tách khối giữ đúng thời điểm', () => {
  it('gộp theo ids rồi tách ⇒ trở về y như cũ', () => {
    const d = mau();
    const g = apDung(d, { loai: 'gopKhoi', ids: ['c2', 'l1', 'vp1', 'am2'], ten: 'Đoạn giữa' });
    expect(g.loi).toBeUndefined();
    expect(g.idMoi).toBe('k1');
    expect(g.duAn.khoi).toEqual([{ id: 'k1', ten: 'Đoạn giữa' }]);
    expect(thanhVien(g.duAn, 'k1')).toEqual({ clip: ['c2'], lop: ['l1'], videoPhu: ['vp1'], amPhu: ['am2'] });
    expect(khungKhoi(g.duAn, 'k1')).toMatchObject({ a: 10, b: 20, coClip: true, so: 4 });
    const t = apDung(g.duAn, { loai: 'tachKhoi', id: 'k1' });
    expect(t.duAn).toEqual(d);
  });
  it('clip rãnh chính không liền nhau ⇒ lỗi', () => {
    expect(apDung(mau(), { loai: 'gopKhoi', ids: ['c1', 'c3'] }).loi).toMatch(/liền nhau/);
  });
  it('gộp theo khoảng: tách mục cắt ngang mép, khối phủ đúng [tu, den], tổng độ dài giữ nguyên', () => {
    const d = mau();
    const g = apDung(d, { loai: 'gopKhoi', tu: 15, den: 22 });
    expect(g.loi).toBeUndefined();
    const k = khungKhoi(g.duAn, g.idMoi!)!;
    expect(k.a).toBeCloseTo(15, 6);
    expect(k.b).toBeCloseTo(22, 6);
    expect(tongDaiChuoi(g.duAn.chuoi)).toBeCloseTo(30, 6);
    // Lớp hình 12–25 bị tách ở 15 và 22 ⇒ ba mảnh nối liền, mảnh giữa thuộc khối.
    const hinh = g.duAn.lop.filter((l) => l.loai === 'hinh').sort((a, b) => a.batDau - b.batDau);
    expect(hinh.map((l) => [l.batDau, l.ketThuc])).toEqual([[12, 15], [15, 22], [22, 25]]);
    expect(hinh[1].khoi).toBe(g.idMoi);
    // Nhạc nền 0–30 bị tách, nửa giữa bắt đầu đọc tệp từ giây 15 (liền mạch).
    const nhac = g.duAn.amPhu.filter((m) => m.kieu === 'nhac').sort((a, b) => a.batDau - b.batDau);
    expect(nhac.map((m) => [m.batDau, m.ketThuc, m.a])).toEqual([[0, 15, 0], [15, 22, 15], [22, 30, 22]]);
  });
  it('gộp khối không đổi khung phủ (xem trước = bản xuất cùng danh sách)', () => {
    const d = mau();
    const g = apDung(d, { loai: 'gopKhoi', ids: ['c2', 'l1', 'l3', 'vp1'] }).duAn;
    expect(chiaKhungPhu(g, [], [], 0, 30)).toEqual(chiaKhungPhu(d, [], [], 0, 30));
  });
  it('khối lồng nhau: gộp khối vào khối, tách khối ngoài ⇒ khối trong lên cấp gốc', () => {
    let d = apDung(mau(), { loai: 'gopKhoi', ids: ['l1', 'am2'] }).duAn; // k1
    d = apDung(d, { loai: 'gopKhoi', ids: ['k1', 'c2', 'vp1'], ten: 'Ngoài' }).duAn; // k2 ⊃ k1
    expect(d.khoi).toEqual([{ id: 'k1', ten: 'Khối 1', cha: 'k2' }, { id: 'k2', ten: 'Ngoài' }]);
    expect(thanhVien(d, 'k2').lop).toEqual(['l1']);
    const t = apDung(d, { loai: 'tachKhoi', id: 'k2' }).duAn;
    expect(t.khoi).toEqual([{ id: 'k1', ten: 'Khối 1' }]);
    expect(t.lop.find((l) => l.id === 'l1')!.khoi).toBe('k1');
  });
});

describe('dời / cắt / xoá khối như một clip', () => {
  it('khối chỉ có lớp phủ: dời cả cụm cùng khoảng', () => {
    const g = apDung(mau(), { loai: 'gopKhoi', ids: ['l2', 'am2'] }).duAn;
    const r = apDung(g, { loai: 'suaKhoi', id: 'k1', dt: 3 }).duAn;
    expect(r.lop.find((l) => l.id === 'l2')).toMatchObject({ batDau: 5, ketThuc: 8 });
    expect(r.amPhu.find((m) => m.id === 'am2')).toMatchObject({ batDau: 15, ketThuc: 16 });
    const am = apDung(g, { loai: 'suaKhoi', id: 'k1', dt: -50 }).duAn;
    expect(Math.min(...am.lop.filter((l) => l.khoi).map((l) => l.batDau))).toBe(0);
  });
  it('khối có clip: cụm clip đổi chỗ trong chuỗi, thành viên phủ đi theo', () => {
    const g = apDung(mau(), { loai: 'gopKhoi', ids: ['c2', 'l1'] }).duAn;
    const r = apDung(g, { loai: 'suaKhoi', id: 'k1', batDau: 29 }).duAn; // về cuối
    expect(r.chuoi.map((c) => c.id)).toEqual(['c1', 'c3', 'c2']);
    expect(r.lop.find((l) => l.id === 'l1')).toMatchObject({ batDau: 21, ketThuc: 24 });
    expect(r.lop.find((l) => l.id === 'l2')).toMatchObject({ batDau: 2, ketThuc: 5 }); // không thuộc khối ⇒ đứng yên
    const v = apDung(g, { loai: 'suaKhoi', id: 'k1', batDau: 0 }).duAn; // về đầu
    expect(v.chuoi.map((c) => c.id)).toEqual(['c2', 'c1', 'c3']);
    expect(v.lop.find((l) => l.id === 'l1')).toMatchObject({ batDau: 1, ketThuc: 4 });
  });
  it('cắt khối tại t: nửa sau thành khối mới, không mục nào đổi giờ, tổng độ dài giữ nguyên', () => {
    const g = apDung(mau(), { loai: 'gopKhoi', ids: ['c2', 'l1', 'vp1'] }).duAn;
    const r = apDung(g, { loai: 'catKhoi', id: 'k1', t: 16 });
    expect(r.loi).toBeUndefined();
    const k2 = r.idMoi!;
    expect(khungKhoi(r.duAn, 'k1')).toMatchObject({ a: 10, b: 16 });
    expect(khungKhoi(r.duAn, k2)).toMatchObject({ a: 16, b: 20 });
    expect(tongDaiChuoi(r.duAn.chuoi)).toBeCloseTo(30, 6);
    expect(r.duAn.khoi!.find((k) => k.id === k2)!.ten).toBe('Khối 1 (2)');
    const vp = r.duAn.videoPhu.sort((a, b) => a.batDau - b.batDau);
    expect(vp.map((v) => [v.batDau, v.a, v.b, v.khoi])).toEqual([[15, 5, 6, 'k1'], [16, 6, 8, k2]]);
    expect(apDung(g, { loai: 'catKhoi', id: 'k1', t: 25 }).loi).toMatch(/TRONG khối/);
  });
  it('xoá khối: bỏ thành viên, clip ripple, lớp phía sau dồn lên', () => {
    const g = apDung(mau(), { loai: 'gopKhoi', ids: ['c2', 'l1', 'vp1', 'am2'] }).duAn;
    const r = apDung(g, { loai: 'xoaKhoi', id: 'k1' }).duAn;
    expect(r.chuoi.map((c) => c.id)).toEqual(['c1', 'c3']);
    expect(r.lop.map((l) => l.id)).toEqual(['l2', 'l3']);
    expect(r.lop.find((l) => l.id === 'l3')).toMatchObject({ batDau: 10, ketThuc: 15 }); // 12–25 bị xén phần 10–20
    expect(r.videoPhu).toHaveLength(0);
    expect(r.khoi).toBeUndefined();
    expect(apDung(apDung(mau(), { loai: 'gopKhoi', tu: 0, den: 30 }).duAn, { loai: 'xoaKhoi', id: 'k1' }).loi).toMatch(/MỌI clip/);
  });
  it('mỗi thao tác khối là MỘT bước hoàn tác', () => {
    let ls = lichSuMoi(mau());
    ls = thucHienLenh(ls, { loai: 'gopKhoi', tu: 15, den: 22 }, Infinity, null, 0).ls;
    expect(ls.truoc).toHaveLength(1);
    ls = thucHienLenh(ls, { loai: 'catKhoi', id: 'k1', t: 18 }, Infinity, null, 10_000).ls;
    expect(ls.truoc).toHaveLength(2);
    expect(hoanTac(hoanTac(ls)).hienTai).toEqual(mau());
  });
});

describe('timeline: khối đóng / mở', () => {
  it('khối đóng ⇒ thành viên phủ gom lại; mở ⇒ chỉ thành viên + mục rời trong khoảng', () => {
    const g = apDung(mau(), { loai: 'gopKhoi', ids: ['c2', 'l1', 'vp1', 'am2'] }).duAn;
    const dong = locTimeline(g, null);
    expect(dong.lop.map((l) => l.id)).toEqual(['l2', 'l3']);
    expect(dong.videoPhu).toHaveLength(0);
    expect(dong.chuoi).toBe(g.chuoi);
    const mo = locTimeline(g, 'k1');
    expect(mo.lop.map((l) => l.id)).toEqual(['l1', 'l3']); // l3 rời, chồng khoảng 10–20
    expect(mo.amPhu.map((m) => m.id)).toEqual(['am1', 'am2']);
  });
});

describe('vai', () => {
  it('vai mặc định theo loại + gán riêng + mặc định dự án', () => {
    let d = mau();
    expect(vaiLop(d, d.lop[0])).toBe('chu');
    expect(vaiLop(d, d.lop[2])).toBe('video');
    d = apDung(d, { loai: 'datVai', them: { ten: 'Phỏng vấn' } }).duAn;
    expect(d.vai!.rieng[0].id).toBe('phong-van');
    d = apDung(d, { loai: 'ganVai', ids: ['l1'], vai: 'Phỏng vấn' }).duAn;
    expect(vaiLop(d, d.lop[0])).toBe('phong-van');
    d = apDung(d, { loai: 'datVai', macDinh: { doHoa: 'chu' } }).duAn;
    expect(vaiLop(d, d.lop[2])).toBe('chu');
    expect(apDung(d, { loai: 'ganVai', ids: ['l1'], vai: 'không có' }).loi).toMatch(/Không có vai/);
    // Xoá vai riêng ⇒ mục về mặc định.
    d = apDung(d, { loai: 'datVai', xoa: 'phong-van' }).duAn;
    expect(d.lop[0].vai).toBeUndefined();
  });
  it('gán vai cho khối ⇒ mọi thành viên', () => {
    let d = apDung(mau(), { loai: 'gopKhoi', ids: ['l1', 'am2'] }).duAn;
    d = apDung(d, { loai: 'ganVai', ids: ['k1'], vai: 'broll' }).duAn;
    expect(d.lop.find((l) => l.id === 'l1')!.vai).toBe('broll');
    expect(d.amPhu.find((m) => m.id === 'am2')!.vai).toBe('broll');
  });
  it('tắt vai ⇒ ẩn / câm trong dự án hiệu lực; không vai nào tắt ⇒ chính đối tượng; lặp lại vô hại', () => {
    const d = mau();
    expect(apVai(d)).toBe(d);
    const t = apDung(apDung(d, { loai: 'batTatVai', vai: 'nhac', bat: false }).duAn, { loai: 'batTatVai', vai: 'Chữ', bat: false }).duAn;
    const h = apVai(t);
    expect(h.amPhu.find((m) => m.kieu === 'nhac')!.amLuong).toBe(0);
    expect(h.amPhu.find((m) => m.kieu === 'sfx')!.amLuong).toBe(1);
    expect(h.lop.filter((l) => l.an).map((l) => l.id)).toEqual(['l1', 'l2']);
    expect(h.chuoi.every((c) => !c.tat)).toBe(true);
    expect(apVai(h)).toEqual(h);
    // Lớp của vai tắt không vào khung phủ của bản xuất.
    expect(chiaKhungPhu(h, [], [], 0, 30).flatMap((x) => x.lop)).not.toContain('l1');
    const thoai = apVai(apDung(t, { loai: 'batTatVai', vai: 'thoai', bat: false }).duAn);
    expect(thoai.chuoi.every((c) => c.tat)).toBe(true);
    // Bật lại ⇒ như cũ.
    const lai = apDung(apDung(t, { loai: 'batTatVai', vai: 'nhac', bat: true }).duAn, { loai: 'batTatVai', vai: 'chu', bat: true }).duAn;
    expect(lai.vai).toBeUndefined();
    expect(apVai(lai)).toBe(lai);
  });
  it('stem: mỗi vai có tiếng một tệp, tệp chỉ chứa tiếng của vai đó', () => {
    const d = apDung(mau(), { loai: 'suaVideoPhu', id: 'vp1', thayDoi: { amLuong: 0.5 } }).duAn;
    expect(vaiCoTieng(d)).toEqual(['thoai', 'nhac', 'hieu-ung', 'broll']);
    const n = duAnStem(d, 'nhac');
    expect(n.chuoi.every((c) => c.tat)).toBe(true);
    expect(n.amPhu.map((m) => m.amLuong)).toEqual([0.3, 0]);
    expect(n.videoPhu[0].an).toBe(true);
    expect(n.amThanh.giamNhacKhiNoi).toBe(false);
    const g = duAnStem(d, 'thoai');
    expect(g.chuoi.every((c) => !c.tat)).toBe(true);
    expect(g.amPhu.every((m) => m.amLuong === 0)).toBe(true);
    // Vai đang tắt không có stem.
    expect(vaiCoTieng(apDung(d, { loai: 'batTatVai', vai: 'nhac', bat: false }).duAn)).toEqual(['thoai', 'hieu-ung', 'broll']);
    expect(tenTepVai('Thoại')).toBe('thoai');
    expect(tenTepVai('Hiệu ứng')).toBe('hieu-ung');
    expect(batDauClip(d.chuoi)).toEqual([0, 10, 20]);
  });
});
