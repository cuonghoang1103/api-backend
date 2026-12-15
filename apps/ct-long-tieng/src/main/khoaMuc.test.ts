import { describe, expect, it } from 'vitest';
import { choMucRanh, giuMucNen, kiemGhiDuAn, loiMucNen, viecNenCua } from './khoaMuc';

/**
 * Mô phỏng ĐÚNG sự cố đo trên app dev: cửa sổ chính mở mục EX vừa tạo (nạp bản S0), việc đêm (cửa sổ ẩn) dựng và lưu
 * S1, rồi người dùng sửa một chữ trong cửa sổ chính ⇒ lưu S0 + chữ ⇒ S1 mất. `luu` là cổng lưu của main.
 */
function moPhong(coKhoa: boolean) {
  const dia = new Map<string, string[]>();
  const luu = (muc: string, d: string[], tuCuaSoChinh: boolean): string | null => {
    const loi = coKhoa ? kiemGhiDuAn(muc, tuCuaSoChinh) : null;
    if (!loi) dia.set(muc, d);
    return loi;
  };
  return { dia, luu };
}

describe('CHEO — khoá mục giữa cửa sổ chính và hàng đợi đêm', () => {
  it('trước khoá (tái hiện): sửa tay sau khi việc đêm lưu ⇒ bản dựng của việc đêm MẤT câm', () => {
    const { dia, luu } = moPhong(false);
    const s0: string[] = [];
    luu('EX', [...s0, 'tieu-de-dem', 'lower-third'], false); // việc đêm
    expect(luu('EX', [...s0, 'CHEO-NGUOI'], true)).toBeNull(); // cửa sổ chính, bản nạp lúc mở
    expect(dia.get('EX')).not.toContain('tieu-de-dem');
  });
  it('có khoá: việc đêm giữ mục ⇒ cửa sổ chính bị từ chối lưu (có lỗi rõ), bản của việc đêm nguyên; nhả ra thì lưu lại được', () => {
    const { dia, luu } = moPhong(true);
    const tha = giuMucNen('EX', 'dựng nháp EX');
    expect(viecNenCua('EX')).toBe('dựng nháp EX');
    expect(luu('EX', ['tieu-de-dem', 'lower-third'], false)).toBeNull();
    expect(luu('EX', ['CHEO-NGUOI'], true)).toBe(loiMucNen('dựng nháp EX'));
    expect(dia.get('EX')).toEqual(['tieu-de-dem', 'lower-third']);
    expect(luu('KHAC', ['x'], true)).toBeNull(); // mục khác không bị chặn
    tha();
    tha();
    expect(viecNenCua('EX')).toBeNull();
    expect(luu('EX', ['tieu-de-dem', 'lower-third', 'CHEO-NGUOI'], true)).toBeNull();
  });
  it('hai việc nền không giữ chung một mục', () => {
    const tha = giuMucNen('M', 'a');
    expect(() => giuMucNen('M', 'b')).toThrow();
    tha();
    giuMucNen('M', 'b')();
  });
  it('việc đêm chờ mục được đóng ở cửa sổ chính; mở mãi thì hết hạn và bỏ qua', async () => {
    let mo: string | null = 'EX';
    let t = 0;
    const ngu = async (ms: number) => { t += ms; if (t >= 6000) mo = null; };
    expect(await choMucRanh('EX', () => mo, 60_000, 2000, ngu)).toBe(true);
    expect(t).toBe(6000);
    expect(await choMucRanh('EX', () => 'EX', 30, 10, async () => { await new Promise((r) => setTimeout(r, 12)); })).toBe(false);
    expect(await choMucRanh('EX', () => 'KHAC', 0)).toBe(true);
  });
});
