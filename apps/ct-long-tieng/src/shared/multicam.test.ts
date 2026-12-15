import { describe, expect, it } from 'vitest';
import { chuanHoaDuAn, duAnMoi, type DuAn } from './duAn';
import { apDung, ghiLichSu, lichSuMoi, TIEN_TO_LUOT } from './lenh';
import { catTuDung, chuanHoaCat, doanMulticam, doiCat, gocTai, tuDongChonGoc, videoPhuMulticam } from './multicam';

/** Dự án 60 s video chính + multicam 3 góc (góc 2 lệch +2 s, góc 3 lệch −1,5 s và dài 50 s). */
function duAnMc(): DuAn {
  const d = duAnMoi(60);
  const r = apDung(d, { loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'goc-b', lech: 2, toc: 1, tinCay: 0.9, dai: 80 }, { nguon: 'goc-c', lech: -1.5, toc: 1, dai: 50 }] });
  expect(r.loi).toBeUndefined();
  return r.duAn;
}

describe('chuanHoaCat', () => {
  it('sắp, bỏ điểm cùng góc với đoạn trước, bỏ góc ngoài 1..n, điểm sát nhau giữ điểm sau', () => {
    expect(chuanHoaCat([{ t: 5, goc: 2 }, { t: 1, goc: 1 }, { t: 3, goc: 2 }, { t: 9, goc: 7 }, { t: 3.005, goc: 3 }], 3)).toEqual([{ t: 3.005, goc: 3 }, { t: 5, goc: 2 }]);
    expect(chuanHoaCat('rác', 3)).toEqual([]);
  });
  it('gocTai', () => {
    const m = { cat: [{ t: 2, goc: 2 }, { t: 4, goc: 3 }] };
    expect([gocTai(m, 0), gocTai(m, 2), gocTai(m, 3.9), gocTai(m, 10)]).toEqual([1, 2, 2, 3]);
  });
});

describe('taoMulticam + chuẩn hoá', () => {
  it('góc 1 phải đang trên rãnh chính; tồn tại qua chuanHoaDuAn', () => {
    expect(apDung(duAnMoi(60), { loai: 'taoMulticam', goc: [{ nguon: 'x' }, { nguon: 'y', lech: 0 }] }).loi).toBeTruthy();
    expect(apDung(duAnMoi(60), { loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'y' }] }).loi).toBeTruthy();
    const d = duAnMc();
    const d2 = chuanHoaDuAn(JSON.parse(JSON.stringify(d)), 60);
    expect(d2.multicam?.goc.map((g) => g.nguon)).toEqual(['', 'goc-b', 'goc-c']);
    expect(d2.multicam?.goc[0]).toEqual({ nguon: '', lech: 0, toc: 1 });
  });
  it('tiếng chính ⇒ tiengThay của góc 1; xoaMulticam gỡ cả hai', () => {
    const d = apDung(duAnMc(), { loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'goc-b', lech: 2 }], tieng: { muc: 'mic', lech: 0.5, toc: 1 } }).duAn;
    expect(d.tiengThay).toEqual([{ nguon: '', muc: 'mic', lech: 0.5, toc: 1 }]);
    expect(d.multicam?.tieng).toBe('mic');
    const x = apDung(d, { loai: 'xoaMulticam' }).duAn;
    expect(x.multicam).toBeUndefined();
    expect(x.tiengThay).toBeUndefined();
  });
});

describe('chuyển góc', () => {
  it('chuyenGoc (đang phát) chèn điểm; caDoan đổi cả đoạn; den chỉ đổi khoảng', () => {
    let d = duAnMc();
    d = apDung(d, { loai: 'chuyenGoc', t: 10, goc: 2 }).duAn;
    d = apDung(d, { loai: 'chuyenGoc', t: 20, goc: 3 }).duAn;
    expect(d.multicam?.cat).toEqual([{ t: 10, goc: 2 }, { t: 20, goc: 3 }]);
    d = apDung(d, { loai: 'chuyenGoc', t: 15, goc: 1, caDoan: true }).duAn;
    expect(d.multicam?.cat).toEqual([{ t: 20, goc: 3 }]);
    d = apDung(d, { loai: 'chuyenGoc', t: 30, goc: 2, den: 35 }).duAn;
    expect(d.multicam?.cat.map((c) => [Math.round(c.t * 100) / 100, c.goc])).toEqual([[20, 3], [30, 2], [35, 3]]);
    expect(apDung(d, { loai: 'chuyenGoc', t: 10, goc: 9 }).loi).toBeTruthy();
  });
  it('cả lượt phát (khoá luot:) = MỘT bước hoàn tác', () => {
    let ls = lichSuMoi(duAnMc());
    const khoa = `${TIEN_TO_LUOT}mc-phat-1`;
    for (const [t, g] of [[5, 2], [9, 3], [14, 1], [20, 2]] as const) ls = ghiLichSu(ls, apDung(ls.hienTai, { loai: 'chuyenGoc', t, goc: g }).duAn, khoa, t * 1000);
    expect(ls.truoc.length).toBe(1);
    expect(ls.hienTai.multicam?.cat.length).toBe(4);
  });
  it('doiCat dời điểm, kẹp giữa hai điểm kề', () => {
    const d = apDung(duAnMc(), { loai: 'datCatMulticam', cat: [{ t: 10, goc: 2 }, { t: 20, goc: 3 }] }).duAn;
    expect(doiCat(d.multicam!, 10, 12)[0].t).toBe(12);
    expect(doiCat(d.multicam!, 10, 25)[0].t).toBeLessThan(20);
  });
});

