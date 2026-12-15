import { describe, expect, it } from 'vitest';
import { CHON_HOP, coHopKhac } from './hangHop';

/** DOM giả tối giản: mỗi nút có lớp / thuộc tính + con. */
class N {
  con: N[] = [];
  constructor(public lop: string[] = [], public tt: Record<string, string> = {}) {}
  them(...x: N[]): N { this.con.push(...x); return this; }
  contains(o: N): boolean { return o === this || this.con.some((c) => c.contains(o)); }
  khop(): boolean {
    return this.lop.includes('tour') || this.lop.includes('nen-hop') || (this.tt.role === 'dialog' && this.tt['aria-modal'] === 'true');
  }
  querySelectorAll(chon: string): N[] {
    expect(chon).toBe(CHON_HOP);
    const ra: N[] = [];
    const di = (n: N) => { for (const c of n.con) { if (c.khop()) ra.push(c); di(c); } };
    di(this);
    return ra;
  }
}

describe('hangHop — hộp tải model nhường hộp khác', () => {
  it('không có hộp nào ⇒ tới lượt', () => {
    expect(coHopKhac(new N().them(new N(['trinh-dung'])), null)).toBe(false);
  });
  it('tour hướng dẫn lần đầu đang mở ⇒ hộp tải model phải chờ', () => {
    const tour = new N(['tour'], { role: 'dialog' });
    expect(coHopKhac(new N().them(tour), null)).toBe(true);
  });
  it('chỉ có chính hộp tải model (kể cả hộp con role=dialog bên trong) ⇒ không tính là hộp khác', () => {
    const minh = new N(['nen-hop']).them(new N(['hop'], { role: 'dialog', 'aria-modal': 'true' }));
    expect(coHopKhac(new N().them(minh), minh)).toBe(false);
  });
  it('hộp tải model đang hiện mà tour / hộp xuất bật lên ⇒ phải nhường (ẩn)', () => {
    const minh = new N(['nen-hop']);
    expect(coHopKhac(new N().them(minh, new N(['tour'])), minh)).toBe(true);
    const xuat = new N(['nen-hop']).them(new N(['hop'], { role: 'dialog', 'aria-modal': 'true' }));
    expect(coHopKhac(new N().them(minh, xuat), minh)).toBe(true);
  });
  it('trình phát toàn màn (role=dialog aria-modal, không nen-hop) cũng là hộp', () => {
    expect(coHopKhac(new N().them(new N(['tp'], { role: 'dialog', 'aria-modal': 'true' })), null)).toBe(true);
  });
  it('popover role=dialog KHÔNG modal (không aria-modal) không chặn', () => {
    expect(coHopKhac(new N().them(new N(['goi-y-noi'], { role: 'dialog' })), null)).toBe(false);
  });
});
