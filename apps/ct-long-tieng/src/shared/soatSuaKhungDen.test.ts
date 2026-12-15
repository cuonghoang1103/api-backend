/**
 * 16/12 — hai lỗi của "Sửa" trong Soát:
 *  1. Khung đen NGẮN (~0,5–0,6 s) bấm Sửa không cắt gì: lệnh cắt chừa đệm 0,25 s mỗi đầu như cắt lặng ⇒ đoạn ≤ 0,6 s bị
 *     catKhoangLang bỏ qua ("không có khoảng lặng nào đủ dài"), đoạn dài hơn thì vẫn chừa 0,5 s khung đen.
 *  2. Câu "Đã sửa N lỗi" đếm cả lỗi có lệnh bị từ chối ⇒ `tomTatSua` chỉ đếm lỗi đã áp được.
 */
import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from './duAn';
import { apDung } from './lenh';
import { tongDaiChuoi } from './chuoi';
import { lenhSuaSoat, soat, tomTatSua, type DoBanXuat, type LoiSoat } from './soatBanXuat';

const doDen = (den: Array<{ a: number; b: number }>): DoBanXuat => ({
  tep: 'ban.mp4', thoiLuong: 10, rong: 1920, cao: 1080, coAm: false, I: null, lra: null, tp: null, sp: null, khung: [], lang: [], den, dung: [],
});
const ap = (d: DuAn, loi: LoiSoat[]): DuAn => {
  let x = d;
  for (const l of lenhSuaSoat(loi, d).lenh) { const r = apDung(x, l, tongDaiChuoi(x.chuoi)); expect(r.loi).toBeUndefined(); x = r.duAn; }
  return x;
};

