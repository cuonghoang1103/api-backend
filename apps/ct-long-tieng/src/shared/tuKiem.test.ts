import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from './duAn';
import { apDung } from './lenh';
import { lenhSuaSoat, type HopChu, type LoiSoat } from './soatBanXuat';
import {
  baoCaoVong, chenhGiongNhac, chonMocKiem, doSang, doThiAmChu, ducUocLuong, ketLuanVong, loiCatGiuaTu, loiCheMat,
  cauMocTu, loiImLangAm, loiKhungTrong, loiNhacLanGiong, noiMat, phanCheMat, TRAN_KHUNG, vongMoi, type DuLieuAm, type KhungDo,
} from './tuKiem';

/** Dự án 9:16 20 s: một clip, chữ giữa khung 2–8 s, nhạc nền, phụ đề đốt. */
function duAnThu(): DuAn {
  let d = duAnMoi(20);
  d = apDung(d, { loai: 'datKhung', khung: '9:16' }, 20).duAn;
  d = apDung(d, { loai: 'themChu', noiDung: 'Docker là gì', batDau: 2, ketThuc: 8, kieu: { y: 0.4, co: 60 } }, 20).duAn;
  d = apDung(d, { loai: 'themAmPhu', khoId: 'n1', tep: 'nhac/a.mp3', kieu: 'nhac', batDau: 0, ketThuc: 20, thoiLuongTep: 60, amLuong: 0.8 }, 20).duAn;
  d = apDung(d, { loai: 'datPhuDe', thayDoi: { bat: true } }, 20).duAn;
  d = apDung(d, { loai: 'datAmThanh', giamNhacKhiNoi: false, chuanHoa: false }, 20).duAn;
  return d;
}

const hopChu = (d: DuAn, y0: number, y1: number): HopChu => {
  const l = d.lop[0];
  return { id: l.id, ten: 'Docker là gì', a: l.batDau, b: l.ketThuc, x0: 0.25, x1: 0.75, y0, y1, x: 0.5, y: (y0 + y1) / 2, co: 60 };
};

describe('chọn mốc khung', () => {
  it('lưới đều + mốc lớp chữ + một mốc giữa chuyển cảnh, không vượt trần', () => {
    let d = duAnThu();
    d = apDung(d, { loai: 'catTai', t: 10 }, 20).duAn;
    d = apDung(d, { loai: 'suaClip', id: d.chuoi[1].id, chuyen: { kieu: 'mo', dai: 1 } }, 20).duAn;
    const ds = chonMocKiem(d);
    expect(ds.length).toBeGreaterThan(5);
    expect(ds.length).toBeLessThanOrEqual(TRAN_KHUNG);
    expect(ds.some((t) => Math.abs(t - 2.3) < 0.01)).toBe(true); // 0,3 s sau khi lớp chữ hiện
    // KHUNGDU: khung nháp có trộn chuyển cảnh ⇒ có đúng một mốc giữa chỗ nối (lệch nhẹ sau mốc nối), không né nữa.
    expect(ds.filter((t) => Math.abs(t - 10) < 0.25)).toEqual([10.2]);
    expect([...ds].sort((p, q) => p - q)).toEqual(ds);
    expect(chonMocKiem(d, 4, 6).every((t) => t >= 4 && t < 6)).toBe(true);
  });
});

