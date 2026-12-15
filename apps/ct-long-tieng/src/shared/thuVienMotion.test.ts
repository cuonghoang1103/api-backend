import { describe, expect, it } from 'vitest';
import { BRAND_MAC_DINH } from './brand';
import { chuanHoaBaChieu } from './baChieu';
import { duAnMoi, type Lop } from './duAn';
import { apDung } from './lenh';
import { laMaMotion, taoMotion } from './motion';
import { BRAND_MOTION_MAC_DINH, MA_THU_VIEN, NHOM_MAU_MOTION, PRESET_CHU_3D, rongChuUoc, taoMauThuVien, THU_VIEN_MOTION, vungAnToan } from './thuVienMotion';
import { phongTu, tachTu } from './hoatHinh';

/** Hộp ƯỚC (toạ độ khung 0..1) của lớp ở khung tỉ lệ R — chữ theo `rongChuUoc`, hình theo hộp/điểm. */
function hop(l: Lop, R: number): { x0: number; x1: number; y0: number; y1: number } {
  const W = R >= 1 ? 1080 * R : 1080;
  const H = R >= 1 ? 1080 : 1080 / R;
  if (l.loai === 'chu') {
    const dong = l.noiDung.split('\n');
    const tu = tachTu(l.noiDung);
    const rongDong = dong.map((d, di) => tu.map((x, k) => ({ ...x, k })).filter((x) => x.dong === di)
      .reduce((s, x) => s + rongChuUoc(x.tu, l.co) * (l.chuDong ? phongTu(l.chuDong, x.k) : 1), 0) + rongChuUoc(' ', l.co) * Math.max(0, d.split(/\s+/).length - 1));
    const pad = l.nen.bat ? l.co * 0.8 : 0;
    const w = (Math.max(...rongDong) + pad) / W;
    const h = (dong.length * l.co * 1.22 + (l.nen.bat ? l.co * 0.4 : 0)) / H;
    const xa = l.neo === 'trai' ? l.x : l.neo === 'phai' ? l.x - w : l.x - w / 2;
    return { x0: xa, x1: xa + w, y0: l.y - h / 2, y1: l.y + h / 2 };
  }
  if (l.loai === 'hinh') {
    if (l.diem) {
      const xs = l.diem.map((p) => l.x + p[0] * l.rong); const ys = l.diem.map((p) => l.y + p[1] * l.cao);
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    }
    return { x0: l.x - l.rong / 2, x1: l.x + l.rong / 2, y0: l.y - l.cao / 2, y1: l.y + l.cao / 2 };
  }
  if (l.loai === 'nhan') { const w = (l.co * 1.25) / W; const h = (l.co * 1.25) / H; return { x0: l.x - w / 2, x1: l.x + w / 2, y0: l.y - h / 2, y1: l.y + h / 2 }; }
  return { x0: l.x, x1: l.x, y0: l.y, y1: l.y };
}

const chen = (ma: string, R: number, them: Record<string, unknown> = {}) => {
  const d0 = { ...duAnMoi(60) };
  const kq = apDung(d0, { loai: 'themMotion', mau: ma, batDau: 2, tiLe: R, ...them } as never);
  return kq;
};

