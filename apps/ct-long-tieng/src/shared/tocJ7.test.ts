import { describe, expect, it } from 'vitest';
import { buocToc, camTai, catKhuc, chuanHoaDiemToc, daiDung, diemCuaPreset, dungTai, nguonTai, noiSuyDiem, tocGiuDai, tocTai } from './toc';
import { batDauClip, cauTheoChuoi, tachChuoiTai, tongDaiChuoi, viTriTrongChuoi, xoaKhoang } from './chuoi';
import { duAnMoi, chuanHoaDuAn, type Clip } from './duAn';
import { apDung } from './lenh';
import { chiaDoan, chuoiTrenTep, clipTrenTep, doanNguoc, khoaJ7, kiemYeuCauJ7, yeuCauJ7 } from './tepJ7';
import { dungLenhXuat } from './lenhXuat';

const clip = (x: Partial<Clip> = {}): Clip => ({ id: 'c1', nguon: '', a: 0, b: 10, amLuong: 1, tat: false, ...x });

describe('J7 — đường cong tự chỉnh', () => {
  it('nội suy Hermite đơn điệu: đi qua điểm, không vọt quá', () => {
    const ds: Array<[number, number]> = [[0, 1], [0.4, 0.3], [0.6, 0.3], [1, 1]];
    expect(noiSuyDiem(ds, 0)).toBeCloseTo(1, 9);
    expect(noiSuyDiem(ds, 0.4)).toBeCloseTo(0.3, 9);
    expect(noiSuyDiem(ds, 0.5)).toBeCloseTo(0.3, 9); // đoạn phẳng giữ phẳng
    for (let u = 0; u <= 1; u += 0.01) { const v = noiSuyDiem(ds, u); expect(v).toBeGreaterThanOrEqual(0.3 - 1e-9); expect(v).toBeLessThanOrEqual(1 + 1e-9); }
  });
  it('chuẩn hoá điểm: kẹp, sắp xếp, thêm điểm 0 và 1', () => {
    expect(chuanHoaDiemToc([[0.5, 20], [0.2, 0.01]])).toEqual([[0, 0.1], [0.2, 0.1], [0.5, 8], [1, 8]]);
    expect(chuanHoaDiemToc([[0.5, 1]])).toBeUndefined();
  });
  it('clip đường tự chỉnh: 24 đoạn, ánh xạ hai chiều khớp, chậm ở giữa ⇒ dài hơn', () => {
    const c = clip({ diemToc: [[0, 1], [0.4, 0.3], [0.6, 0.3], [1, 1]] });
    expect(buocToc(c)).toHaveLength(24);
    expect(daiDung(c)).toBeGreaterThan(15);
    expect(tocTai(c, 5)).toBeCloseTo(0.3, 2);
    for (const s of [0, 2.3, 5, 9.9]) expect(nguonTai(c, dungTai(c, s))).toBeCloseTo(s, 6);
  });
  it('preset mới jump-cut / flash-vao / flash-ra có điểm kéo được', () => {
    expect(diemCuaPreset('jump-cut').length).toBeGreaterThan(3);
    const j = clip({ duongCong: 'jump-cut' });
    expect(tocTai(j, 5)).toBeGreaterThan(3);
    expect(tocTai(j, 1)).toBeCloseTo(1, 1);
    expect(tocTai(clip({ duongCong: 'flash-vao' }), 0.1)).toBeGreaterThan(4);
    expect(tocTai(clip({ duongCong: 'flash-ra' }), 9.9)).toBeGreaterThan(4);
  });
  it('giữ độ dài: toc tự chỉnh để clip dài đúng như cũ', () => {
    const c = clip({ duongCong: 'hero' });
    const toc = tocGiuDai(c, 10);
    expect(daiDung({ ...c, toc })).toBeCloseTo(10, 1);
  });
  it('tắt tiếng đoạn đổi nhanh', () => {
    const c = clip({ duongCong: 'jump-cut', tiengToc: 'tat-nhanh' });
    expect(buocToc(c).some((x) => x.cam)).toBe(true);
    expect(buocToc(c).some((x) => !x.cam)).toBe(true);
    expect(camTai(c, 5)).toBe(true);
    expect(camTai(c, 0.5)).toBe(false);
  });
});

