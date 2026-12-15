import { describe, expect, it } from 'vitest';
import { baoCaoHtml, baoCaoMd, chonDoanEx, chuanHoaHangDem, HANG_DEM_MAC_DINH, laVideoVao, taoPlist, tenNgay } from './hangDem';

const cau = (ds: Array<[number, number, string]>) => ds.map(([batDau, ketThuc, chu]) => ({ batDau, ketThuc, chu }));

describe('hàng đợi dựng đêm', () => {
  it('cấu hình: rác ⇒ mặc định, preset lạ bị bỏ, giờ kẹp', () => {
    expect(chuanHoaHangDem(undefined)).toEqual(HANG_DEM_MAC_DINH);
    expect(chuanHoaHangDem({ gio: 30, phut: 5, preset: ['tiktok', 'x', 'tiktok'], mau: 'vlog-doc', luong: 0 })).toEqual({ ...HANG_DEM_MAC_DINH, gio: 23, phut: 5, preset: ['tiktok'], mau: 'vlog-doc', luong: 1 });
  });
  it('plist: nền + IO thấp + giờ + không RunAtLoad, thoát ký tự XML', () => {
    const p = taoPlist({ nhan: 'a.b', lenh: ['/Apps/CT & co.app/x', '--hang-dem'], moiTruong: { K: '<v>' }, gio: 1, phut: 0, nhatKy: '/tmp/l.txt' });
    expect(p).toContain('<string>/Apps/CT &amp; co.app/x</string>');
    expect(p).toContain('<key>K</key><string>&lt;v&gt;</string>');
    expect(p).toContain('<key>ProcessType</key><string>Background</string>');
    expect(p).toContain('<key>LowPriorityIO</key><true/>');
    expect(p).toContain('<key>RunAtLoad</key><false/>');
    expect(p).toContain('<key>Hour</key><integer>1</integer>');
  });
  it('tên ngày, tệp vào', () => {
    expect(tenNgay(new Date(2026, 11, 5))).toBe('2026-12-05');
    expect(laVideoVao('a.MOV')).toBe(true);
    expect(laVideoVao('.a.mov')).toBe(false);
    expect(laVideoVao('a.txt')).toBe(false);
  });
  it('báo cáo md/html có độ dài trước/sau và lỗi, html thoát ký tự', () => {
    const ds = [{ ten: 'a<b>', daiTruoc: 125, daiSau: 61, tep: ['/x/a.mp4'], buoc: ['Chép lời'], loi: [], giay: 40 }, { ten: 'c', tep: [], buoc: [], loi: ['hỏng'], giay: 1 }];
    const md = baoCaoMd('Đêm 2026-12-15', ds);
    expect(md).toContain('| a<b> | 2:05 | 1:01 | 40 s | xong |');
    expect(md).toContain('**Lỗi:** hỏng');
    const h = baoCaoHtml('Đêm', ds);
    expect(h).toContain('a&lt;b&gt;');
    expect(h).not.toMatch(/https?:\/\//);
  });
});

describe('EX hằng ngày: chọn đoạn Reel / TikTok', () => {
  it('Reel = câu mở 40–60 s; TikTok = đoạn có lỗi cố ý 20–40 s', () => {
    const ds = cau([[1, 9, 'Most people think a commit is a list of changes.'], [9.5, 20, 'It is not, a commit is a photo.'], [21, 35, 'A commit stores the full state.'], [36, 48, 'Each commit has a hash.'], [49, 70, 'The diffs are calculated.'],
      [100, 110, 'Now I make a mistake on purpose.'], [111, 125, 'Git says ambiguous argument.'], [126, 140, 'Fix it with seven characters.'], [141, 160, 'Photo, not receipt.']]);
    const { reel, tiktok } = chonDoanEx(ds, 170);
    expect(reel.a).toBeCloseTo(0.7);
    expect(reel.b - reel.a).toBeGreaterThanOrEqual(40);
    expect(reel.b - reel.a).toBeLessThanOrEqual(60);
    expect(tiktok.a).toBeCloseTo(99.7);
    expect(tiktok.b - tiktok.a).toBeGreaterThanOrEqual(20);
    expect(tiktok.b - tiktok.a).toBeLessThanOrEqual(40);
    expect(tiktok.ly).toContain('mistake');
  });
  it('video ngắn 33 s: Reel lấy hết phần nói, TikTok không vượt video', () => {
    const ds = cau([[0.5, 8, 'Docker là gì.'], [8.5, 20, 'Container khác máy ảo.'], [21, 32, 'Chạy thử nhé.']]);
    const { reel, tiktok } = chonDoanEx(ds, 33);
    expect(reel).toMatchObject({ a: 0.2, b: 32.3 });
    expect(tiktok.b).toBeLessThanOrEqual(33);
    expect(tiktok.b - tiktok.a).toBeGreaterThanOrEqual(20);
  });
  it('từ lỗi tiếng Việt phải đứng riêng: "mô phỏng" không phải "hỏng"', () => {
    const ds = cau([[0.5, 8, 'Phần cứng được mô phỏng, rồi cài OS.'], [8.5, 20, 'Giờ mình cố ý gõ sai tên ảnh.'], [21, 32, 'Docker báo lỗi pull access denied.']]);
    const { tiktok } = chonDoanEx(ds, 33);
    expect(tiktok.ly).toContain('cố ý');
    expect(tiktok.ly).not.toContain('mô phỏng');
    expect(chonDoanEx(cau([[0.5, 8, 'Máy ảo mô phỏng phần cứng.'], [9, 30, 'Saigon nắng.']]), 33).tiktok.ly).not.toContain('lỗi cố ý');
  });
  it('không có lời ⇒ theo thời gian', () => {
    const { reel, tiktok } = chonDoanEx([], 100);
    expect(reel).toMatchObject({ a: 0, b: 60 });
    expect(tiktok).toMatchObject({ a: 20, b: 60 });
  });
});
