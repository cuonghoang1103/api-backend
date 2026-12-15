import { describe, expect, it } from 'vitest';
import { buocDongHo, datLaiGiu, dbfs, DONG_HO_IM, GIU_MS, gopKenh, khacDangKe, mucCuaMau, phanTramMuc, soDb, vungMuc } from './dongHoMuc';

const sin = (bien: number, n = 4800) => Float32Array.from({ length: n }, (_, i) => bien * Math.sin((2 * Math.PI * 1000 * i) / 48000));

describe('đồng hồ mức — dBFS', () => {
  it('đỉnh + RMS của sóng sin: đỉnh = biên độ, RMS = biên độ/√2 (−3,01 dB)', () => {
    const m = mucCuaMau(sin(0.5));
    expect(dbfs(m.dinh)).toBeCloseTo(-6.02, 1);
    expect(dbfs(m.rms)).toBeCloseTo(-9.03, 1);
  });
  it('full scale = 0 dBFS; im lặng = −∞', () => {
    expect(dbfs(1)).toBe(0);
    expect(dbfs(0)).toBe(-Infinity);
    expect(mucCuaMau(new Float32Array(128))).toEqual({ dinh: 0, rms: 0 });
    expect(mucCuaMau([])).toEqual({ dinh: 0, rms: 0 });
  });
  it('gộp L/R: đỉnh lớn nhất, năng lượng trung bình', () => {
    const g = gopKenh([{ dinh: 0.5, rms: 0.3 }, { dinh: 0.8, rms: 0.4 }]);
    expect(g.dinh).toBe(0.8);
    expect(g.rms).toBeCloseTo(Math.sqrt((0.09 + 0.16) / 2), 6);
  });
  it('vùng màu: < −12 an, −12…−3 cảnh báo, ≥ −3 đỏ', () => {
    expect(vungMuc(-20)).toBe('an');
    expect(vungMuc(-12)).toBe('canh');
    expect(vungMuc(-3.1)).toBe('canh');
    expect(vungMuc(-3)).toBe('dinh');
    expect(vungMuc(0)).toBe('dinh');
  });
  it('% ống: −60 ⇒ 0, −30 ⇒ 50, 0 ⇒ 100, vượt 0 ⇒ 100', () => {
    expect(phanTramMuc(-60)).toBe(0);
    expect(phanTramMuc(-Infinity)).toBe(0);
    expect(phanTramMuc(-30)).toBe(50);
    expect(phanTramMuc(0)).toBe(100);
    expect(phanTramMuc(3)).toBe(100);
  });
  it('số dB kiểu Việt', () => {
    expect(soDb(-3)).toBe('−3,0');
    expect(soDb(-Infinity)).toBe('−∞');
    expect(soDb(1.25)).toBe('1,3');
  });
});

