import { describe, expect, it } from 'vitest';
import { chuBiCat, type NutDo } from './chuBiCat';

type Nut = NutDo & { k?: 'ngang' | 'dong' | null };
const kc = (n: NutDo) => (n as Nut).k ?? 'ngang';
const nut = (p: Partial<Nut> & { thuocTinh?: Record<string, string> }, cha: NutDo | null = null): Nut => ({
  scrollWidth: 100, clientWidth: 100, scrollHeight: 16, clientHeight: 16, textContent: 'abc', parentElement: cha,
  getAttribute: (t) => p.thuocTinh?.[t] ?? null, ...p,
});

describe('UIDOC2112 — nhãn bị cắt có bong bóng chữ đầy đủ', () => {
  it('bị cắt ngang ⇒ trả chữ đầy đủ (gộp khoảng trắng)', () => {
    expect(chuBiCat(nut({ scrollWidth: 240, clientWidth: 120, textContent: 'Kubernetes cơ bản:\n  Pod, Service' }), kc)).toBe('Kubernetes cơ bản: Pod, Service');
  });
  it('không cắt ⇒ null; có title / data-goi-y ⇒ null (không đè gợi ý sẵn có)', () => {
    expect(chuBiCat(nut({}), kc)).toBeNull();
    expect(chuBiCat(nut({ scrollWidth: 240, thuocTinh: { title: 'x' } }), kc)).toBeNull();
    expect(chuBiCat(nut({ scrollWidth: 240, thuocTinh: { 'data-goi-y': 'x' } }), kc)).toBeNull();
  });
  it('rê vào chữ con của nhãn bị cắt ⇒ lấy từ cha gần (≤ 3 cấp); phần tử ẩn (rộng 0) ⇒ bỏ qua', () => {
    const cha = nut({ scrollWidth: 300, clientWidth: 140, textContent: 'Chuyển cảnh mờ dần' });
    expect(chuBiCat(nut({ textContent: 'Chuyển' }, cha), kc)).toBe('Chuyển cảnh mờ dần');
    expect(chuBiCat(nut({ scrollWidth: 50, clientWidth: 0 }), kc)).toBeNull();
  });
  it('khung cuộn (cao hơn vì nội dung cuộn, không cắt chữ) ⇒ KHÔNG hiện cả đoạn văn bản của panel', () => {
    const panel = nut({ scrollHeight: 2000, clientHeight: 400, textContent: 'cả panel', k: null });
    expect(chuBiCat(nut({ textContent: 'một dòng' , k: null }, panel), kc)).toBeNull();
    expect(chuBiCat(nut({ scrollHeight: 60, clientHeight: 32, textContent: 'mô tả hai dòng bị kẹp', k: 'dong' }), kc)).toBe('mô tả hai dòng bị kẹp');
  });
});