describe('chữ che mặt', () => {
  const mat: [number, number, number, number] = [0.35, 0.35, 0.3, 0.15];

  it('lớp chữ đè mặt nhiều khung ⇒ LỖI + dời ra chỗ trống trong vùng an toàn', () => {
    const d = duAnThu();
    const h = hopChu(d, 0.37, 0.43);
    const khung: KhungDo[] = [3, 5, 7].map((T) => ({ T, mat: [mat], noiBat: null, hop: [h], pdKhac: null }));
    const loi = loiCheMat(khung, d, { rong: 1080, cao: 1920 }, 2);
    expect(loi).toHaveLength(1);
    expect(loi[0]).toMatchObject({ loai: 'che-mat', muc: 'loi' });
    const s = loi[0].sua[0];
    expect(s.kieu).toBe('doi-lop');
    const y = (s as { y: number }).y;
    const moi = { ...h, y0: h.y0 + (y - h.y!), y1: h.y1 + (y - h.y!) };
    expect(phanCheMat(moi, mat)).toBeLessThan(0.01);
    expect(moi.y0).toBeGreaterThanOrEqual(0.1);
    // Áp được bằng lệnh chung với Soát.
    const { lenh } = lenhSuaSoat(loi, d);
    expect(lenh).toEqual([{ loai: 'suaLop', id: d.lop[0].id, thayDoi: { y } }]);
  });

  it('lớp trong cụm (tấm lót lower third) dời cùng một khoảng', () => {
    const d = duAnThu();
    const h = hopChu(d, 0.37, 0.43);
    const lot = { id: 'lot', y: 0.41, x0: 0.2, x1: 0.8, y0: 0.36, y1: 0.46 };
    const loi = loiCheMat([3, 5].map((T) => ({ T, mat: [mat], noiBat: null, hop: [h], pdKhac: null })), d, { rong: 1080, cao: 1920 }, 2, { [h.id]: [lot] });
    const [a, b] = loi[0].sua as Array<{ id: string; y: number }>;
    expect(b.id).toBe('lot');
    expect(b.y - lot.y).toBeCloseTo(a.y - h.y!, 4);
    const dy = b.y - lot.y;
    const m = noiMat(mat);
    expect(lot.y1 + dy <= m.y0 + 1e-6 || lot.y0 + dy >= m.y1 - 1e-6).toBe(true); // cả cụm ra khỏi mặt
  });

  it('không chạm mặt ⇒ không lỗi; lớp có keyframe ⇒ không tự sửa', () => {
    const d = duAnThu();
    expect(loiCheMat([{ T: 3, mat: [mat], noiBat: null, hop: [hopChu(d, 0.7, 0.75)], pdKhac: null }], d, { rong: 1080, cao: 1920 }, 2)).toHaveLength(0);
    const k = { ...hopChu(d, 0.37, 0.43), coKhoa: true };
    const loi = loiCheMat([{ T: 3, mat: [mat], noiBat: null, hop: [k], pdKhac: null }], d, { rong: 1080, cao: 1920 }, 2);
    expect(loi[0].sua).toEqual([]);
    expect(loi[0].cachSua).toMatch(/keyframe/);
  });

  it('phụ đề che mặt ⇒ đổi lên trên khi chỗ mới sạch', () => {
    const d = duAnThu();
    const matDuoi: [number, number, number, number] = [0.4, 0.6, 0.2, 0.15];
    const pd: HopChu = { id: 'phu-de', ten: 'Phụ đề', a: 0, b: 20, x0: 0.1, x1: 0.9, y0: 0.66, y1: 0.72 };
    const khung: KhungDo[] = [4, 6].map((T) => ({ T, mat: [matDuoi], noiBat: null, hop: [pd], pdKhac: { x0: 0.1, x1: 0.9, y0: 0.15, y1: 0.21 } }));
    const loi = loiCheMat(khung, d, { rong: 1080, cao: 1920 }, 2);
    expect(loi[0].sua).toEqual([{ kieu: 'phu-de-vi-tri', viTri: 'tren' }]);
    expect(lenhSuaSoat(loi, d).lenh).toEqual([{ loai: 'datPhuDe', thayDoi: { viTri: 'tren' } }]);
  });

  it('không thấy mặt, chữ phủ vật chính nhỏ ⇒ chỉ cảnh báo', () => {
    const d = duAnThu();
    const loi = loiCheMat([{ T: 3, mat: [], noiBat: [0.3, 0.36, 0.4, 0.1], hop: [hopChu(d, 0.37, 0.43)], pdKhac: null }], d, { rong: 1080, cao: 1920 }, 2);
    expect(loi[0].muc).toBe('canh-bao');
  });
});

