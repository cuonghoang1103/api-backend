/** L2THU (16/12): đường học từ ẢNH / LINK đo thật trong app ⇒ các chỗ hỏng tìm được, khoá lại bằng test. */
import { describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({ app: { getPath: () => '/tmp/khong-dung', getAppPath: () => '/tmp/khong-dung', isPackaged: false } }));

const { moRongNha, tenTuMoTa, TRAN_ANH } = await import('./phongCach');
const { dinhDangYtDlp, thamSoYtDlp } = await import('./ytdlp');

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
  it('yt-dlp: học phong cách chỉ tải 20 phút đầu (--download-sections, cần ffmpeg); lồng tiếng link vẫn tải trọn', () => {
    const hoc = thamSoYtDlp('https://vd.test/x', '/tmp/t', '/usr/bin/ffmpeg', { toiDaGiay: 1200 });
    const i = hoc.indexOf('--download-sections');
    expect(i).toBeGreaterThan(-1);
    expect(hoc[i + 1]).toBe('*0-1200');
    expect(hoc.slice(-2)).toEqual(['--', 'https://vd.test/x']); // link luôn đứng sau "--"
    expect(i).toBeLessThan(hoc.indexOf('--'));
    // Đường "Lồng tiếng link này" (hangViec): không truyền giới hạn ⇒ không cắt.
    expect(thamSoYtDlp('https://vd.test/x', '/tmp/t', '/usr/bin/ffmpeg')).not.toContain('--download-sections');
    // Không có ffmpeg ⇒ yt-dlp không cắt được đoạn ⇒ tải trọn như cũ (không lỗi).
    expect(thamSoYtDlp('https://vd.test/x', '/tmp/t', null, { toiDaGiay: 1200 })).not.toContain('--download-sections');
    // Giá trị hỏng ⇒ bỏ qua
    for (const v of [0, -5, Number.NaN, Infinity]) expect(thamSoYtDlp('https://vd.test/x', '/tmp/t', '/f', { toiDaGiay: v })).not.toContain('--download-sections');
    expect(thamSoYtDlp('https://vd.test/x', '/tmp/t', '/f', { toiDaGiay: 90.2 })).toContain('*0-91');
  });
});
