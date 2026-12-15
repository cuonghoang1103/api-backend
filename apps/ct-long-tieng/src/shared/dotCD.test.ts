import { describe, expect, it } from 'vitest';
import { gomCum, lenhPhuDeDong, tuTrenTimeline } from './phuDeDong';
import { MAU_DU_AN } from './mauDuAn';
import { chuDeHomNay, thongKe } from './thuThach';
import { apDung } from './lenh';
import { duAnMoi } from './duAn';

describe('phụ đề động', () => {
  const tu = [{ a: 0, b: 0.3, w: ' Xin' }, { a: 0.3, b: 0.6, w: ' chào,' }, { a: 0.7, b: 1, w: ' hôm' }, { a: 1, b: 1.2, w: ' nay' }, { a: 3, b: 3.3, w: ' học' }];
  it('đặt từ theo clip (bỏ phần bị cắt, dồn giây dựng)', () => {
    const ra = tuTrenTimeline([{ id: 'c1', nguon: '', a: 0.65, b: 5, amLuong: 1, tat: false }], () => tu);
    expect(ra.map((x) => x.w)).toEqual(['hôm', 'nay', 'học']);
    expect(ra[0].a).toBeCloseTo(0.05);
  });
  it('gom cụm ngắt ở dấu phẩy + khoảng nghỉ', () => {
    expect(gomCum(tu.map((x) => ({ ...x, w: x.w.trim() }))).map((c) => c.length)).toEqual([2, 2, 1]);
  });
  it('lệnh tạo lớp chữ động áp được', () => {
    let d = duAnMoi(5);
    for (const l of lenhPhuDeDong(tu.map((x) => ({ ...x, w: x.w.trim() })), 'karaoke')) d = apDung(d, l, 5).duAn;
    expect(d.lop).toHaveLength(3);
    const l0 = d.lop[0];
    expect(l0.loai === 'chu' && l0.chuDong?.kieu).toBe('karaoke');
    expect(l0.loai === 'chu' && l0.chuDong?.tu).toEqual([0, 0.3]);
  });
});

describe('mẫu dự án + thử thách', () => {
  it('mọi mẫu áp sạch', () => {
    for (const [k, m] of Object.entries(MAU_DU_AN)) {
      let d = duAnMoi(20);
      for (const l of m.lenh) { const r = apDung(d, l, 20); expect(r.loi, `${k} ${l.loai}`).toBeUndefined(); d = r.duAn; }
    }
  });
  it('chủ đề theo ngày ổn định + thống kê', () => {
    const d = new Date('2026-12-15T10:00:00');
    expect(chuDeHomNay(d)).toEqual(chuDeHomNay(new Date('2026-12-15T22:00:00')));
    const t = thongKe(['2026-12-13', '2026-12-14', '2026-12-15', '2026-11-02'], {}, d);
    expect(t).toMatchObject({ tuanNay: 2, thangNay: 3, tong: 4, ngayDaiNhat: 3 });
  });
});

describe('một lượt AI = một bước ⌘Z', () => {
  it('khoá luot: gộp cả khi các lệnh cách nhau rất lâu; khoá thường vẫn theo cửa sổ 800 ms', async () => {
    const { ghiLichSu, hoanTac, lichSuMoi, TIEN_TO_LUOT } = await import('./lenh');
    const d0 = duAnMoi(10);
    let ls = lichSuMoi(d0);
    const k = `${TIEN_TO_LUOT}ai-1`;
    for (let i = 0; i < 5; i += 1) ls = ghiLichSu(ls, apDung(ls.hienTai, { loai: 'datMau', thayDoi: { hat: (i + 1) / 10 } }, 10).duAn, k, i * 60_000);
    expect(ls.truoc).toHaveLength(1);
    expect(hoanTac(ls).hienTai).toBe(d0);
    let l2 = lichSuMoi(d0);
    for (let i = 0; i < 3; i += 1) l2 = ghiLichSu(l2, apDung(l2.hienTai, { loai: 'datMau', thayDoi: { hat: (i + 1) / 10 } }, 10).duAn, 'keo', i * 5000);
    expect(l2.truoc).toHaveLength(3);
  });
});

describe('tệp kho: preset motion / mẫu dự án', () => {
  it('đọc, dời thời gian, thay $i, áp sạch', async () => {
    const { docPresetMotion, dichLenh, thayThamChieu, docMauDuAnKho } = await import('./mauDuAn');
    expect(docPresetMotion({ lenh: [] })).toBeNull();
    const ds = docPresetMotion({ phienBan: 1, lenh: [
      { loai: 'themChu', noiDung: 'Chào', batDau: 0, ketThuc: 2 },
      { loai: 'datKhoa', id: '$0', t: 0.5, tiLe: 1.4 },
      { khong: 'phai lenh' },
    ] })!;
    expect(ds).toHaveLength(2);
    let d = duAnMoi(20);
    const idMoi: Array<string | undefined> = [];
    for (const l of dichLenh(ds, 5)) { const r = apDung(d, thayThamChieu(l, idMoi), 20); expect(r.loi).toBeUndefined(); d = r.duAn; idMoi.push(r.idMoi); }
    const l0 = d.lop[0];
    expect([l0.batDau, l0.ketThuc]).toEqual([5, 7]);
    expect(l0.khoa?.[0]?.t ?? (l0 as { khoa?: Array<{ t: number }> }).khoa?.[0]?.t).toBeDefined();
    const md = docMauDuAnKho({ phienBan: 1, ten: 'Vlog', lenh: [{ loai: 'datKhung', khung: '9:16' }], viec: ['cat-tu-dem', 'xoa-o-cung'], nhac: { tim: 'lofi', amLuong: 3 } })!;
    expect(md.viec).toEqual(['cat-tu-dem']);
    expect(md.nhac?.amLuong).toBe(1);
  });
});
