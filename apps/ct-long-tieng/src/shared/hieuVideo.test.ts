import { describe, expect, it } from 'vitest';
import {
  BO_PHAN_TICH_HIEU, catCanh, caoDoKhung, conHan, docDiemCanh, dongCanh, duDoanHighlight, gopCanh, gopChuOcr, khoaCacheHieu, phanTichAm, phanTichLoi,
  SCHEMA_HIEU, timNgap, tomTatHieu, type ChiMucVideo,
} from './hieuVideo';

const diemDeu = (tong: number, cat: number[], nen = 0.004) => Array.from({ length: tong * 10 }, (_, i) => ({ t: i / 10, s: cat.some((c) => Math.abs(c - i / 10) < 1e-6) ? 0.8 : nen }));

describe('cảnh', () => {
  it('đọc metadata=print của ffmpeg', () => {
    const v = 'frame:0    pts:0       pts_time:0\nlavfi.scene_score=0.000000\nframe:1 pts:1 pts_time:0.1\nlavfi.scene_score=0.512000\n';
    expect(docDiemCanh(v)).toEqual([{ t: 0, s: 0 }, { t: 0.1, s: 0.512 }]);
  });
  it('cắt cảnh ở điểm nổi hẳn, bỏ điểm sát nhau, đo chuyển động', () => {
    const c = catCanh(diemDeu(20, [5, 5.3, 12]), 20);
    expect(c.map((x) => [x.a, x.b])).toEqual([[0, 5], [5, 12], [12, 20]]);
    expect(c.every((x) => x.chuyenDong < 0.012)).toBe(true);
  });
  it('máy lia đều (điểm cao liên tục) không vụn thành nhiều cảnh', () => {
    const d = Array.from({ length: 100 }, (_, i) => ({ t: i / 10, s: 0.35 + (i % 3) * 0.01 }));
    expect(catCanh(d, 10)).toHaveLength(1);
    expect(catCanh(d, 10)[0].chuyenDong).toBeGreaterThan(0.3);
  });
  it('gộp khung Vision: số người, cận mặt, chữ OCR gộp trùng, nhãn', () => {
    const k = [
      { t: 1, m: [[0.3, 0.1, 0.3, 0.45]], n: [[0.2, 0, 0.6, 1]], c: [['people', 0.9], ['indoor', 0.5]] as Array<[string, number]>, o: [['docker compose up', 0.9, [0, 0, 1, 1]]] as Array<[string, number, number[]]>, s: [0.2, 0.1, 0.5, 0.8], d: 0 },
      { t: 2, m: [[0.3, 0.1, 0.3, 0.4]], n: [], c: [['people', 0.8]] as Array<[string, number]>, o: [['docker compose up.', 0.95, [0, 0, 1, 1]], ['$ ls', 0.6, [0, 0, 1, 1]]] as Array<[string, number, number[]]>, s: null, d: 0 },
    ];
    const [c] = gopCanh([{ a: 0, b: 4, chuyenDong: 0.08 }], k);
    expect(c).toMatchObject({ i: 1, nguoi: 1, mat: 1, coMat: 'can', mucCD: 'manh', nhan: ['people'] });
    expect(c.chu[0]).toBe('docker compose up.');
    expect(c.chu).toHaveLength(2);
    expect(dongCanh({ ...c, i: 12, a: 41, b: 47 })).toBe("cảnh 12 (0:41–0:47): 1 người, cận mặt, chữ trên màn hình 'docker compose up.', '$ ls', nhãn people, chuyển động mạnh");
  });
  it('cảnh ngắn hơn bước lấy mẫu vẫn nhận khung gần nhất', () => {
    const [, c2] = gopCanh([{ a: 0, b: 2, chuyenDong: 0 }, { a: 2, b: 2.6, chuyenDong: 0 }], [{ t: 0, n: [] }, { t: 2.8, n: [[0, 0, 1, 1]] }]);
    expect(c2.nguoi).toBe(1);
  });
  it('gopChuOcr bỏ dòng chứa trong dòng khác, giới hạn số dòng', () => {
    expect(gopChuOcr([['Vì sao chép slide', 0.9], ['Vì sao chép slide không đủ', 0.9], ['a', 1]])).toEqual(['Vì sao chép slide không đủ']);
    expect(gopChuOcr(Array.from({ length: 20 }, (_, i) => [`dòng chữ số ${i}`, 0.9] as [string, number]), 8)).toHaveLength(8);
  });
});