describe('cắt giữa từ', () => {
  const tu = [{ a: 1, b: 1.4, w: 'Xin' }, { a: 1.5, b: 2, w: 'chào' }, { a: 5, b: 5.6, w: 'Docker' }, { a: 5.7, b: 6.2, w: 'nhé' }];

  it('cuối clip rơi giữa từ (giữ > nửa) ⇒ nới; đầu clip giữ < nửa ⇒ xén bỏ mẩu', () => {
    let d = duAnMoi(20);
    d = apDung(d, { loai: 'catTai', t: 1.9 }, 20).duAn; // clip 1: 0–1,9 (cắt giữa "chào", giữ 80 %)
    d = apDung(d, { loai: 'catBoDoan', a: 1.9, b: 5.5 }, 20).duAn; // clip 2 bắt đầu 5,5 (giữa "Docker", giữ 17 %)
    expect(d.chuoi).toHaveLength(2);
    const loi = loiCatGiuaTu(d.chuoi, () => tu);
    expect(loi).toHaveLength(2);
    expect(loi[0].sua[0]).toMatchObject({ kieu: 'doi-clip', id: d.chuoi[0].id, b: 2.05 });
    expect(loi[1].sua[0]).toMatchObject({ kieu: 'doi-clip', id: d.chuoi[1].id, a: 5.63 });
    const { lenh } = lenhSuaSoat(loi, d);
    expect(lenh.map((l) => l.loai)).toEqual(['suaClip', 'suaClip']);
    let x = d;
    for (const l of lenh) x = apDung(x, l, 20).duAn;
    expect(loiCatGiuaTu(x.chuoi, () => tu)).toHaveLength(0);
  });

  it('tách khít cùng nguồn và cắt đúng khe ⇒ không lỗi; thiếu mốc từ ⇒ bỏ qua', () => {
    let d = duAnMoi(20);
    d = apDung(d, { loai: 'catTai', t: 1.7 }, 20).duAn; // tách khít — không mất tiếng
    expect(loiCatGiuaTu(d.chuoi, () => tu)).toHaveLength(0);
    d = apDung(duAnMoi(20), { loai: 'catBoDoan', a: 2.2, b: 4.8 }, 20).duAn;
    expect(loiCatGiuaTu(d.chuoi, () => tu)).toHaveLength(0);
    expect(loiCatGiuaTu(apDung(duAnMoi(20), { loai: 'catTai', t: 1.7 }, 20).duAn.chuoi, () => undefined)).toHaveLength(0);
  });
});

describe('âm thanh', () => {
  const am = (g: number, n: number, dai = 20, buoc = 0.5): DuLieuAm => ({
    giong: Array.from({ length: dai / buoc }, (_, i) => (i * buoc >= 4 && i * buoc < 12 ? g : null)),
    nhac: Array.from({ length: dai / buoc }, () => n),
    master: Array.from({ length: dai / buoc }, (_, i) => (i * buoc >= 4 && i * buoc < 12 ? g : i * buoc < 2 ? -40 : null)),
    buoc,
  });

  it('nhạc gần bằng giọng ⇒ LỖI, sửa = bật ducking + hạ nhạc; giọng rõ ⇒ sạch', () => {
    const d = duAnThu();
    const loi = loiNhacLanGiong(am(-20, -21), null, d);
    expect(loi).toHaveLength(1);
    expect(loi[0]).toMatchObject({ loai: 'nhac-che', muc: 'loi' });
    expect(loi[0].t).toBeCloseTo(4, 0);
    expect(loi[0].sua[0]).toEqual({ kieu: 'ducking' });
    expect(lenhSuaSoat(loi, d).lenh[0]).toMatchObject({ loai: 'datAmThanh', giamNhacKhiNoi: true, chuanHoa: true });
    expect(loiNhacLanGiong(am(-18, -32), null, d)).toHaveLength(0);
  });

  it('ducking đang bật ⇒ trừ mức lùi ước lượng (−20 LUFS ⇒ ~12 dB)', () => {
    const d = apDung(duAnThu(), { loai: 'datAmThanh', giamNhacKhiNoi: true }, 20).duAn;
    expect(ducUocLuong(-20)).toBeCloseTo(12.25, 1);
    expect(loiNhacLanGiong(am(-20, -21), null, d)).toHaveLength(0);
    const loi = loiNhacLanGiong(am(-30, -28), null, d);
    expect(loi).toHaveLength(1);
    expect(loi[0].sua.some((s) => s.kieu === 'ha-nhac')).toBe(true);
  });

  it('có mốc từ ⇒ chỉ tính mẫu có lời; đồ thị chữ', () => {
    const tu = [{ a: 4, b: 5, w: 'a' }];
    expect(chenhGiongNhac(am(-20, -21), tu, false).every((x) => x.t > 4 && x.t < 5.4)).toBe(true);
    expect(doThiAmChu(am(-20, -30), false, 20)).toMatch(/^0:00 —\/-30 · /);
  });

  it('TUKIEM047: có mốc ước lượng (phụ đề theo câu) ⇒ không báo "CHƯA có mốc từ", nhắc tao_phu_de THAY phụ đề', () => {
    expect(cauMocTu(true, 2)).toMatchObject({ tomTat: 'có mốc từ', goiY: null });
    const u = cauMocTu(false, 1);
    expect(u.tomTat).toMatch(/ƯỚC LƯỢNG/);
    expect(u.tomTat).not.toMatch(/CHƯA/);
    expect(u.goiY).toMatch(/THAY phụ đề/);
    expect(loiImLangAm(am(-20, -70), 20, u.imLang)[0].moTa).toMatch(/chỉ có mốc từ ước lượng\)/);
    expect(cauMocTu(false, 0)).toMatchObject({ tomTat: 'CHƯA có mốc từ' });
  });

  it('im lặng dài theo master (khi chưa có mốc từ)', () => {
    const loi = loiImLangAm(am(-20, -70), 20);
    expect(loi.length).toBeGreaterThanOrEqual(1);
    expect(loi[0]).toMatchObject({ loai: 'im-lang', muc: 'loi' });
    expect(loi[0].sua[0]).toMatchObject({ kieu: 'cat-lang' });
  });
});

