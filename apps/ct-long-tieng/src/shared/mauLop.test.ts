import { describe, expect, it } from 'vitest';
import {
  apChuoiMau, apLenhLopMauDs, baLutMau, bangCong, chuanHoaDsLopMau, chuanHoaLopMau, chuoiLopMau, cubeText, deltaE00, docCubeRgb, gopThongKe,
  keHoachMau, labSangRgb, LOP_MAU_TRONG, lopCoTacDung, MAU_LOP, mauCube, rgbSangLab, thongKeLab, tinhChinhKhop, tinhKhopMau, tomTatKinh, giaTriMatNa, type LopMau,
} from './mauLop';
import { apDung } from './lenh';
import { chuanHoaDuAn, duAnMoi } from './duAn';

const lop = (x: Partial<LopMau>, id = 'a'): LopMau => chuanHoaLopMau({ ...LOP_MAU_TRONG, ...x, id })!;

describe('J6 chỉnh màu nhiều lớp', () => {
  it('chuẩn hoá: kẹp số, bỏ rác, id không trùng, rỗng ⇒ null', () => {
    const l = chuanHoaLopMau({ id: 'x', manh: 4, lift: [2, -3, 0.1, 'z'], cong: { tong: [[0.5, 0.6], [0, 0], [2, 1]] }, hsl: { do: { sac: 400 }, la: { sac: 1 } }, matNa: { hinh: 'tron', rx: 0 } })!;
    expect(l.manh).toBe(1);
    expect(l.lift).toEqual([1, -1, 0.1, 0]);
    expect(l.cong.tong).toEqual([[0, 0], [0.5, 0.6], [1, 1]]);
    expect(l.hsl).toEqual({ do: { sac: 180, bao: 0, sang: 0 } });
    expect(l.matNa?.hinh).toBe('elip');
    expect(l.matNa?.rx).toBe(0.01);
    expect(chuanHoaDsLopMau([{ id: 'a' }, { id: 'a' }])!.map((x) => x.id)).toEqual(['a', 'a-2']);
    expect(chuanHoaDsLopMau([])).toBeNull();
    expect(lopCoTacDung(lop({}))).toBe(false);
    expect(lopCoTacDung(lop({ gamma: [0, 0, 0, 0.2], bat: false }))).toBe(false);
    expect(lopCoTacDung(lop({ gamma: [0, 0, 0, 0.2] }))).toBe(true);
  });

  it('Lab ⇄ RGB khứ hồi + ΔE00 theo bộ số chuẩn Sharma', () => {
    for (const c of [[0.2, 0.5, 0.8], [0.9, 0.1, 0.3], [0.5, 0.5, 0.5]] as const) {
      const r = labSangRgb(...rgbSangLab(c[0], c[1], c[2]));
      c.forEach((x, i) => expect(r[i]).toBeCloseTo(x, 4));
    }
    expect(deltaE00([50, 2.6772, -79.7751], [50, 0, -82.7485])).toBeCloseTo(2.0425, 3);
    expect(deltaE00([50, -1.3802, -84.2814], [50, 0, -82.7485])).toBeCloseTo(1.0, 3);
    expect(deltaE00([2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514])).toBeCloseTo(0.9082, 3);
  });

  it('đường cong đơn điệu đi qua điểm; lớp trống ⇒ LUT đồng nhất', () => {
    const t = bangCong([[0, 0], [0.25, 0.18], [0.75, 0.84], [1, 1]], 1025);
    expect(t[256]).toBeCloseTo(0.18, 3);
    for (let i = 1; i < t.length; i += 1) expect(t[i]).toBeGreaterThanOrEqual(t[i - 1] - 1e-6);
    const du = baLutMau([lop({})], undefined, 5);
    for (let i = 0; i < 125; i += 1) {
      expect(du[i * 3]).toBeCloseTo((i % 5) / 4, 5);
      expect(du[i * 3 + 2]).toBeCloseTo(Math.floor(i / 25) / 4, 5);
    }
  });

  it('LUT 33³ nướng ≈ hàm chính xác (ΔE00 TB < 0,5 trên màu ngẫu nhiên) — xem trước/xuất dùng chung LUT', () => {
    const lops = [lop(MAU_LOP['teal-cam'].lop), lop({ ...MAU_LOP['tuong-phan'].lop, gamma: [0, 0, 0, 0.15], hsl: { do: { sac: 8, bao: -0.2, sang: 0.1 } }, nhietDo: 0.2 }, 'b')];
    const c = docCubeRgb(cubeText(baLutMau(lops)));
    let s = 0; let mx = 0;
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 2000; i += 1) {
      const x: [number, number, number] = [rnd(), rnd(), rnd()];
      const d = deltaE00(rgbSangLab(...apChuoiMau(lops, x)), rgbSangLab(...mauCube(c, ...x)));
      s += d; mx = Math.max(mx, d);
    }
    expect(s / 2000).toBeLessThan(0.5);
    expect(mx).toBeLessThan(3);
  });

  it('kế hoạch: lớp không mặt nạ liền nhau gộp một khâu, lớp có mặt nạ tách riêng; clip trước dự án', () => {
    const a = lop({ gain: [0, 0, 0, 0.1] }, 'a');
    const b = lop({ baoHoa: 0.2 }, 'b');
    const m = lop(MAU_LOP['sang-mat'].lop, 'm');
    const k = keHoachMau(chuoiLopMau([a, b], [m, lop({ tint: 0.1 }, 'c')]));
    expect(k.map((x) => [x.lops.map((l) => l.id), !!x.matNa])).toEqual([[['a', 'b'], false], [['m'], true], [['c'], false]]);
  });

  it('mặt nạ: tâm = 1, xa = 0, đảo, feather mềm', () => {
    const m = MAU_LOP['sang-mat'].lop.matNa!;
    expect(giaTriMatNa(m, 960, 453, 1920, 1080)).toBeCloseTo(1, 3);
    expect(giaTriMatNa(m, 10, 10, 1920, 1080)).toBe(0);
    expect(giaTriMatNa({ ...m, dao: true }, 10, 10, 1920, 1080)).toBe(1);
    const giua = giaTriMatNa(m, 960 + m.rx * 1920, 453, 1920, 1080);
    expect(giua).toBeGreaterThan(0.3);
    expect(giua).toBeLessThan(0.7);
  });

  it('khớp màu Lab: kéo thống kê nguồn về tham chiếu, ΔE00 giảm mạnh', () => {
    const anh = (f: (x: number, y: number) => [number, number, number]) => {
      const d = new Uint8ClampedArray(64 * 64 * 4);
      for (let y = 0; y < 64; y += 1) for (let x = 0; x < 64; x += 1) { const c = f(x / 63, y / 63); d.set([c[0] * 255, c[1] * 255, c[2] * 255, 255], (y * 64 + x) * 4); }
      return thongKeLab(d, 64, 64, 1);
    };
    const thamChieu = anh((x, y) => [0.25 + 0.5 * x, 0.2 + 0.45 * y, 0.15 + 0.3 * x * y]); // ấm
    const nguonF = (x: number, y: number): [number, number, number] => [0.1 + 0.4 * x, 0.2 + 0.35 * y, 0.3 + 0.5 * x]; // lạnh, tối
    const nguon = anh(nguonF);
    const k = tinhKhopMau(thamChieu, nguon);
    const l = lop(k, 'k');
    const sau = anh((x, y) => apChuoiMau([l], nguonF(x, y)));
    const de0 = deltaE00(thamChieu.tb, nguon.tb);
    const de1 = deltaE00(thamChieu.tb, sau.tb);
    expect(de0).toBeGreaterThan(8);
    expect(de1).toBeLessThan(3);
    const l2 = lop({ ...k, khop: tinhChinhKhop(l.khop!, thamChieu, sau) }, 'k');
    const sau2 = anh((x, y) => apChuoiMau([l2], nguonF(x, y)));
    expect(deltaE00(thamChieu.tb, sau2.tb)).toBeLessThan(1);
    const h = tinhKhopMau(thamChieu, nguon, 'histogram');
    expect(h.cong?.tong.length).toBeGreaterThanOrEqual(3);
    expect(gopThongKe([thamChieu, thamChieu]).tb[0]).toBeCloseTo(thamChieu.tb[0], 6);
  });

  it('kính đo: luma min/max, bão hoà, histogram', () => {
    const d = new Uint8ClampedArray(4 * 4 * 4);
    for (let i = 0; i < 16; i += 1) d.set(i < 8 ? [0, 0, 0, 255] : [255, 255, 255, 255], i * 4);
    const k = tomTatKinh(d, 4, 4);
    expect(k.lumaMin).toBe(0);
    expect(k.lumaMax).toBe(100);
    expect(k.baoHoaTB).toBe(0);
    expect(k.histogram.r[0] + k.histogram.r[15]).toBe(16);
  });

  it('lệnh lopMau: thêm mẫu (clip / dự án), sửa gộp mặt nạ, đổi thứ tự, xoá, ⌘Z một bước', () => {
    let d = chuanHoaDuAn({ ...duAnMoi(60), chuoi: [{ id: 'c1', nguon: '', a: 0, b: 10 }, { id: 'c2', nguon: '', a: 10, b: 20 }] });
    const r1 = apDung(d, { loai: 'lopMau', hanhDong: 'them', mau: 'sang-mat', clip: 'c2' });
    expect(r1.loi).toBeUndefined();
    expect(r1.duAn.chuoi[1].mauLop?.[0].matNa?.hinh).toBe('elip');
    d = r1.duAn;
    const id = r1.duAn.chuoi[1].mauLop![0].id;
    d = apDung(d, { loai: 'lopMau', hanhDong: 'sua', clip: 'c2', id, thayDoi: { matNa: { cx: 0.3 } as never, manh: 0.5 } }).duAn;
    expect(d.chuoi[1].mauLop![0].matNa).toMatchObject({ cx: 0.3, hinh: 'elip', rx: 0.22 });
    expect(d.chuoi[1].mauLop![0].manh).toBe(0.5);
    d = apDung(d, { loai: 'lopMau', hanhDong: 'them', mau: 'tuong-phan' }).duAn;
    d = apDung(d, { loai: 'lopMau', hanhDong: 'them', lop: { id: 'x', baoHoa: 0.3 }, viTri: 0 }).duAn;
    expect(d.mauLop!.map((l) => l.id)).toEqual(['x', 'lm1']);
    d = apDung(d, { loai: 'lopMau', hanhDong: 'thuTu', id: 'x', viTri: 5 }).duAn;
    expect(d.mauLop!.map((l) => l.id)).toEqual(['lm1', 'x']);
    expect(apDung(d, { loai: 'lopMau', hanhDong: 'xoa', id: 'zz' }).loi).toMatch(/Không có lớp/);
    expect(apDung(d, { loai: 'lopMau', hanhDong: 'them', clip: 'c9' }).loi).toMatch(/Không có clip/);
    expect(apDung(d, { loai: 'lopMau', hanhDong: 'xoaHet' }).duAn.mauLop).toBeUndefined();
    // khứ hồi qua chuẩn hoá (main chuẩn hoá dữ liệu renderer gửi)
    expect(chuanHoaDuAn(JSON.parse(JSON.stringify(d))).chuoi[1].mauLop).toEqual(d.chuoi[1].mauLop);
    expect(apLenhLopMauDs([], { loai: 'lopMau', hanhDong: 'them', mau: 'khong-co' }).loi).toMatch(/Không có mẫu/);
  });
});