describe('trải ra timeline + video phủ', () => {
  it('đoạn bám NỘI DUNG: cắt bỏ một khúc rãnh chính, điểm chuyển vẫn ở đúng giây nguồn', () => {
    let d = apDung(duAnMc(), { loai: 'datCatMulticam', cat: [{ t: 10, goc: 2 }, { t: 30, goc: 3 }] }).duAn;
    d = apDung(d, { loai: 'catBoDoan', a: 15, b: 25 }, 60).duAn; // bỏ 10 s giữa đoạn góc 2
    const ds = doanMulticam(d).map((x) => [x.T0, x.T1, x.goc]);
    expect(ds).toEqual([[0, 10, 1], [10, 15, 2], [15, 20, 2], [20, 50, 3]]);
    const vp = videoPhuMulticam(d);
    // Góc 2: nguồn 10–15 ⇒ giây góc 12–17 tại 10; nguồn 25–30 ⇒ 27–32 tại 15. Góc 3 (lệch −1,5, dài 50): nguồn 30–51,5 ⇒ 28,5–50.
    expect(vp.map((v) => [v.nguon, v.a, v.b, v.batDau])).toEqual([
      ['goc-b', 12, 17, 10], ['goc-b', 27, 32, 15], ['goc-c', 28.5, 50, 20],
    ]);
    expect(vp.every((v) => v.vua === 'phu' && v.amLuong === 0)).toBe(true);
  });
  it('góc chưa ghi (lech âm) ⇒ phần đầu hiện góc 1; clip đổi tốc độ bị bỏ qua', () => {
    let d = apDung(duAnMc(), { loai: 'datCatMulticam', cat: [{ t: 0, goc: 3 }] }).duAn;
    expect(videoPhuMulticam(d)[0]).toMatchObject({ a: 0, batDau: 1.5 });
    d = { ...d, chuoi: d.chuoi.map((c) => ({ ...c, toc: 2 })) };
    expect(videoPhuMulticam(d)).toEqual([]);
  });
  it('trôi nhịp ⇒ chia khúc ≤ 30 s neo giữa', () => {
    const d = apDung(duAnMoi(100), { loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'b', lech: 1, toc: 1.0005 }] }).duAn;
    const vp = videoPhuMulticam(apDung(d, { loai: 'datCatMulticam', cat: [{ t: 0, goc: 2 }] }).duAn);
    expect(vp.length).toBe(4);
    for (const v of vp) {
      const giua = v.batDau + (v.b - v.a) / 2;
      expect(Math.abs((v.a + v.b) / 2 - (1 + 1.0005 * giua))).toBeLessThan(1e-9);
    }
  });
  it('catTuDung (giây dựng) — thay toàn bộ; mốc ngoài clip góc 1 bị bỏ', () => {
    let d = duAnMc();
    d = apDung(d, { loai: 'catBoDoan', a: 15, b: 25 }, 60).duAn;
    const { cat, boQua } = catTuDung(d, [{ t: 5, goc: 2 }, { t: 12, goc: 3 }, { t: 99, goc: 2 }], true);
    expect(boQua).toEqual([]); // 99 ⇒ cuối chuỗi (vẫn trên clip góc 1)
    expect(cat).toEqual([{ t: 5, goc: 2 }, { t: 12, goc: 3 }, { t: 60, goc: 2 }]);
    const r = apDung(d, { loai: 'datCatMulticam', catDung: [{ t: 5, goc: 2 }, { t: 12, goc: 3 }] });
    expect(doanMulticam(r.duAn).map((x) => x.goc)).toEqual([1, 2, 3, 3]);
  });
});

describe('tuDongChonGoc', () => {
  it('chọn góc có tiếng to nhất, khử chênh độ nhạy, giữ tối thiểu', () => {
    const d = duAnMoi(40);
    const m = apDung(d, { loai: 'taoMulticam', goc: [{ nguon: '' }, { nguon: 'b', lech: 0 }] }).duAn.multicam!;
    const r = 50;
    // Người A (gần góc 1) nói 0–10 s và 20–30 s; người B (gần góc 2) nói 10–20 s, 30–40 s. Mic góc 2 nhạy gấp đôi.
    const s1 = new Uint8Array(40 * r);
    const s2 = new Uint8Array(40 * r);
    for (let i = 0; i < 40 * r; i += 1) {
      const a = Math.floor(i / r / 10) % 2 === 0;
      s1[i] = a ? 120 : 30;
      s2[i] = Math.min(255, (a ? 30 : 120) * 2);
    }
    const cat = tuDongChonGoc(m, [{ tocDo: r, du: s1 }, { tocDo: r, du: s2 }], [[0, 40]]);
    expect(cat.map((c) => [Math.round(c.t), c.goc])).toEqual([[10, 2], [20, 1], [30, 2]]);
  });
});
