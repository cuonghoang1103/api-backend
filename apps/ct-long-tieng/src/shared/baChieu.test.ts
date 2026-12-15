import { describe, expect, it } from 'vitest';
import { chuDemSo, chuanHoaBaChieu, dinhDangSo, khoangDongMoRong, mayQuayThiSai, tuThe3d } from './baChieu';
import { chiaKhungPhu, chuanHoaDuAn, chuanHoaLop, duAnMoi } from './duAn';
import { khoangDong } from './hoatHinh';
import { apDung } from './lenh';
import { MAU_MOTION, mauChuTren, taoMotion } from './motion';

describe('chuẩn hoá 3D / parallax / đếm số', () => {
  it('baChieu: kẹp số, bỏ giá trị lạ, true = mặc định', () => {
    expect(chuanHoaBaChieu({ day: 9, chatLieu: 'vang', dong: 'xoay', tocDo: -1, nghiengX: 200, mauCanh: 'red' }))
      .toEqual({ day: 1, chatLieu: 'kim-loai', dong: 'xoay', tocDo: 0.1, nghiengX: 80, nghiengY: 0 });
    expect(chuanHoaBaChieu(true)?.dong).toBe('lac');
    expect(chuanHoaBaChieu(null)).toBeUndefined();
  });
  it('baChieu.hdri: chỉ đường dẫn kho .hdr hợp lệ; kẹp độ sáng / góc xoay; suaLop hdri null ⇒ về môi trường mặc định', () => {
    expect(chuanHoaBaChieu({ hdri: '3d/hdri/studio_small_08_2k.hdr', hdriSang: 9, hdriXoay: -400 }))
      .toMatchObject({ hdri: '3d/hdri/studio_small_08_2k.hdr', hdriSang: 3, hdriXoay: -180 });
    for (const xau of ['../x.hdr', '/etc/x.hdr', '3d/hdri/x.exr', 'https://a/x.hdr']) expect(chuanHoaBaChieu({ hdri: xau })?.hdri).toBeUndefined();
    expect(chuanHoaBaChieu({ hdriSang: 2 })).not.toHaveProperty('hdriSang');
    let d = duAnMoi(10);
    d = apDung(d, { loai: 'themChu3d', noiDung: 'HDRI', batDau: 0, baChieu: { hdri: '3d/hdri/a_2k.hdr' } }).duAn;
    const id = d.lop[0].id;
    d = apDung(d, { loai: 'suaLop', id, thayDoi: { baChieu: { hdriSang: 1.5 } } }).duAn;
    expect(d.lop[0].loai === 'chu' && d.lop[0].baChieu).toMatchObject({ hdri: '3d/hdri/a_2k.hdr', hdriSang: 1.5, hdriXoay: 0 });
    d = apDung(d, { loai: 'suaLop', id, thayDoi: { baChieu: { hdri: null } } }).duAn;
    expect(d.lop[0].loai === 'chu' && d.lop[0].baChieu).not.toHaveProperty('hdri');
    expect(chuanHoaDuAn(JSON.parse(JSON.stringify(apDung(duAnMoi(5), { loai: 'themChu3d', noiDung: 'A', batDau: 0, baChieu: { hdri: '3d/hdri/a_2k.hdr', hdriXoay: 90 } }).duAn))).lop[0])
      .toMatchObject({ baChieu: { hdri: '3d/hdri/a_2k.hdr', hdriXoay: 90 } });
  });
  it('lớp chữ giữ baChieu / demSo / neo qua chuanHoaLop; lớp đếm số có noiDung = số cuối', () => {
    const l = chuanHoaLop({ loai: 'chu', noiDung: 'x', batDau: 0, ketThuc: 4, neo: 'trai', baChieu: { chatLieu: 'neon', dong: 'bay-vao' }, demSo: { tu: 0, den: 1250000, sau: ' ₫' } }, 0);
    expect(l?.loai).toBe('chu');
    if (l?.loai !== 'chu') return;
    expect(l.baChieu).toMatchObject({ chatLieu: 'neon', dong: 'bay-vao', day: 0.5 });
    expect(l.neo).toBe('trai');
    expect(l.noiDung).toBe('1.250.000 ₫');
    // Lưu rồi đọc lại (main chuẩn hoá cả dự án) không làm rơi trường mới.
    const d = chuanHoaDuAn(JSON.parse(JSON.stringify({ ...duAnMoi(10), lop: [l] })), 10);
    expect(d.lop[0]).toEqual(l);
  });
  it('lớp ảnh: thiSai cần tệp chiều sâu hợp lệ; có thiSai thì bỏ baChieu', () => {
    const a = chuanHoaLop({ loai: 'anh', tep: 'abcdef12.png', tiLe: 1.5, thiSai: { tep: '../x.png' }, baChieu: true }, 0);
    expect(a && 'thiSai' in a).toBe(false);
    expect(a && a.loai === 'anh' && a.baChieu?.chatLieu).toBe('kim-loai');
    const b = chuanHoaLop({ loai: 'anh', tep: 'abcdef12.png', tiLe: 1.5, thiSai: { tep: 'abcdef0123456789.png', kieu: 'vong', manh: 5 }, baChieu: true }, 0);
    expect(b && b.loai === 'anh' && b.thiSai).toEqual({ tep: 'abcdef0123456789.png', kieu: 'vong', manh: 1, tocDo: 1 });
    expect(b && 'baChieu' in b).toBe(false);
  });
});