describe('âm + lời', () => {
  it('cao độ của sóng sin 200 Hz', () => {
    const sr = 8000;
    const a = Float32Array.from({ length: 2000 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 200 * i) / sr));
    expect(caoDoKhung(a, sr, 0, 480)).toBeCloseTo(200, -1);
    expect(caoDoKhung(new Float32Array(2000), sr, 0, 480)).toBeNull();
  });
  it('ngập ngừng: từ đệm, lặp từ, lặp cụm, ngừng giữa câu, nói hỏng', () => {
    const tu = [
      { a: 0, b: 0.3, w: 'Hôm' }, { a: 0.3, b: 0.6, w: 'nay' }, { a: 0.7, b: 0.9, w: 'ờ' }, { a: 1, b: 1.2, w: 'mình' }, { a: 1.25, b: 1.4, w: 'mình' },
      { a: 2.5, b: 2.7, w: 'cài' }, { a: 2.8, b: 3, w: 'docker' }, { a: 3.1, b: 3.3, w: 'cài' }, { a: 3.4, b: 3.6, w: 'docker', p: 0.1 },
    ];
    const ng = timNgap(tu, [{ a: 0, b: 4 }]);
    expect(ng.map((x) => x.loai).sort()).toEqual(['lap', 'lap', 'ngung', 'noi-hong', 'tu-dem']);
  });
  it('phân tích lời: tốc độ, dB, từ nhấn; ghi rõ chưa tách người nói', () => {
    const khung = 0.03;
    const db = new Float32Array(200).fill(-30);
    for (let k = Math.floor(1 / khung); k < Math.ceil(1.4 / khung); k += 1) db[k] = -18;
    const tu = [{ a: 0.2, b: 0.6, w: 'Đây' }, { a: 0.6, b: 0.95, w: 'là' }, { a: 1, b: 1.4, w: 'Docker' }, { a: 1.5, b: 2, w: 'nhé.' }];
    const l = phanTichLoi(tu, null, db, new Array(200).fill(null), khung, { nguon: 'tu.json', ngonNgu: 'vi' });
    expect(l.cau).toHaveLength(1);
    expect(l.cau[0].nhan).toEqual(['Docker']);
    expect(l.cau[0].tocDo).toBeCloseTo(4 / 1.8, 1);
    expect(l.nguoiNoi).toBeNull();
    expect(l.ghiChu.join(' ')).toMatch(/người nói/);
  });
  it('âm: lặng, nền dưới giọng, đỉnh, cười', () => {
    const khung = 0.03;
    const db = new Float32Array(400).fill(-70);
    for (let k = 0; k < 300; k += 1) db[k] = -30; // nhạc đều dưới giọng 0–9 s
    const tu = Array.from({ length: 10 }, (_, i) => ({ a: i * 0.9, b: i * 0.9 + 0.4, w: 'x' }));
    const a = phanTichAm([{ a: 0, b: 9, loai: 'noi' }], db, khung, tu, null, [{ a: 3, chu: 'haha vui quá' }]);
    expect(a.nenDuoiGiong).toBe(true);
    expect(a.lang).toEqual([[9, 12]]);
    expect(a.cuoi).toEqual([3]);
  });
});

const chiMuc = (): ChiMucVideo => {
  const loi = phanTichLoi([], [{ a: 0, b: 3, chu: 'Xin chào' }, { a: 41, b: 44, chu: 'Đây là mẹo quan trọng nhất?' }], new Float32Array(2000).fill(-30), [], 0.03, { nguon: 'tu.json', ngonNgu: 'vi' });
  const canh = gopCanh([{ a: 0, b: 41, chuyenDong: 0.005 }, { a: 41, b: 47, chuyenDong: 0.09 }, { a: 47, b: 60, chuyenDong: 0.02 }], [{ t: 44, m: [[0.3, 0.1, 0.3, 0.5]], o: [['docker compose up', 0.9, [0, 0, 1, 1]]] }]);
  const am = phanTichAm([], new Float32Array(2000).fill(-30), 0.03, [], null, []);
  return { schema: SCHEMA_HIEU, boPhanTich: BO_PHAN_TICH_HIEU, tao: '', vanTay: 'abc', khoaLoi: 'k', tep: 'a.mp4', thoiLuong: 60, rong: 1920, cao: 1080, loi, canh, am, highlight: duDoanHighlight(loi, canh, am), luoi: null, doMat: {} };
};

describe('highlight + tóm tắt + bộ đệm', () => {
  it('highlight có lý do giải thích', () => {
    const h = chiMuc().highlight;
    expect(h[0].a).toBe(41);
    expect(h[0].ly.join(' ')).toMatch(/từ khoá/);
    expect(h[0].ly.join(' ')).toMatch(/câu hỏi/);
  });
  it('tóm tắt có câu mô tả cảnh, lọc theo khoảng, ít ký tự', () => {
    const cm = chiMuc();
    const s = tomTatHieu(cm);
    expect(s).toContain("cảnh 2 (0:41–0:47): 1 người, cận mặt, chữ trên màn hình 'docker compose up', chuyển động mạnh");
    expect(s.length).toBeLessThan(2000);
    const loc = tomTatHieu(cm, 'loi', 40, 50);
    expect(loc).toContain('mẹo quan trọng');
    expect(loc).not.toContain('Xin chào');
    expect(tomTatHieu(cm, 'day-du', 0, Infinity, 300).length).toBeLessThan(360);
  });
  it('khoá bộ đệm theo vân tay + phiên bản', () => {
    const cm = chiMuc();
    expect(conHan(cm, 'abc')).toBe(true);
    expect(conHan(cm, 'khac')).toBe(false);
    expect(conHan({ ...cm, boPhanTich: 'l0' }, 'abc')).toBe(false);
    expect(khoaCacheHieu('abc')).toContain(BO_PHAN_TICH_HIEU);
  });
});
