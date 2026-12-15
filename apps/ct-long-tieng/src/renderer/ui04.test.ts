import { describe, expect, it } from 'vitest';
import { apUi04, datUi04, docUi04, khoiDongUi04, KHOA_UI04, LOP_UI04, ui04Bat, UI04_MAC_DINH } from './ui04';

function kho(dau: Record<string, string> = {}) {
  const m = new Map(Object.entries(dau));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, m };
}
function goc() {
  const lop = new Set<string>();
  return { classList: { toggle: (t: string, b?: boolean) => { const co = b ?? !lop.has(t); if (co) lop.add(t); else lop.delete(t); return co; } }, lop };
}

describe('cờ Giao diện 0.4', () => {
  it('chưa chọn ⇒ mặc định BẬT; "1" bật, "0" tắt; giá trị lạ ⇒ mặc định', () => {
    expect(UI04_MAC_DINH).toBe(true);
    expect(docUi04(kho())).toBe(true);
    expect(docUi04(kho({ [KHOA_UI04]: '1' }))).toBe(true);
    expect(docUi04(kho({ [KHOA_UI04]: '0' }))).toBe(false);
    expect(docUi04(kho({ [KHOA_UI04]: 'abc' }))).toBe(true);
    expect(docUi04(null)).toBe(true);
  });

  it('kho ném lỗi (chế độ riêng tư) ⇒ không vỡ, về mặc định', () => {
    const hong = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
    expect(docUi04(hong)).toBe(true);
    const g = goc();
    expect(() => datUi04(false, hong, g)).not.toThrow();
    expect(g.lop.has(LOP_UI04)).toBe(false);
    datUi04(true, hong, g);
  });

  it('áp class lên <html> lúc khởi động theo cờ đã lưu', () => {
    const g = goc();
    expect(khoiDongUi04(kho({ [KHOA_UI04]: '0' }), g)).toBe(false);
    expect(g.lop.has(LOP_UI04)).toBe(false);
    expect(khoiDongUi04(kho(), g)).toBe(true);
    expect(g.lop.has(LOP_UI04)).toBe(true);
    apUi04(false, g);
    expect(g.lop.has(LOP_UI04)).toBe(false);
  });

  it('đổi trong Cài đặt: ghi kho + áp class ngay + báo trạng thái mới', () => {
    const k = kho();
    const g = goc();
    datUi04(false, k, g);
    expect(k.m.get(KHOA_UI04)).toBe('0');
    expect(g.lop.has(LOP_UI04)).toBe(false);
    expect(ui04Bat()).toBe(false);
    datUi04(true, k, g);
    expect(k.m.get(KHOA_UI04)).toBe('1');
    expect(g.lop.has(LOP_UI04)).toBe(true);
    expect(ui04Bat()).toBe(true);
    expect(docUi04(k)).toBe(true);
  });
});