describe('chuyển động theo thời gian', () => {
  const bc = (dong: string) => chuanHoaBaChieu({ dong })!;
  it('xoay: một vòng mỗi 4 giây; bay vào: hết 1,2 s thì đứng tại chỗ', () => {
    expect(tuThe3d(bc('xoay'), 1).ry).toBeCloseTo(90);
    const dau = tuThe3d(bc('bay-vao'), 0);
    expect(dau.xa).toBeGreaterThan(4);
    expect(dau.doMo).toBe(0);
    expect(tuThe3d(bc('bay-vao'), 1.2)).toEqual({ rx: 0, ry: 0, xa: 0, dy: 0, doMo: 1 });
  });
  it('khoangDong: xoay = suốt lớp, bay vào = đoạn đầu, đứng yên = không', () => {
    const l = { batDau: 2, ketThuc: 7, x: 0.5, y: 0.5, xoay: 0, doMo: 1 };
    expect(khoangDong({ ...l, baChieu: bc('xoay') })).toEqual([[2, 7]]);
    expect(khoangDong({ ...l, baChieu: bc('bay-vao') })).toEqual([[2, 3.2]]);
    expect(khoangDong({ ...l, baChieu: bc('khong') })).toEqual([]);
    expect(khoangDongMoRong({ ...l, demSo: { tu: 0, den: 9, thapPhan: 0, truoc: '', sau: '', dai: 0, nhom: true } })).toEqual([[2, 6]]);
  });
  it('bản xuất chia lớp 3D xoay thành từng khung 1/30 s', () => {
    const d = apDung(duAnMoi(10), { loai: 'themChu3d', noiDung: 'CT', batDau: 0, ketThuc: 1, baChieu: { dong: 'xoay' } }).duAn;
    const ds = chiaKhungPhu(d, [], [], 0, 2);
    expect(ds.filter((x) => x.khoa !== '').length).toBe(30);
    expect(new Set(ds.map((x) => x.khoa)).size).toBe(31);
  });
  it('máy quay parallax: lia ngang đi từ −m tới +m, dolly tăng dần', () => {
    const ts = { tep: 'abcdef12.png', kieu: 'lia-ngang' as const, manh: 1, tocDo: 1 };
    expect(mayQuayThiSai(ts, 0, 4).dx).toBeCloseTo(-0.05);
    expect(mayQuayThiSai(ts, 4, 4).dx).toBeCloseTo(0.05);
    const z = { ...ts, kieu: 'zoom' as const };
    expect(mayQuayThiSai(z, 4, 4).tien).toBeGreaterThan(mayQuayThiSai(z, 1, 4).tien);
  });
});