describe('đồng hồ mức — đạn đạo + giữ đỉnh', () => {
  it('lên tức thì, xuống 24 dB/s', () => {
    let d = buocDongHo(DONG_HO_IM, { dinh: 1, rms: 0.5 }, 0, 0);
    expect(d.dinhDb).toBe(0);
    d = buocDongHo(d, { dinh: 0.01, rms: 0.005 }, 500, 500); // −40 dB đo được, nhưng chỉ được rơi 12 dB
    expect(d.dinhDb).toBeCloseTo(-12, 5);
    expect(d.rmsDb).toBeCloseTo(dbfs(0.5) - 9, 5);
  });
  it('giữ đỉnh đứng yên trong 1,5 s rồi mới rơi, không rơi dưới đỉnh đang hiện', () => {
    let d = buocDongHo(DONG_HO_IM, { dinh: 0.5, rms: 0.3 }, 1000, 0);
    const giu = d.giuDb;
    expect(giu).toBeCloseTo(-6.02, 1);
    d = buocDongHo(d, { dinh: 0.05, rms: 0.03 }, 1000 + GIU_MS - 100, 100);
    expect(d.giuDb).toBe(giu);
    d = buocDongHo(d, { dinh: 0.05, rms: 0.03 }, 1000 + GIU_MS + 500, 500);
    expect(d.giuDb).toBeLessThan(giu);
    expect(d.giuDb).toBeGreaterThanOrEqual(d.dinhDb);
  });
  it('đỉnh mới cao hơn ⇒ vạch giữ nhảy lên ngay', () => {
    let d = buocDongHo(DONG_HO_IM, { dinh: 0.1, rms: 0.05 }, 0, 0);
    d = buocDongHo(d, { dinh: 0.9, rms: 0.5 }, 50, 50);
    expect(d.giuDb).toBeCloseTo(dbfs(0.9), 5);
  });
  it('chạm 0 dBFS ⇒ đèn cắt sáng và giữ tới khi đặt lại', () => {
    let d = buocDongHo(DONG_HO_IM, { dinh: 1, rms: 0.7 }, 0, 0);
    expect(d.cat).toBe(true);
    d = buocDongHo(d, { dinh: 0.1, rms: 0.05 }, 100, 100);
    expect(d.cat).toBe(true);
    d = datLaiGiu(d);
    expect(d.cat).toBe(false);
    expect(d.giuDb).toBe(-Infinity);
  });
  it('đồ thị dừng (không có số đo) ⇒ kim rơi về −∞ sau vài giây (giữ 1,5 s + rơi 20 dB/s)', () => {
    let d = buocDongHo(DONG_HO_IM, { dinh: 0.5, rms: 0.3 }, 0, 0);
    for (let i = 1; i <= 60; i += 1) d = buocDongHo(d, null, i * 100, 100);
    expect(d.dinhDb).toBe(-Infinity);
    expect(d.rmsDb).toBe(-Infinity);
    expect(d.giuDb).toBe(-Infinity);
  });
  it('khacDangKe bỏ qua dao động dưới 0,25 dB', () => {
    const a = buocDongHo(DONG_HO_IM, { dinh: 0.5, rms: 0.3 }, 0, 0);
    expect(khacDangKe(a, { ...a, dinhDb: a.dinhDb - 0.1 })).toBe(false);
    expect(khacDangKe(a, { ...a, dinhDb: a.dinhDb - 1 })).toBe(true);
    expect(khacDangKe(DONG_HO_IM, DONG_HO_IM)).toBe(false);
  });
});

describe('nhãn preset gọn của mixer dock (UI04-SUA)', () => {
  it('rút "Không xử lý" và bỏ tiền tố trùng tên kênh', async () => {
    const { nhanPresetNgan } = await import('./dongHoMuc');
    expect(nhanPresetNgan('Không xử lý')).toBe('Gốc');
    expect(nhanPresetNgan('Giọng podcast')).toBe('Podcast');
    expect(nhanPresetNgan('Giọng ấm')).toBe('Ấm');
    expect(nhanPresetNgan('Nhạc nền dịu')).toBe('Dịu');
    expect(nhanPresetNgan('Tuỳ chỉnh')).toBe('Tuỳ chỉnh');
    expect(nhanPresetNgan('')).toBe('Gốc');
  });
  it('mọi preset có sẵn rút còn ≤ 9 ký tự (vừa dải ~60 px ở 1180 px)', async () => {
    const { nhanPresetNgan } = await import('./dongHoMuc');
    const { PRESET_KENH } = await import('../../shared/mixer');
    for (const p of PRESET_KENH) expect(nhanPresetNgan(p.ten).length).toBeLessThanOrEqual(9);
  });
  it('tooltip giữ tên đầy đủ', async () => {
    const { goiYPreset, GHI_CHU_DONG_HO } = await import('./dongHoMuc');
    expect(goiYPreset('Giọng', 'Không xử lý')).toContain('Không xử lý');
    expect(goiYPreset('Nhạc nền', 'Nhạc nền dịu')).toContain('Nhạc nền dịu');
    expect(GHI_CHU_DONG_HO.ngan.length).toBeLessThanOrEqual(60);
  });
});

describe('MIXER-PSM — nhãn pan', () => {
  it('giữa / trái / phải, làm tròn', async () => {
    const { nhanPan, moTaPan } = await import('./dongHoMuc');
    expect(nhanPan(undefined)).toBe('Giữa');
    expect(nhanPan(0.3)).toBe('Giữa');
    expect(nhanPan(-40)).toBe('T40');
    expect(nhanPan(100)).toBe('P100');
    expect(moTaPan(-100)).toBe('trái hẳn');
    expect(moTaPan(25)).toBe('lệch phải 25');
  });
});

describe('MIXER-PSM — số dB gọn', () => {
  it('bỏ ",0", giữ phần lẻ khác 0', async () => {
    const { soDbGon } = await import('./dongHoMuc');
    expect(soDbGon(-2)).toBe('−2');
    expect(soDbGon(-1.5)).toBe('−1,5');
    expect(soDbGon(0)).toBe('0');
  });
});