describe('Sửa khung đen (Soát)', () => {
  it('khung đen 0,55 s ⇒ lỗi có lệnh sửa và Sửa cắt ĐÚNG đoạn đen (không chừa đệm)', () => {
    const d = duAnMoi(10);
    const loi = soat(doDen([{ a: 4.2, b: 4.75 }]), { duAn: d, tong: 10, tu: null, cau: [], hop: [] }, { rong: 1920, cao: 1080 });
    const den = loi.filter((x) => x.loai === 'khung-den');
    expect(den).toHaveLength(1);
    expect(den[0].muc).toBe('loi');
    const { lenh, boQua } = lenhSuaSoat(den, d);
    expect(boQua).toEqual([]);
    expect(lenh).toHaveLength(1);
    const x = ap(d, den);
    expect(tongDaiChuoi(x.chuoi)).toBeCloseTo(10 - 0.55, 3);
    expect(x.chuoi.map((c) => [c.a, c.b])).toEqual([[0, 4.2], [4.75, 10]]);
  });

  it('khung đen 0,6 s lệch ms ⇒ mép làm tròn ra ngoài, không sót mẩu đen', () => {
    const d = duAnMoi(10);
    const loi = soat(doDen([{ a: 2.0334, b: 2.6336 }]), { duAn: d, tong: 10, tu: null, cau: [], hop: [] }, { rong: 1920, cao: 1080 });
    const s = loi.find((y) => y.loai === 'khung-den')!.sua[0];
    expect(s).toMatchObject({ kieu: 'cat-lang', a: 2.033, b: 2.634, dem: 0 });
    expect(ap(d, loi.filter((y) => y.loai === 'khung-den')).chuoi.map((c) => [c.a, c.b])).toEqual([[0, 2.033], [2.634, 10]]);
  });

  it('khung đen 2 s ⇒ cắt trọn 2 s (trước đây chừa 0,5 s đen)', () => {
    const d = duAnMoi(10);
    const loi = soat(doDen([{ a: 3, b: 5 }]), { duAn: d, tong: 10, tu: null, cau: [], hop: [] }, { rong: 1920, cao: 1080 });
    expect(tongDaiChuoi(ap(d, loi.filter((y) => y.loai === 'khung-den')).chuoi)).toBeCloseTo(8, 3);
  });

  it('khung đen vắt qua chỗ nối hai clip ⇒ cắt cả hai mẩu (mẩu < 0,1 s cũng cắt)', () => {
    let d = duAnMoi(10);
    d = apDung(d, { loai: 'catTai', t: 4.25 }).duAn;
    expect(d.chuoi).toHaveLength(2);
    const loi = soat(doDen([{ a: 4.2, b: 4.75 }]), { duAn: d, tong: 10, tu: null, cau: [], hop: [] }, { rong: 1920, cao: 1080 });
    const x = ap(d, loi.filter((y) => y.loai === 'khung-den'));
    expect(tongDaiChuoi(x.chuoi)).toBeCloseTo(10 - 0.55, 3);
  });

  it('khung đen chồng mép đoạn lặng ⇒ đệm áp riêng từng bên rồi mới gộp (không chừa đen trong đệm của lặng)', () => {
    const d = duAnMoi(10);
    const loi: LoiSoat[] = [
      { ma: 'lang', loai: 'im-lang', muc: 'loi', t: 3, den: 6, moTa: '', cachSua: '', sua: [{ kieu: 'cat-lang', a: 3, b: 6 }] },
      { ma: 'den-0', loai: 'khung-den', muc: 'loi', t: 5.9, den: 6.5, moTa: "", cachSua: "", sua: [{ kieu: "cat-lang", a: 5.9, b: 6.5, dem: 0 }] },
    ];
    const x = ap(d, loi);
    // Lặng 3–6 giữ 0,25 s mỗi đầu (cắt 3,25–5,75) + đen 5,9–6,5 cắt trọn.
    expect(x.chuoi.map((c) => [c.a, c.b])).toEqual([[0, 3.25], [5.75, 5.9], [6.5, 10]]);
  });

  it('đoạn lặng quá ngắn để cắt mà vẫn giữ đệm ⇒ boQua kèm lý do (không im lặng bỏ qua)', () => {
    const r = lenhSuaSoat([{ ma: 'lang', loai: 'im-lang', muc: 'loi', t: 3, den: 3.5, moTa: '', cachSua: '', sua: [{ kieu: 'cat-lang', a: 3, b: 3.5 }] }], duAnMoi(10));
    expect(r.lenh).toEqual([]);
    expect(r.boQua).toEqual([{ ma: 'lang', lyDo: expect.stringMatching(/quá ngắn/) }]);
  });

  it('maLenh chỉ đúng lỗi của từng lệnh', () => {
    const d = duAnMoi(10);
    const r = lenhSuaSoat([
      { ma: 'do-lon', loai: 'do-lon', muc: 'loi', t: null, moTa: '', cachSua: '', sua: [{ kieu: 'chuan-hoa' }] },
      { ma: 'chong-a', loai: 'chong-chu', muc: 'loi', t: 1, moTa: '', cachSua: '', sua: [{ kieu: 'doi-lop', id: 'a', y: 0.2 }] },
      { ma: 'den-0', loai: 'khung-den', muc: 'loi', t: 4, den: 4.6, moTa: '', cachSua: '', sua: [{ kieu: 'cat-lang', a: 4, b: 4.6, dem: 0 }] },
    ], d);
    expect(r.lenh.map((l) => l.loai)).toEqual(['datAmThanh', 'suaLop', 'catKhoangLang']);
    expect(r.maLenh).toEqual([['do-lon'], ['chong-a'], ['den-0']]);
  });
});

describe('tomTatSua — chỉ đếm lỗi đã áp được', () => {
  const l = (ma: string, loai: LoiSoat['loai']): LoiSoat => ({ ma, loai, muc: 'loi', t: 0, moTa: '', cachSua: '', sua: [{ kieu: 'ducking' }] });
  it('đủ ⇒ "Đã sửa N lỗi"', () => {
    expect(tomTatSua([l('a', 'khung-den'), l('b', 'do-lon')], new Map()).cau).toBe('Đã sửa 2 lỗi');
  });
  it('có lệnh bị từ chối ⇒ "Đã sửa X/N lỗi, Y lỗi không sửa được: lý do" (không chứa " — ")', () => {
    const t = tomTatSua([l('a', 'khung-den'), l('b', 'chong-chu'), l('c', 'chong-chu')], new Map([['b', 'Không có lớp "x".'], ['c', 'Không có lớp "x".']]));
    expect(t.cau).toBe('Đã sửa 1/3 lỗi, 2 lỗi không sửa được: chữ chồng chữ: Không có lớp "x"');
    expect(t.daSua.map((x) => x.ma)).toEqual(['a']);
    expect(tomTatSua([l('a', 'im-lang')], new Map([['a', 'Cả bản dựng đều im lặng — không cắt.']])).cau).not.toContain(' — ');
  });
});