describe('đếm số', () => {
  it('định dạng kiểu Việt: chấm hàng nghìn, phẩy thập phân', () => {
    expect(dinhDangSo(1234567.891, 2, true)).toBe('1.234.567,89');
    expect(dinhDangSo(-1500, 0, true)).toBe('−1.500');
    expect(dinhDangSo(1500, 0, false)).toBe('1500');
  });
  it('chạy từ A tới B rồi dừng đúng B', () => {
    const ds = { tu: 0, den: 200, thapPhan: 0, truoc: '+', sau: '%', dai: 2, nhom: true };
    expect(chuDemSo(ds, 0, 5)).toBe('+0%');
    expect(chuDemSo(ds, 2, 5)).toBe('+200%');
    expect(chuDemSo(ds, 99, 5)).toBe('+200%');
    const giua = Number(chuDemSo(ds, 1, 5).replace(/[+%]/g, ''));
    expect(giua).toBeGreaterThan(100);
    expect(giua).toBeLessThan(200);
  });
});

describe('mẫu motion', () => {
  it('mọi mẫu sinh lớp hợp lệ ở cả 16:9 và 9:16, nằm trong khung', () => {
    for (const mau of MAU_MOTION) for (const R of [16 / 9, 9 / 16, 1]) {
      const ds = taoMotion({ mau, batDau: 3 }, R);
      expect(ds.length).toBeGreaterThan(0);
      for (const tho of ds) {
        const l = chuanHoaLop(tho, 0)!;
        expect(l).not.toBeNull();
        expect(l.batDau).toBeGreaterThanOrEqual(3);
        expect(l.x).toBeGreaterThan(0);
        expect(l.x).toBeLessThan(1);
        expect(l.y).toBeGreaterThan(0.05);
        expect(l.y).toBeLessThan(0.95);
      }
    }
  });
  it('lệnh themMotion: một lệnh thêm cả nhóm; chữ + màu theo tham số; mẫu lạ báo lỗi', () => {
    const d0 = duAnMoi(20);
    const kq = apDung(d0, { loai: 'themMotion', mau: 'lower-third', batDau: 1, chu: ['Cường', 'Dev'], mau1: '#ff0055', mau2: '#101010' });
    expect(kq.loi).toBeUndefined();
    expect(kq.duAn.lop).toHaveLength(4);
    const chu = kq.duAn.lop.filter((l) => l.loai === 'chu');
    expect(chu.map((l) => l.loai === 'chu' && l.noiDung)).toEqual(['Cường', 'Dev']);
    expect(chu.every((l) => l.loai === 'chu' && l.neo === 'trai')).toBe(true);
    expect(kq.duAn.lop[1].loai === 'hinh' && kq.duAn.lop[1].mau).toBe('#ff0055');
    expect(apDung(d0, { loai: 'themMotion', mau: 'la' as never, batDau: 0 }).loi).toMatch(/Không có mẫu/);
    const dem = apDung(d0, { loai: 'themMotion', mau: 'dem-so', batDau: 0, tu: 0, den: 5000, sau: '+', chu: ['lượt xem'] }).duAn.lop;
    expect(dem[0].loai === 'chu' && dem[0].demSo?.den).toBe(5000);
    expect(dem[0].loai === 'chu' && dem[0].noiDung).toBe('5.000+');
    const y = apDung(d0, { loai: 'themMotion', mau: 'gach-dau-dong', batDau: 0, chu: ['a', 'b', 'c', 'd'] }).duAn.lop;
    expect(y).toHaveLength(8);
    expect(y[6].batDau).toBeGreaterThan(y[0].batDau);
  });
  it('suaLop bật / tắt 3D và đếm số', () => {
    let d = apDung(duAnMoi(10), { loai: 'themChu', noiDung: 'A', batDau: 0 }).duAn;
    const id = d.lop[0].id;
    d = apDung(d, { loai: 'suaLop', id, thayDoi: { baChieu: { chatLieu: 'bong' } } }).duAn;
    d = apDung(d, { loai: 'suaLop', id, thayDoi: { baChieu: { dong: 'xoay' } } }).duAn;
    expect(d.lop[0].loai === 'chu' && d.lop[0].baChieu).toMatchObject({ chatLieu: 'bong', dong: 'xoay' });
    d = apDung(d, { loai: 'suaLop', id, thayDoi: { baChieu: null } }).duAn;
    expect('baChieu' in d.lop[0]).toBe(false);
  });
  it('chữ trên nút tự chọn sáng / tối theo nền', () => {
    expect(mauChuTren('#ffee00')).toBe('#0b1220');
    expect(mauChuTren('#102040')).toBe('#ffffff');
  });
});
