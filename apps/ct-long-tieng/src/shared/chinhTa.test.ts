import { describe, expect, it } from 'vitest';
import { apSuaChinhTa, soatChinhTa, suaDauThanh } from './chinhTa';

describe('chính tả cục bộ', () => {
  it('dấu thanh: đúng thì để yên (cả kiểu cũ lẫn mới)', () => {
    for (const w of ['hòa', 'hoà', 'thúy', 'thuý', 'toán', 'hoàng', 'người', 'cuối', 'hưởng', 'giữa', 'gìn', 'quý', 'quả', 'của', 'mùa', 'nghĩa', 'ngoài', 'khuỷu', 'tiếng', 'hiểu', 'thuở', 'Việt', 'chuyện', 'quyển', 'giường', 'được'])
      expect([w, suaDauThanh(w)]).toEqual([w, null]);
  });
  it('dấu thanh sai chỗ ⇒ gợi ý đúng', () => {
    expect(suaDauThanh('tòan')).toBe('toàn');
    expect(suaDauThanh('hoaì')).toBe('hoài');
    expect(suaDauThanh('nguơì')).toBe('nguời');
    expect(suaDauThanh('đươc')).toBe(null);
    expect(suaDauThanh('đựơc')).toBe('được');
    expect(suaDauThanh('chúyện')).toBe(null); // hai dấu thanh: không đoán
  });
  it('soát cả câu: dấu sai chỗ + ký tự lặp + từ IT', () => {
    const chu = 'Hôm nay học Dokcer vs pyhton, cài đặt tòan bộ đượcc nhéee trên githup';
    const loi = soatChinhTa(chu);
    expect(loi.map((l) => [l.sai, l.goiY, l.ly])).toEqual([
      ['Dokcer', 'Docker', 'tu-it'], ['pyhton', 'Python', 'tu-it'], ['tòan', 'toàn', 'dau-sai-cho'],
      ['đượcc', 'được', 'ky-tu-lap'], ['nhéee', 'nhé', 'ky-tu-lap'], ['githup', 'GitHub', 'tu-it'],
    ]);
    expect(apSuaChinhTa(chu, loi)).toBe('Hôm nay học Docker vs Python, cài đặt toàn bộ được nhé trên GitHub');
  });
  it('không bắt nhầm tiếng Anh / tên riêng / chữ HOA đúng', () => {
    expect(soatChinhTa('Docker commit, pull request, Kubernetes, Facebook, JavaScript, Node.js, xoong nồi')).toEqual([]);
    expect(soatChinhTa('TÒAN BỘ')[0]?.goiY).toBe('TOÀN');
    expect(soatChinhTa('học javascript')[0]?.goiY).toBe('JavaScript');
  });
});
