import { describe, expect, it } from 'vitest';
import { chonKhungDep, chuanHoaChuong, chuanHoaHashtag, gioYoutube, ngatChuThumbnail, noiDungNhanh, tepChuGoi, ungVienChuong } from './goiDangBai';

describe('gói đăng bài', () => {
  it('giờ YouTube', () => {
    expect(gioYoutube(0)).toBe('0:00');
    expect(gioYoutube(75.9)).toBe('1:15');
    expect(gioYoutube(3725)).toBe('1:02:05');
  });
  it('ứng viên chương: nối clip + nghỉ dài', () => {
    const cau = [{ batDau: 0, ketThuc: 4, chu: 'Mở đầu' }, { batDau: 6, ketThuc: 9, chu: 'Docker là gì' }, { batDau: 9.2, ketThuc: 12, chu: 'Tiếp' }, { batDau: 20.5, ketThuc: 25, chu: 'Container' }];
    expect(ungVienChuong([0, 20], cau)).toEqual([
      { t: 6, ly: 'nghi-dai', cauSau: 'Docker là gì' }, { t: 20, ly: 'noi-clip', cauSau: 'Container' },
    ]);
  });
  it('chương theo luật YouTube', () => {
    expect(chuanHoaChuong([{ t: 3, ten: 'Mở' }, { t: 12, ten: 'Hai' }, { t: 15, ten: 'Gần quá' }, { t: 30, ten: 'Ba' }], 60).chuong)
      .toEqual([{ t: 0, ten: 'Mở' }, { t: 12, ten: 'Hai' }, { t: 30, ten: 'Ba' }]);
    const r = chuanHoaChuong([{ t: 0, ten: 'A' }, { t: 5, ten: 'B' }], 30);
    expect(r.chuong).toEqual([]);
    expect(r.canhBao).toMatch(/≥ 3/);
  });
  it('hashtag', () => {
    expect(chuanHoaHashtag(['docker', '#Docker', 'học lập trình', '#DevOps!', ''])).toEqual(['#docker', '#họclậptrình', '#DevOps']);
  });
  it('chọn khung có mặt, cách nhau, bù rải đều', () => {
    const mau = [
      { T: 1, r: [0.4, 0.2, 0.2, 0.3] as [number, number, number, number] },
      { T: 1.5, r: [0.4, 0.2, 0.2, 0.3] as [number, number, number, number] },
      { T: 8, r: [0.0, 0.2, 0.05, 0.1] as [number, number, number, number] },
      { T: 9, r: null },
    ];
    const ds = chonKhungDep(mau, [0, 10], 20);
    expect(ds[0]).toMatchObject({ T: 1, diem: 1 });
    expect(ds[1].T).toBe(8);
    expect(ds[2]).toMatchObject({ T: 5, mat: null });
    // Video ngắn: mốc bù luôn nằm TRONG bản dựng.
    const ngan = chonKhungDep([], [0], 5.48);
    expect(ngan.map((x) => x.T)).toEqual([1.37, 2.74, 4.11]);
    expect(noiDungNhanh('Selfie', [], [], 5).tieuDe).toEqual(['Selfie', 'Selfie | Video mới', 'Xem ngay: Selfie']);
  });
  it('tệp chữ sẵn dán', () => {
    const t = tepChuGoi({ tieuDe: ['A', 'B', 'C'], moTa: 'Dòng 1\nDòng 2', hashtag: ['#docker', '#devops'], chuong: [{ t: 0, ten: 'Mở' }, { t: 12, ten: 'Hai' }, { t: 30, ten: 'Ba' }] });
    expect(t.map((x) => x.ten)).toEqual(['tieu-de.txt', 'mo-ta-youtube.txt', 'chu-thich-tiktok-reels.txt', 'hashtag.txt', 'chuong-youtube.txt']);
    expect(t[1].du).toBe('Dòng 1\nDòng 2\n\nChương:\n0:00 Mở\n0:12 Hai\n0:30 Ba\n\n#docker #devops\n');
    expect(t[2].du).toBe('Dòng 1\n\n#docker #devops\n');
    const g = tepChuGoi({ tieuDe: ['A'], moTa: 'M', hashtag: [], chuong: [], ghiNguon: 'Nhạc: X (CC-BY)' });
    expect(g.find((x) => x.ten === 'mo-ta-youtube.txt')!.du).toBe('M\n\nNhạc: X (CC-BY)\n');
    expect(g.find((x) => x.ten === 'chu-thich-tiktok-reels.txt')!.du).toBe('M\n\nNhạc: X (CC-BY)\n');
  });
  it('ngắt chữ thumbnail vừa khung', () => {
    const r = ngatChuThumbnail('DOCKER TRONG 60 GIÂY', 500, 400, 200, (s, co) => s.length * co * 0.6);
    expect(r.dong.length).toBeLessThanOrEqual(3);
    for (const d of r.dong) expect(d.length * r.co * 0.6).toBeLessThanOrEqual(500);
  });
  it('nội dung nhanh không AI', () => {
    const nd = noiDungNhanh('2026-12-15 Tự quay nói chuyện', [{ a: 0, chu: 'Docker, công cụ đóng gói phần mềm.' }, { a: 5, chu: 'Container là gì? Docker chạy container.' }], [], 30);
    expect(nd.tieuDe[0]).toBe('Tự quay nói chuyện');
    expect(nd.tieuDe[1]).toBe('Docker, công cụ đóng gói phần mềm');
    expect(nd.hashtag[0]).toBe('#Docker');
    expect(nd.thumbnail).toHaveLength(3);
    expect(nd.chuong).toEqual([]);
  });
});