describe('J7 — tách giữ đường cong, chạy ngược, đóng băng', () => {
  it('tách clip có đường cong: tổng độ dài + ánh xạ giữ nguyên tuyệt đối', () => {
    const c = clip({ diemToc: [[0, 2], [0.5, 0.25], [1, 2]] });
    const T = daiDung(c);
    for (const x of [0.3, 0.5, 0.71]) {
      const r = tachChuoiTai([c], T * x);
      expect(tongDaiChuoi(r.chuoi)).toBeCloseTo(T, 9);
      const dau = batDauClip(r.chuoi);
      for (const t of [0.1, T * 0.4, T * 0.6, T - 0.1]) {
        const v1 = viTriTrongChuoi([c], t)!;
        const v2 = viTriTrongChuoi(r.chuoi, t)!;
        expect(v2.tn).toBeCloseTo(v1.tn, 6);
        expect(dau[v2.i] + dungTai(r.chuoi[v2.i], v2.tn)).toBeCloseTo(t, 6);
      }
    }
  });
  it('chạy ngược: giây nguồn GIẢM theo thời gian dựng; tách ngược đúng nửa', () => {
    const c = clip({ a: 2, b: 6, nguoc: { a: 2, b: 6 } });
    expect(nguonTai(c, 0)).toBeCloseTo(6, 9);
    expect(nguonTai(c, 1)).toBeCloseTo(5, 9);
    expect(dungTai(c, 3)).toBeCloseTo(3, 9);
    const r = tachChuoiTai([c], 1);
    expect(r.chuoi[0]).toMatchObject({ a: 5, b: 6 });
    expect(r.chuoi[1]).toMatchObject({ a: 2, b: 5 });
    expect(viTriTrongChuoi([c], 4)!.tn).toBe(2);
  });
  it('ngược + đường cong: đường cong theo thứ tự PHÁT', () => {
    const c = clip({ nguoc: { a: 0, b: 10 }, duongCong: 'flash-vao' });
    expect(tocTai(c, 9.95)).toBeGreaterThan(4); // đầu phát = cuối nguồn
    expect(catKhuc(c, 10, 5).cuaSo).toEqual([0, 0.5]);
  });
  it('đóng băng: dài = dongBang, mọi giây dựng ⇒ cùng khung; xoá một phần thì co lại', () => {
    const k = clip({ a: 3, b: 3.05, dongBang: 2 });
    expect(daiDung(k)).toBe(2);
    expect(nguonTai(k, 1.3)).toBe(3);
    const d = { ...duAnMoi(20), chuoi: [clip({ b: 3 }), { ...k, id: 'c2' }, clip({ id: 'c3', a: 3, b: 10 })] };
    const x = xoaKhoang(d, 3.5, 4);
    expect(x.chuoi.reduce((t, c) => t + (c.dongBang ?? 0), 0)).toBeCloseTo(1.5, 9);
    expect(cauTheoChuoi(d.chuoi, () => [{ batDau: 2, ketThuc: 4, chu: 'a' }]).every((c) => c.ketThuc >= c.batDau)).toBe(true);
  });
  it('chuẩn hoá giữ trường J7', () => {
    const d = chuanHoaDuAn({ ...duAnMoi(10), chuoi: [clip({ diemToc: [[0, 1], [1, 3]], cuaSo: [0.2, 0.6], tiengToc: 'tat-nhanh', nguoc: { a: 0, b: 10 } }), clip({ id: 'c2', a: 1, b: 1.05, dongBang: 99 })] });
    expect(d.chuoi[0]).toMatchObject({ diemToc: [[0, 1], [1, 3]], cuaSo: [0.2, 0.6], tiengToc: 'tat-nhanh', nguoc: { a: 0, b: 10 } });
    expect(d.chuoi[1].dongBang).toBe(30);
  });
});

