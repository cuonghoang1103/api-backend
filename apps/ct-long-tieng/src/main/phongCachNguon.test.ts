/** L2THU (16/12): đường học từ ẢNH / LINK đo thật trong app ⇒ các chỗ hỏng tìm được, khoá lại bằng test. */
import { describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({ app: { getPath: () => '/tmp/khong-dung', getAppPath: () => '/tmp/khong-dung', isPackaged: false } }));

const { moRongNha, tenTuMoTa, TRAN_ANH } = await import('./phongCach');
const { dinhDangYtDlp } = await import('./ytdlp');

describe('nguồn học phong cách', () => {
  it('"~/…" mở thành thư mục nhà (trước đây renderer cắt "~" ⇒ "/Movies/…" sai)', () => {
    expect(moRongNha('~/Movies/a.mp4', '/Users/x')).toBe('/Users/x/Movies/a.mp4');
    expect(moRongNha('/tmp/a.jpg', '/Users/x')).toBe('/tmp/a.jpg');
    expect(moRongNha('~abc/a.jpg', '/Users/x')).toBe('~abc/a.jpg');
    expect(TRAN_ANH).toBeGreaterThanOrEqual(3);
  });
  it('tên mặc định từ mô tả: khác nhau theo mô tả, cắt ở ranh giới từ', () => {
    const t = tenTuMoTa('kiểu MrBeast: cắt rất nhanh, chữ vàng to, nhạc sôi động');
    expect(t).toBe('Mô tả · kiểu MrBeast: cắt rất nhanh, chữ vàng to, nhạc sôi…');
    expect(t.length).toBeLessThanOrEqual(60);
    expect(tenTuMoTa('vlog  nhẹ nhàng')).toBe('Mô tả · vlog nhẹ nhàng');
  });
  it('yt-dlp: bộ chọn định dạng nhận tệp không khai chiều cao (link .mp4 trực tiếp)', () => {
    for (const f of [dinhDangYtDlp(true), dinhDangYtDlp(false)]) {
      expect(f).not.toMatch(/height<=\d/);
      expect(f).toMatch(/height<=\?1080/);
    }
    expect(dinhDangYtDlp(true)).toContain('+ba[ext=m4a]');
  });
});
