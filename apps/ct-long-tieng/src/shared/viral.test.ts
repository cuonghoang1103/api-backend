import { describe, expect, it } from 'vitest';
import { duAnMoi } from './duAn';
import {
  chamCauHook, chonCauBo, chonHook, chuanHoaBoViral, chuDangDuPhong, chuHook, diemGiuChan, doBanDung, doPhu, tuKhoaBRoll, type SoLieuBan,
} from './viral';

describe('K6 viral — chấm câu hook', () => {
  it('câu hỏi + con số được điểm cao hơn câu kể', () => {
    const hoi = chamCauHook('Tại sao 90% người mới học Docker bỏ cuộc?');
    const ke = chamCauHook('Hôm nay mình ngồi ở nhà.');
    expect(hoi.cauHoi).toBe(true);
    expect(hoi.coSo).toBe(true);
    expect(hoi.diem).toBeGreaterThan(ke.diem);
    expect(chamCauHook('Why do most developers never learn this?').cauHoi).toBe(true);
  });
  it('"một" / "bây giờ" không bị coi là con số', () => {
    expect(chamCauHook('bây giờ mình làm một cái container').coSo).toBe(false);
  });
  it('chữ hook ≤ 6 từ, bỏ từ đệm, in hoa', () => {
    expect(chuHook('ờ thì tại sao container lại nhẹ hơn máy ảo nhiều đến vậy')).toBe('TẠI SAO CONTAINER LẠI NHẸ HƠN…');
  });
  it('chọn 3 câu khác nhau, không chồng, chỉ câu còn trong bản dựng', () => {
    const cau = [
      { batDau: 0, ketThuc: 2, chu: 'Xin chào các bạn' },
      { batDau: 2, ketThuc: 6, chu: 'Tại sao Docker lại nhanh vậy?' },
      { batDau: 6, ketThuc: 9, chu: 'Có 3 lý do chính' },
      { batDau: 9, ketThuc: 12, chu: 'Đừng bao giờ chạy container bằng root' },
      { batDau: 30, ketThuc: 34, chu: 'Bao nhiêu người biết điều này?' },
    ];
    const h = chonHook(cau, 3, [[0, 20]]);
    expect(h).toHaveLength(3);
    expect(h[0].cau).toContain('Tại sao');
    expect(h.some((x) => x.a >= 30)).toBe(false);
    for (const x of h) expect(x.b - x.a).toBeLessThanOrEqual(3.2 + 1e-9);
  });
});

describe('K6 viral — điểm giữ chân (heuristic)', () => {
  const s: SoLieuBan = { tong: 30, soCat: 10, giayLang: 0, tiLeChu: 0.9, tiLeBRoll: 0.2, hook: { chu: 'Tại sao 3 lỗi này?', cauHoi: true, coSo: true, manh: true, chuGiay1: true } };
  it('đủ mọi thành phần = 100, công thức + nhãn heuristic đi kèm', () => {
    const d = diemGiuChan(s, 'tiktok');
    expect(d.tong).toBe(100);
    expect(d.thanhPhan.map((x) => x.ma)).toEqual(['hook', 'nhip', 'lang', 'chu', 'broll', 'dai']);
    expect(d.thanhPhan.reduce((a, x) => a + x.toiDa, 0)).toBe(100);
    expect(d.nhan).toMatch(/heuristic/);
    expect(d.congThuc).toMatch(/Hook \(25\)/);
  });
  it('lặng nhiều, không chữ, quá dài ⇒ điểm thấp', () => {
    const d = diemGiuChan({ ...s, giayLang: 20, tiLeChu: 0, tiLeBRoll: 0, tong: 200, soCat: 1, hook: { chu: '', cauHoi: false, coSo: false, manh: false, chuGiay1: false } }, 'shorts');
    expect(d.tong).toBeLessThan(10);
  });
  it('đo bản dựng: chữ, B-roll, lặng, số cắt', () => {
    const d = duAnMoi(30);
    d.chuoi = [{ id: 'a', nguon: '', a: 0, b: 10, amLuong: 1, tat: false }, { id: 'b', nguon: '', a: 12, b: 32, amLuong: 1, tat: false }];
    d.videoPhu = [{ id: 'v', nguon: 'x', a: 0, b: 3, batDau: 5, vua: 'phu', amLuong: 0 } as never];
    const tu = [{ a: 0.2, b: 1, w: 'a' }, { a: 3, b: 4, w: 'b' }, { a: 29, b: 29.8, w: 'c' }];
    const sl = doBanDung(d, tu, [{ batDau: 0, ketThuc: 4, chu: 'Tại sao vậy?' }], 30);
    expect(sl.soCat).toBe(3);
    expect(sl.tiLeBRoll).toBeCloseTo(0.1, 5);
    expect(sl.giayLang).toBeCloseTo(2 + 25, 5);
    expect(sl.hook.cauHoi).toBe(true);
  });
  it('độ phủ hợp khoảng', () => {
    expect(doPhu([[0, 2], [1, 3], [5, 6]], 10)).toBe(4);
  });
});

describe('K6 viral — rút gọn, B-roll, chữ đăng, lưu', () => {
  it('rút về trần: bỏ câu yếu, giữ câu đầu, cắt từ cuối lên', () => {
    const cau = Array.from({ length: 10 }, (_, i) => ({ batDau: i * 10, ketThuc: i * 10 + 10, chu: i === 3 ? 'Tại sao vậy?' : 'mình nói tiếp' }));
    const bo = chonCauBo(cau, 100, 60);
    expect(bo).toHaveLength(4);
    expect(bo.some(([a]) => a === 0 || a === 30)).toBe(false);
    expect(bo[0][0]).toBeGreaterThan(bo[1][0]);
    expect(chonCauBo(cau, 50, 60)).toEqual([]);
  });
  it('từ khoá lời ⇒ thẻ kho', () => {
    expect(tuKhoaBRoll('chạy Docker trên máy chủ')).toBe('lập trình gõ phím');
    expect(tuKhoaBRoll('xin chào')).toBeNull();
  });
  it('chữ đăng dự phòng xưng "mình", có hashtag nền tảng', () => {
    const c = chuDangDuPhong(null, 'Docker giúp đóng gói ứng dụng. Docker chạy mọi nơi.', 'shorts');
    expect(c.moTa).toMatch(/Mình/);
    expect(c.hashtag).toContain('#shorts');
    expect(c.hashtag).toContain('#docker');
    expect(chuDangDuPhong(null, 'Docker chạy trên máy chủ, chạy trên mọi nơi', 'tiktok').hashtag).not.toContain('#chay');
    expect(chamCauHook('muốn chia sẻ với bạn').ly).toContain('mẩu giữa câu');
  });
  it('chuẩn hoá bộ biến thể: bỏ mã mục xấu, nền tảng trùng, tệp lạ', () => {
    const b = chuanHoaBoViral({
      mucDo: 'manh',
      ban: [
        { ma: 'tiktok', mucId: '2026 A · Viral TikTok', tep: 'x [Viral TikTok].mp4', diem: { tong: 140, thanhPhan: [] } },
        { ma: 'tiktok', mucId: 'B' }, { ma: 'reels', mucId: '../x' }, { ma: 'shorts', mucId: 'C', tep: '../a.mp4' },
      ],
    });
    expect(b?.ban.map((x) => x.ma)).toEqual(['tiktok', 'shorts']);
    expect(b?.ban[0].diem.tong).toBe(100);
    expect(b?.ban[1].tep).toBeNull();
    expect(chuanHoaBoViral({ ban: [] })).toBeNull();
  });
});
