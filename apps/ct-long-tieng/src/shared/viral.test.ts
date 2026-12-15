import { describe, expect, it } from 'vitest';
import { duAnMoi } from './duAn';
import { apDung } from './lenh';
import { TIEN_TO_BRAND } from './brand';
import {
  cachChuViral, canhBaoThieuMocTu, lenhNeLowerThird, PHU_DE_DOC, chamCauHook, chonCauBo, chonHook, chuanHoaBoViral, chuDangDuPhong, ngayMucGoc, chuHook, diemGiuChan, doBanDung, doPhu, tuKhoaBRoll, type SoLieuBan,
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

describe('K6 viral — chữ khi thiếu mốc từng từ (smoke 0.3.1: bản TikTok không có chữ nào)', () => {
  const cau = [{ batDau: 0, ketThuc: 6, chu: 'Docker Compose là gì?' }, { batDau: 6, ketThuc: 20, chu: 'Một tệp chạy cả hệ thống.' }];
  it('có câu .srt mà không có mốc từ ⇒ đốt phụ đề câu: bật, trong vùng an toàn', () => {
    expect(cachChuViral(false, cau.length)).toBe('phu-de');
    expect(cachChuViral(true, cau.length)).toBe('caption');
    expect(cachChuViral(false, 0)).toBe('khong');
    const r = apDung(duAnMoi(20), { loai: 'datPhuDe', thayDoi: PHU_DE_DOC }, 20);
    expect(r.loi).toBeUndefined();
    expect(r.duAn.phuDe.bat).toBe(true);
    expect(r.duAn.phuDe.vungAnToan).toBe(true);
    expect(r.duAn.phuDe.kieu).toBe('nen');
    expect(r.duAn.phuDe.co).toBeGreaterThan(46);
  });
  it('cảnh báo nói thật: có câu ⇒ đã đốt phụ đề; không câu ⇒ "chưa có phụ đề", không hứa phụ đề thường', () => {
    expect(canhBaoThieuMocTu(2, 'chưa tải Whisper')).toMatch(/đốt PHỤ ĐỀ CÂU/);
    const khong = canhBaoThieuMocTu(0, 'chưa tải Whisper');
    expect(khong).toMatch(/CHƯA có phụ đề/);
    expect(khong).not.toMatch(/phụ đề thường|đốt PHỤ ĐỀ/);
    expect(khong).toMatch(/Model AI/);
  });
  it('điểm "Chữ" không tính watermark / lớp brand; tính phụ đề đốt', () => {
    let d = apDung(duAnMoi(20), { loai: 'themChu', noiDung: 'cuongthai.com', batDau: 0, ketThuc: 20 }, 20).duAn;
    d = apDung(d, { loai: 'suaLop', id: d.lop[0].id, thayDoi: { ten: `${TIEN_TO_BRAND}cuongthai.com` } }, 20).duAn;
    expect(doBanDung(d, [], cau, 20).tiLeChu).toBe(0);
    const coPd = apDung(d, { loai: 'datPhuDe', thayDoi: PHU_DE_DOC }, 20).duAn;
    expect(doBanDung(coPd, [], cau, 20).tiLeChu).toBeCloseTo(1, 2);
    const nguoiDung = apDung(duAnMoi(20), { loai: 'themChu', noiDung: 'VÌ SAO?', batDau: 0, ketThuc: 10 }, 20).duAn;
    expect(doBanDung(nguoiDung, [], cau, 20).tiLeChu).toBeCloseTo(0.5, 2);
  });
  it('lower third đè dải phụ đề ⇒ dời CẢ NHÓM (tấm lót + vạch + chữ) cùng một độ dời, lên trên dải', () => {
    let d = apDung(duAnMoi(20), { loai: 'datKhung', khung: '9:16', cachVua: 'cat' }, 20).duAn;
    d = apDung(d, { loai: 'themMotion', mau: 'lower-third', batDau: 6, ketThuc: 10, chu: ['Cường Hoàng', 'Lập trình viên'] }, 20).duAn;
    d = { ...d, lop: d.lop.map((l) => ({ ...l, ten: `${TIEN_TO_BRAND}${l.ten}`, y: l.y + (0.8 - d.lop[0].y) })) };
    const lenh = lenhNeLowerThird(d, cau, 0.7, 9 / 16, 0.12);
    expect(lenh.length).toBe(d.lop.length);
    const dy = new Set(lenh.map((l) => (l.loai === 'suaLop' ? Math.round(((l.thayDoi.y as number) - d.lop.find((x) => x.id === l.id)!.y) * 1000) : NaN)));
    expect(dy.size).toBe(1);
    let sau = d;
    for (const l of lenh) sau = apDung(sau, l, 20).duAn;
    const tamLot = sau.lop.find((l) => l.ten.endsWith('tấm lót'))!;
    expect(tamLot.loai === 'hinh' && tamLot.y + tamLot.cao / 2).toBeLessThanOrEqual(0.7);
    expect(lenhNeLowerThird(sau, cau, 0.7, 9 / 16, 0.12)).toEqual([]);
  });
});


describe('K6 viral — ngày của mục con theo mục gốc (không tách đôi qua nửa đêm)', () => {
  it('lấy tiền tố ngày của mục gốc', () => {
    expect(ngayMucGoc('2026-12-15 Docker Compose thực chiến')).toBe('2026-12-15');
    expect(ngayMucGoc('2026-12-15 Docker Compose thực chiến (2)')).toBe('2026-12-15');
  });
  it('mục không có / sai tiền tố ngày ⇒ null (dùng ngày hôm nay)', () => {
    expect(ngayMucGoc('Docker Compose')).toBeNull();
    expect(ngayMucGoc('2026-12-15')).toBeNull();
    expect(ngayMucGoc('2026-13-40 Sai ngày')).toBeNull();
    expect(ngayMucGoc('1999-01-01 Quá cũ')).toBeNull();
  });
});