describe('khung đen / trống', () => {
  it('đo độ sáng + gom khung đen liền nhau thành lỗi', () => {
    const den = new Uint8ClampedArray(400 * 4);
    const sang = new Uint8ClampedArray(400 * 4).map((_, i) => (i % 8 < 4 ? 250 : 10));
    expect(doSang(den).sang).toBeLessThan(0.01);
    expect(doSang(sang).lech).toBeGreaterThan(0.3);
    const d = duAnThu();
    const k = (T: number, s: number, l: number): KhungDo => ({ T, mat: [], noiBat: null, hop: [], pdKhac: null, sang: s, lech: l });
    const loi = loiKhungTrong([k(1, 0.5, 0.2), k(3, 0.01, 0), k(5, 0.01, 0), k(7, 0.5, 0.2), k(9, 0.6, 0.01)], d, 2);
    expect(loi.map((x) => [x.loai, x.muc])).toEqual([['khung-den', 'loi'], ['khung-trong', 'canh-bao']]);
  });
});

describe('vòng lặp', () => {
  const loiSua: LoiSoat = { ma: 'a', loai: 'che-mat', muc: 'loi', t: 1, moTa: '', cachSua: '', sua: [{ kieu: 'ducking' }] };
  const loiKhong: LoiSoat = { ma: 'b', loai: 'khung-den', muc: 'loi', t: 2, moTa: '', cachSua: '', sua: [] };

  it('vòng 1 còn lỗi sửa được ⇒ tiếp; vòng 2 (= trần mặc định) ⇒ dừng + câu báo cáo', () => {
    const t1 = vongMoi(null, 'luot-1', undefined, 1000);
    expect(t1).toMatchObject({ vong: 1, toiDa: 2 });
    const k1 = ketLuanVong(t1, [loiSua, loiKhong]);
    expect(k1.tiepTuc).toBe(true);
    const t2 = vongMoi(k1.tt, 'luot-1', undefined, 2000);
    expect(t2.vong).toBe(2);
    const k2 = ketLuanVong(t2, [loiKhong]);
    expect(k2.tiepTuc).toBe(false);
    expect(k2.cau).toMatch(/Đã kiểm 2 vòng \(vòng 1 có 2 lỗi\), còn 1 lỗi, trong đó 1 lỗi không tự sửa được vì: b \(/);
    // Đã chốt dừng ⇒ lần gọi sau (cùng lượt) bắt đầu chuỗi vòng mới, không ra "vòng 3/2".
    expect(vongMoi(k2.tt, 'luot-1', undefined, 3000).vong).toBe(1);
  });

  it('lượt khác / hết hạn / lamMoi ⇒ về vòng 1; trần 1..5', () => {
    const t = { ...vongMoi(null, 'x', 3, 0), vong: 2 };
    expect(vongMoi(t, 'y', undefined, 1).vong).toBe(1);
    expect(vongMoi(t, 'x', undefined, 30 * 60_000).vong).toBe(1);
    expect(vongMoi(t, 'x', undefined, 1, true).vong).toBe(1);
    expect(vongMoi(t, 'x', undefined, 1).vong).toBe(3);
    expect(vongMoi(null, 'x', 99, 0).toiDa).toBe(5);
    expect(vongMoi(null, 'x', 0, 0).toiDa).toBe(1);
  });

  it('không bớt lỗi so với vòng trước ⇒ dừng sớm; sạch ⇒ dừng', () => {
    const t1 = vongMoi(null, 'k', 5, 0);
    const k1 = ketLuanVong(t1, [loiSua]);
    const k2 = ketLuanVong(vongMoi(k1.tt, 'k', 5, 1), [loiSua]);
    expect(k2.tiepTuc).toBe(false);
    expect(k2.cau).toMatch(/không bớt lỗi/);
    expect(ketLuanVong(vongMoi(null, 'k', 5, 0), []).tiepTuc).toBe(false);
    expect(baoCaoVong({ ...t1, lichSu: [] }, [])).toBe('Đã kiểm 1 vòng, không còn lỗi.');
  });
});