describe('thư viện mẫu motion creator (K4)', () => {
  it('đủ 24 mẫu, đúng số mẫu mỗi nhóm, mã không trùng, themMotion nhận mọi mã', () => {
    expect(THU_VIEN_MOTION).toHaveLength(24);
    expect(new Set(MA_THU_VIEN).size).toBe(24);
    const dem = Object.fromEntries(NHOM_MAU_MOTION.map((g) => [g.ma, THU_VIEN_MOTION.filter((m) => m.nhom === g.ma).length]));
    expect(dem).toEqual({ 'tieu-de': 6, 'lower-third': 4, 'keu-goi': 3, hashtag: 3, callout: 4, 'dem-nguoc': 2, outro: 2 });
    for (const ma of MA_THU_VIEN) expect(laMaMotion(ma)).toBe(true);
    expect(laMaMotion('khong-co')).toBe(false);
    expect(apDung(duAnMoi(5), { loai: 'themMotion', mau: 'khong-co', batDau: 0 } as never).loi).toMatch(/td-dap-tu/);
  });

  it('brand mặc định của mẫu = BRAND_MAC_DINH (bảng màu + font)', () => {
    expect(BRAND_MOTION_MAC_DINH.mau).toEqual(BRAND_MAC_DINH.mau);
    expect(BRAND_MOTION_MAC_DINH.font).toEqual(BRAND_MAC_DINH.font);
  });

  for (const [nhanR, R] of [['16:9', 16 / 9], ['9:16', 9 / 16]] as const) {
    it(`mọi mẫu chèn được một lần ⌘Z và NẰM TRONG vùng an toàn ở ${nhanR}`, () => {
      const v = vungAnToan(R);
      const tre = 0.012;
      for (const m of THU_VIEN_MOTION) {
        const kq = chen(m.ma, R, m.canDiem ? { diem: [0.6, 0.45] } : {});
        expect(kq.loi, m.ma).toBeUndefined();
        expect(kq.duAn.lop.length, m.ma).toBeGreaterThan(0);
        for (const l of kq.duAn.lop) {
          expect(l.batDau, `${m.ma} ${l.ten}`).toBeGreaterThanOrEqual(2);
          if (l.ten.startsWith('Nền')) continue; // lớp nền tối / tiêu điểm cố ý phủ cả khung
          const h = hop(l, R);
          const ten = `${m.ma} · ${l.ten} @${nhanR} ${JSON.stringify(h)}`;
          expect(h.x0, ten).toBeGreaterThanOrEqual(v.x0 - tre);
          expect(h.x1, ten).toBeLessThanOrEqual(v.x1 + tre);
          expect(h.y0, ten).toBeGreaterThanOrEqual(v.y0 - tre);
          expect(h.y1, ten).toBeLessThanOrEqual(v.y1 + tre);
        }
      }
    });
  }

  it('chữ dài vẫn vừa: cỡ chữ tự co theo vùng an toàn', () => {
    const dai = 'Một tiêu đề rất dài để thử xem cỡ chữ có tự co lại cho vừa khung dọc không';
    for (const R of [16 / 9, 9 / 16]) {
      const l = chen('td-gach-chan', R, { chu: [dai] }).duAn.lop[0];
      const h = hop(l, R);
      expect(h.x1 - h.x0).toBeLessThanOrEqual(vungAnToan(R).x1 - vungAnToan(R).x0 + 0.01);
    }
  });

  it('màu + font lấy từ brand kit; mau1/mau2 ghi đè màu chính / nền', () => {
    const brand = { ten: 'kenh.vn', font: { tieuDe: 'Anton', noiDung: 'Montserrat' }, mau: { chinh: '#ff0055', phu: '#00ff88', nhan: '#ffaa00', chu: '#fafafa', nen: '#101820' } };
    const lop = chen('lt-kinh-mo', 16 / 9, { brand, chu: ['Cường', 'Dev'] }).duAn.lop;
    const chu = lop.filter((l) => l.loai === 'chu');
    expect(chu.map((l) => l.loai === 'chu' && l.font)).toEqual(['Anton', 'Montserrat']);
    expect(lop[0].loai === 'hinh' && lop[0].mau).toBe('#101820');
    expect(lop[1].loai === 'hinh' && lop[1].mau).toBe('#ffaa00');
    const g = chen('lt-hai-tang', 16 / 9, { brand, mau1: '#123456' }).duAn.lop;
    expect(g[0].loai === 'hinh' && g[0].mau).toBe('#123456');
    const o = chen('ot-cam-on', 9 / 16, { brand }).duAn.lop;
    expect(o.some((l) => l.loai === 'chu' && l.noiDung === 'kenh.vn')).toBe(true);
  });

  it('callout bám đúng điểm chỉ; khoanh / khung vẽ dần bằng khoá veDen; tiêu điểm là mặt nạ đảo', () => {
    const k = chen('co-khoanh', 16 / 9, { diem: [0.3, 0.6] }).duAn.lop[0];
    expect(k.loai === 'hinh' && [k.x, k.y, k.doMoNen]).toEqual([0.3, 0.6, 0]);
    expect(k.khoa?.map((x) => x.veDen)).toEqual([0, 1]);
    const td = chen('co-tieu-diem', 16 / 9, { diem: [0.7, 0.3] }).duAn.lop[0];
    expect(td.matNa).toMatchObject({ hinh: 'tron', dao: true });
    expect([td.x, td.y]).toEqual([0.7, 0.3]);
    const mt = chen('co-mui-ten', 9 / 16, { diem: [0.7, 0.5] }).duAn.lop[1];
    expect(mt.loai === 'hinh' && mt.kieu).toBe('tu-do');
    expect(mt.loai === 'hinh' && mt.muiDau).toBe(true);
    // đầu mũi tên (điểm cuối) nằm sát điểm chỉ
    const cuoi = mt.loai === 'hinh' && mt.diem ? mt.diem[mt.diem.length - 1] : [9, 9];
    expect(Math.abs(mt.x + cuoi[0] * mt.rong - 0.7)).toBeLessThan(0.08);
  });

  it('tiêu đề 3D: preset chất liệu có HDRI kho; đất sét là chất liệu hợp lệ', () => {
    for (const ma of ['td-3d-kim-loai', 'td-3d-neon', 'td-3d-dat-set']) {
      const l = chen(ma, 16 / 9).duAn.lop[0];
      expect(l.loai === 'chu' && l.baChieu?.hdri).toMatch(/^3d\/hdri\/.+\.hdr$/);
    }
    expect(chen('td-3d-dat-set', 9 / 16).duAn.lop[0]).toMatchObject({ baChieu: { chatLieu: 'dat-set' } });
    expect(chuanHoaBaChieu({ chatLieu: 'dat-set' })?.chatLieu).toBe('dat-set');
    expect(Object.keys(PRESET_CHU_3D)).toEqual(expect.arrayContaining(['kim-loai', 'neon', 'dat-set']));
  });

  it('đếm ngược 3-2-1: mỗi giây một số + vòng; tiến độ khung hoá rộng tới % đích', () => {
    const ds = chen('dn-3-2-1', 16 / 9, { tu: 3 }).duAn.lop;
    expect(ds.filter((l) => l.loai === 'chu').map((l) => l.loai === 'chu' && l.noiDung)).toEqual(['3', '2', '1', 'BẮT ĐẦU!']);
    const td = chen('dn-tien-do', 16 / 9, { den: 50 }).duAn.lop;
    const thanh = td.find((l) => l.ten === 'Tiến độ · thanh')!;
    const rongCuoi = thanh.khoa![thanh.khoa!.length - 1].rong!;
    const ranh = td.find((l) => l.ten === 'Tiến độ · rãnh')!;
    expect(rongCuoi / ranh.rong).toBeCloseTo(0.5, 2);
    expect(td.find((l) => l.ten === 'Tiến độ · %')).toMatchObject({ demSo: { den: 50, sau: '%' } });
  });

  it('taoMotion chuyển mã thư viện sang thuVienMotion; mã lạ ⇒ rỗng', () => {
    expect(taoMotion({ mau: 'kg-chuong', batDau: 0 }, 16 / 9).length).toBe(taoMauThuVien('kg-chuong', { batDau: 0 }, 16 / 9).length);
    expect(taoMauThuVien('khong-co', { batDau: 0 }, 1)).toEqual([]);
  });
});