describe('J7 — lệnh', () => {
  const d0 = () => ({ ...duAnMoi(10), chuoi: [clip()], lop: [] });
  it('tocDo preset hero + chữ trong clip dời theo nội dung, phần sau dồn', () => {
    const d = apDung(d0(), { loai: 'themChu', noiDung: 'X', batDau: 5, ketThuc: 6 }).duAn;
    const r = apDung(d, { loai: 'tocDo', id: 'c1', preset: 'hero' });
    const c = r.duAn.chuoi[0];
    expect(c.duongCong).toBe('hero');
    expect(r.duAn.lop[0].batDau).toBeCloseTo(dungTai(c, 5), 3);
    const g = apDung(d, { loai: 'tocDo', id: 'c1', preset: 'hero', giuDai: true });
    expect(daiDung(g.duAn.chuoi[0])).toBeCloseTo(10, 1);
  });
  it('tocDo diem + tieng; preset null bỏ đường cong', () => {
    const r = apDung(d0(), { loai: 'tocDo', id: 'c1', diem: [[0, 1], [0.5, 0.25], [1, 1]], tieng: 'tat-nhanh' });
    expect(r.duAn.chuoi[0].diemToc).toHaveLength(3);
    expect(r.duAn.chuoi[0].tiengToc).toBe('tat-nhanh');
    const b = apDung(r.duAn, { loai: 'tocDo', id: 'c1', preset: null });
    expect(b.duAn.chuoi[0].diemToc).toBeUndefined();
    expect(b.duAn.chuoi[0].tiengToc).toBeUndefined();
  });
  it('dongBang tách + chèn, phần sau lùi, lớp đang hiện kéo dài; sửa độ dài theo id', () => {
    let d = apDung(d0(), { loai: 'themChu', noiDung: 'A', batDau: 4, ketThuc: 6 }).duAn;
    d = apDung(d, { loai: 'themChu', noiDung: 'B', batDau: 7, ketThuc: 8 }).duAn;
    const r = apDung(d, { loai: 'dongBang', t: 5, dai: 1.5, zoom: true, chu: 'Chú thích' });
    expect(r.duAn.chuoi.map((c) => c.dongBang ?? 0)).toEqual([0, 1.5, 0]);
    expect(r.duAn.chuoi[1]).toMatchObject({ a: 5, chuyenDong: 'zoom-vao' });
    expect(chuanHoaDuAn(r.duAn).chuoi.map((c) => c.dongBang ?? 0)).toEqual([0, 1.5, 0]); // khung đứng sống qua chuẩn hoá (lưu/mở lại)
    expect(tongDaiChuoi(r.duAn.chuoi)).toBeCloseTo(11.5, 9);
    expect(r.duAn.lop.find((l) => l.loai === 'chu' && l.noiDung === 'A')!.ketThuc).toBeCloseTo(7.5, 6);
    expect(r.duAn.lop.find((l) => l.loai === 'chu' && l.noiDung === 'B')!.batDau).toBeCloseTo(8.5, 6);
    expect(r.duAn.lop.some((l) => l.loai === 'chu' && l.noiDung === 'Chú thích' && l.batDau === 5)).toBe(true);
    const s = apDung(r.duAn, { loai: 'dongBang', id: r.idMoi!, dai: 3 });
    expect(tongDaiChuoi(s.duAn.chuoi)).toBeCloseTo(13, 9);
  });
  it('chayNguoc một đoạn: tách, đánh dấu ngược, độ dài không đổi', () => {
    const r = apDung(d0(), { loai: 'chayNguoc', tu: 8, den: 10, tieng: 'tat' });
    expect(r.duAn.chuoi).toHaveLength(2);
    expect(r.duAn.chuoi[1]).toMatchObject({ a: 8, b: 10, nguoc: { a: 8, b: 10 }, tat: true });
    expect(tongDaiChuoi(r.duAn.chuoi)).toBeCloseTo(10, 9);
    const b = apDung(r.duAn, { loai: 'chayNguoc', id: r.duAn.chuoi[1].id, bo: true });
    expect(b.duAn.chuoi[1].nguoc).toBeUndefined();
  });
});

