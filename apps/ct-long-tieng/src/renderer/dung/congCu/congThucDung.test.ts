/** UI04-TROLY: nút Dừng của khung chat dừng THẬT chuỗi công thức chạy thẳng (bước đang chạy làm nốt, bước sau bỏ). */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CongThuc } from '../../../shared/congThuc';
import type { NguCanhTroLy } from '../troLyCongCu';

const daGoi: string[] = [];
let khoa: string | null = null;
let khiChay: ((ten: string) => void) | null = null;

vi.mock('../troLyCongCu', () => ({
  xuLyCongCuTroLy: async (ten: string) => { daGoi.push(ten); khiChay?.(ten); await Promise.resolve(); return { ketQua: 'ok' }; },
  layLuotGop: () => khoa,
  datLuotGop: (k: string | null) => { khoa = k; },
}));

const { chayChuoi, dungChuoi } = await import('./congThuc');

const ct: CongThuc = {
  id: 'thu', ten: 'Thử', moTa: '', prompt: '',
  buoc: [{ cong: 'a' }, { cong: 'b' }, { cong: 'c' }, { cong: 'd' }],
} as unknown as CongThuc;

beforeEach(() => {
  daGoi.length = 0;
  khoa = null;
  khiChay = null;
  (globalThis as unknown as { window: EventTarget }).window = new EventTarget();
});

describe('dừng chuỗi công thức', () => {
  it('không bấm Dừng ⇒ chạy đủ, không cờ daDung, gỡ khoá lượt', async () => {
    const r = await chayChuoi(ct, {} as NguCanhTroLy);
    expect(daGoi).toEqual(['a', 'b', 'c', 'd']);
    expect(r.daDung).toBeUndefined();
    expect(khoa).toBeNull();
  });
  it('bấm Dừng lúc bước 2 đang chạy ⇒ bước 2 làm nốt, 3–4 bỏ', async () => {
    khiChay = (ten) => { if (ten === 'b') dungChuoi(); };
    const r = await chayChuoi(ct, {} as NguCanhTroLy);
    expect(daGoi).toEqual(['a', 'b']);
    expect(r.daDung).toBe(true);
    expect(r.daLam).toHaveLength(2);
    expect(khoa).toBeNull();
  });
  it('Dừng bấm SAU khi chuỗi xong không làm hỏng lần chạy sau', async () => {
    await chayChuoi(ct, {} as NguCanhTroLy);
    dungChuoi();
    daGoi.length = 0;
    const r = await chayChuoi(ct, {} as NguCanhTroLy);
    expect(daGoi).toHaveLength(4);
    expect(r.daDung).toBeUndefined();
  });
  it('lượt của Trợ lý đang giữ khoá ⇒ chuỗi dùng khoá đó, không tự gỡ', async () => {
    khoa = 'luot:ai-1';
    await chayChuoi(ct, {} as NguCanhTroLy);
    expect(khoa).toBe('luot:ai-1');
  });
});