describe('J7 — tệp dựng sẵn (xem trước = bản xuất)', () => {
  it('clip ngược ⇒ clip xuôi trên tệp R (giây p = B − nguồn), cùng độ dài + đường cong', () => {
    const c = clip({ a: 3, b: 5, nguoc: { a: 2, b: 6 }, duongCong: 'hero', cuaSo: [0.2, 0.7] });
    const y = yeuCauJ7(c, 'vi')!;
    expect(y).toEqual({ loai: 'nguoc', nguon: '', ban: 'vi', a: 2, b: 6 });
    const m = clipTrenTep(c, y);
    expect(m).toMatchObject({ nguon: `@j7:${khoaJ7(y)}`, a: 1, b: 3, cuaSo: [0.2, 0.7] });
    expect(daiDung(m)).toBeCloseTo(daiDung(c), 9);
    for (const t of [0, 0.7, 1.9]) expect(6 - nguonTai(m, t)).toBeCloseTo(nguonTai(c, t), 6);
  });
  it('khung đứng ⇒ clip [0, dài] tốc độ 1; chưa có tệp ⇒ phát tạm, thời lượng vẫn đúng', () => {
    const k = clip({ a: 4, b: 4.05, dongBang: 1.5, theo: [[3, 0.2, 0.5], [4.1, 0.4, 0.5]] });
    const y = yeuCauJ7(k, 'vi')!;
    const m = clipTrenTep(k, y);
    expect(m).toMatchObject({ a: 0, b: 1.5, theo: [[0, 0.4, 0.5]] });
    expect(m.dongBang).toBeUndefined();
    const tam = chuoiTrenTep([k], () => 'vi', () => false);
    expect(daiDung(tam[0])).toBeCloseTo(1.5, 9);
    const thuong = [clip()];
    expect(chuoiTrenTep(thuong, () => 'vi', () => true)).toBe(thuong);
  });
  it('chia đoạn ngược theo ngân sách RAM, trên lưới khung', () => {
    expect(doanNguoc(1920, 1080, 30)).toBeCloseTo(258 / 30, 6);
    expect(doanNguoc(3840, 2160, 30, 10)).toBeCloseTo(32 / 30, 6);
    const ds = chiaDoan(0, 20, doanNguoc(1920, 1080, 30));
    expect(ds).toHaveLength(3);
    expect(ds.reduce((s, x) => s + x.dai, 0)).toBeCloseTo(20, 3);
  });
  it('kiểm yêu cầu IPC', () => {
    expect(kiemYeuCauJ7({ loai: 'nguoc', nguon: '../x', ban: 'vi', a: 0, b: 1 })).toBeNull();
    expect(kiemYeuCauJ7({ loai: 'dong', nguon: 'muc', ban: 'viGoc', t: 2 })).toEqual({ loai: 'dong', nguon: 'muc', ban: 'viGoc', t: 2 });
  });
  it('bản xuất: đoạn tắt tiếng ⇒ volume=0 sau atempo; rubberband khi có', () => {
    const c = clip({ duongCong: 'jump-cut', tiengToc: 'tat-nhanh' });
    const t = { amPhu: [], rong: 320, cao: 180, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264' as const, chatLuong: '720p' as const, ra: 'x.mp4' };
    const cx = { tep: 'a.mp4', a: 0, b: 10, coAm: true, amLuong: 1, vua: { kieu: 'gian' as const }, buoc: buocToc(c) };
    const loc = dungLenhXuat({ ...t, clip: [cx] }).join(' ');
    expect(loc).toMatch(/atempo=[^;]*,volume=0/);
    expect(dungLenhXuat({ ...t, clip: [cx], rubberband: true }).join(' ')).toMatch(/rubberband=tempo=/);
  });
});
